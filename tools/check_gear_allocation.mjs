import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {allocate,alternatives,blankTeam,checkLot,checkSettings,compareNext,defaults,importTeam,marginal,members,score,solveSlot} from '../gear/allocation.mjs';
const json=n=>JSON.parse(readFileSync(new URL('../data/'+n+'.json',import.meta.url),'utf8'));
const all=json('equipment').equipment,g=json('gear-guide'),heroes=json('heroes_directory');
const team=importTeam('10007,50009,50011,50003,50002',g),squad=members(team,g),lot=(gear,qty=1,lv=0,pi=0)=>({gear,qty,lv,pi});
assert.equal(squad.length,5);assert.ok(g.heroes.every(h=>heroes.find(r=>r.id===h.id).skills.some(s=>s.name===h.skill)));
for(const bad of ['30003,31003,0,0,0','50011,0,50011,0,0','1,0,0,0,0','50011,0','0,0,0,0,0'])assert.throws(()=>importTeam(bad,g));
for(const bad of [lot(100501,0),lot(100501,1.5),lot(100501,1000),lot(100201,1,1),lot(100501,1,39,1),lot(100501,1,40,26),lot(123)])assert.throws(()=>checkLot(bad,all));assert.throws(()=>checkSettings({...defaults,goal:'constructor'}));
assert.throws(()=>allocate(team,[lot(100501),lot(100501)],defaults,all,g));const empty=allocate(blankTeam(),[lot(100501,999)],defaults,all,g);assert.equal(empty.groups[0].best,0);
// Independent oracle: visit heroes one at a time and try every physical lot with an available copy.
function brute(lots,n,force=null){const left=lots.map(l=>l.qty);function visit(i){if(i===n)return 0;const must=force?.hero===i;let best=must?-Infinity:visit(i+1);for(let j=0;j<lots.length;j++){if(!left[j]||must&&j!==force.lot)continue;left[j]--;best=Math.max(best,lots[j].fit[i].total+visit(i+1));left[j]++;}return best;}return visit(0);}
let seed=187,rand=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)%n);let forced=0;
for(let t=0;t<100;t++){
 const n=1+rand(5),lots=Array.from({length:1+rand(4)},(_,j)=>({key:String(j),qty:1+rand(4),fit:Array.from({length:n},()=>({total:rand(20)}))}));const group={lots,...solveSlot(lots,n,true)},best=brute(lots,n);assert.equal(group.best,best);
 assert.equal(group.picks.reduce((v,l,i)=>v+(l?.fit[i].total||0),0),best);for(const l of lots)assert.ok(group.picks.filter(x=>x===l).length<=l.qty);
 for(const [j,l]of lots.entries()){const alt=alternatives(group,l.key,n);for(let i=0;i<n;i++){assert.equal(alt.heroes[i].loss,best-brute(lots,n,{hero:i,lot:j}));forced++;}
 const more=lots.map((x,k)=>k===j?{...x,qty:x.qty+1}:x);assert.equal(alt.extra,brute(more,n)-best);}
}
// Greedy would award the first piece to A for 10 and leave B with 1. Exact solution: 9+8.
const synthetic=[[10,9],[8,1]].map((v,i)=>({key:String(i),qty:1,fit:v.map(total=>({total}))}));const sg={lots:synthetic,...solveSlot(synthetic,2,true)};assert.deepEqual(sg.picks.map(x=>x.key),['1','0']);assert.equal(alternatives(sg,'0',2).heroes[0].loss,6);
const tie=[{key:'x',qty:1,fit:[{total:4},{total:4}]}],tg={lots:tie,...solveSlot(tie,2,true)};assert.deepEqual(alternatives(tg,'x',2).heroes.map(h=>h.loss),[0,0]);assert.equal(marginal(tg,tie[0].fit).gain,4);
const gear=[lot(100501),lot(100501,1,40,25),lot(100401),lot(100504,2,20),lot(100503,999,40),lot(100202)];const answer=allocate(team,gear,defaults,all,g);
assert.deepEqual(answer.groups.map(gr=>gr.picks.filter(Boolean).length),[3,1,5,2]);assert.equal(alternatives(answer.groups[2],'100503:40:0',5).extra,0);
for(const r of compareNext(answer,all,defaults,5,40,3)){
 const after=allocate(team,[...gear,lot(r.e.id,1,40,3)],defaults,all,g);assert.equal(r.gain,after.groups[r.e.slot].best-answer.groups[r.e.slot].best);
}
const single=(id,m=squad[0],s=defaults)=>score({[id]:{value:id===10002?10000:id===10003||id===10004?300:.1}},m,s).total;
for(const id of [10026,10027]){assert.equal(single(id),0);assert.ok(single(id,squad[0],{...defaults,enemy:'monsters'})>0);}
for(const id of [10028,10029]){assert.equal(single(id),0);assert.ok(single(id,squad[0],{...defaults,faction:'Tactical'})>0);assert.equal(single(id,squad[0],{...defaults,faction:'Tactical',enemy:'monsters'}),0);}
for(const [id,pct]of [[10035,0],[10036,100]])assert.equal(single(id,squad[0],{...defaults,physical:pct}),0);
assert.ok(single(10002,{...squad[0],pos:3})<single(10002));assert.ok(single(10003,{...squad[0],focus:'carry'})>single(10003));
for(const id of [10002,10003,10004,10005,10006,10007,10030,10031,10033,10035,10036,10037])assert.ok(single(id)>0,id);
const allLevels=all.flatMap(e=>[...e.strengthen_levels.map(r=>lot(e.id,999,r.level)),...e.promotion_levels.slice(1).map((r,i)=>lot(e.id,999,40,i+1))]);assert.equal(allLevels.length,456);const heavy=allocate(team,allLevels,defaults,all,g);assert.ok(heavy.groups.every(gr=>gr.picks.every(Boolean)));
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');for(const f of ['squad.html','squad.css','squad.mjs','allocation.mjs'])assert.ok(sw.includes(`"./gear/${f}"`));
console.log(`OK: 100 exhaustive-oracle fixtures, ${forced} forced-recipient comparisons, non-greedy optimum, ties, spare copies, four next-piece comparisons, combat conditions and all ${allLevels.length} owned equipment states.`);
