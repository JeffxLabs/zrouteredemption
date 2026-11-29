import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {budget,stats,priorities,matches,storeLine} from '../gear/model.mjs';
const root=new URL('../',import.meta.url),read=f=>readFileSync(new URL(f,root),'utf8'),j=f=>JSON.parse(read(f));
const all=j('data/equipment.json').equipment,g=j('data/gear-guide.json'),r=all.find(e=>e.id===100501),s='item_equipment_enhanceStone',c='item_equip_produce_materials_05',u='item_equipment_equipmentDrawing_legendary',m='item_equipment_equipmentDrawing_mythology';
const p=(over={})=>({hero:50011,gear:r.id,craft:false,from:0,to:0,start:0,end:0,...over});
assert.equal(g.center,20);assert.equal(all.length,16);assert.equal(g.heroes.length,31);
assert.deepEqual(budget(r,p()).total,{});assert.deepEqual(budget(r,p({craft:true})).total,{Oil:495000,[c]:750});assert.deepEqual(budget(r,p({to:1})).total,{Oil:220000,[s]:1000});
assert.deepEqual(budget(r,p({to:40})).total,{Oil:28600000,[s]:195000});assert.deepEqual(budget(r,p({from:40,to:40,end:25})).total,{Oil:740000000,[s]:500000,[c]:5975,[u]:50,[m]:10});
assert.deepEqual(budget(r,p({from:40,to:40,start:24,end:25})).total,{[s]:28000,[c]:325,[m]:10});assert.equal(stats(r,40,0)[10003].value,3480);assert.ok(Math.abs(stats(r,40,0)[10030].value-.21)<1e-9);
for(const e of all){const max=e.strengthen_levels.length-1;assert.equal(max,({2:0,3:15,4:30,5:40})[e.quality]);for(let a=0;a<=max;a++)for(let b=a;b<=max;b++){const cost=budget(e,p({from:a,to:b}));assert.equal(cost.steps.length,b-a);for(const [k,v]of Object.entries(cost.total)){assert.ok(k==='Oil'||g.materials[k]);assert.ok(Number.isSafeInteger(v)&&v>0);}}
 assert.throws(()=>budget(e,p({from:-1})));assert.throws(()=>budget(e,p({to:max+1})));assert.throws(()=>budget(e,p({end:1})));
 if(!e.manufacturable)assert.throws(()=>budget(e,p({craft:true})));if(!e.promotion_levels.length)assert.throws(()=>budget(e,p({to:max,end:1})));}
assert.throws(()=>budget(r,p({craft:true,from:1,to:1})));assert.throws(()=>budget(r,p({from:39,to:40,start:1,end:2})));assert.throws(()=>budget(r,p({from:40,to:40,start:3,end:2})));
const saved=storeLine([p(),p({hero:30006}),p({gear:100502})],p({gear:100401}),all);assert.equal(saved.length,3);assert.equal(saved.filter(x=>x.hero===50011 && x.gear===r.id).length,0);
assert.deepEqual(priorities({role:'Frontline'},'physical'),[1,3,2,0]);assert.deepEqual(priorities({role:'Frontline'},'radiation'),[3,1,2,0]);assert.equal(priorities({role:'Backline'},'physical')[0],0);assert.equal(priorities({role:'Support'},'physical')[0],2);assert.equal(matches(g.heroes,0)[0].name,'Lucian');
const files=runInNewContext(read('sw.js')+';ASSETS',{self:{addEventListener(){}}});for(const f of files)assert.ok(existsSync(new URL(f.split('?')[0],root)),f);assert.equal(new Set(files).size,files.length);
const rx=/\b(?:href|src)="([^"]+)"/g;
for(const route of ['gear','season-2']){const url=new URL(route+'/index.html',root);for(const [,link] of read(route+'/index.html').matchAll(rx)){const target=new URL(link,url);assert.ok(existsSync(target.pathname),link);}}
const digest=f=>createHash('sha256').update(readFileSync(new URL(f,root))).digest('hex');const receipt=j('data/polar-gear-provenance.json');assert.equal(Object.keys(receipt.sprites).length,29);for(const [f,v]of Object.entries(receipt.sprites)){assert.equal(digest(f),v.sha256);assert.ok(files.includes('./'+f));}for(const h of g.heroes)assert.ok(files.includes(h.head.replace('../','./')));
const map=read('assets/season-2/birth-grid.svg');assert.equal([...map.matchAll(/<g fill=/g)].length,56);assert.equal([...map.matchAll(/<circle cx="\d+" cy="\d+" r="7"/g)].length,400);
console.log('OK: gear costs, 16 enhancement paths, UR promotion, stat milestones, hero fits, squad targets, illustrated map, asset hashes and offline routes.');
