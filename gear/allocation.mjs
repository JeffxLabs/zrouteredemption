import {stats, validate} from './model.mjs';

export const slots=['Rifle','Helmet','Scope','Bulletproof vest'];
export const defaults={goal:'balanced',physical:50,enemy:'players',faction:'unknown'};
export const lotKey=l=>`${l.gear}:${l.lv}:${l.pi}`;
export const blankTeam=()=>Array.from({length:5},()=>({id:0,focus:'normal'}));
export const focuses={normal:[1,1],carry:[1.6,1],protect:[1,1.6]};
const goals={balanced:[1,1],attack:[1.7,.65],hold:[.65,1.7]};
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
export function checkSettings(s){
  if(!has(goals,s.goal)||![0,25,50,75,100].includes(s.physical)||!['players','monsters'].includes(s.enemy)||!['unknown','Assault','Tactical','Warrior'].includes(s.faction))throw Error('Unknown battle settings');
}
export function members(team,guide){
  if(!Array.isArray(team)||team.length!==5)throw Error('Use two front and three back positions.');
  const used=new Set(),active=[];
  team.forEach(({id,focus},pos)=>{
    if(!has(focuses,focus))throw Error('Unknown priority.');if(id===0)return;
    const h=guide.heroes.find(h=>h.id===id);if(!h)throw Error('Unknown squad hero.');
    if(used.has(h.family))throw Error('A hero and their replacement can occupy only one position.');
    used.add(h.family);active.push({h,pos,focus});
  });return active;
}
export function importTeam(raw,guide){
  if(!/^\d+(,\d+){4}$/.test(raw??''))throw Error('No five-position squad found. Save one in the Heroes directory first.');
  const team=raw.split(',').map(n=>({id:Number(n),focus:'normal'}));
  if(!members(team,guide).length)throw Error('The directory squad is empty.');return team;
}
export function checkLot(l,all){
  const e=all.find(x=>x.id===l.gear);if(!e||!Number.isInteger(l.qty)||l.qty<1||l.qty>999)throw Error('Enter 1–999 owned pieces of one kind.');
  validate(e,{from:l.lv,to:l.lv,start:l.pi,end:l.pi,craft:false});return e;
}
// Integer milli-points keep ties and the independent what-if calculation reproducible.
export function score(values,{h,pos,focus},s){
  const phys=s.physical/100,hunt=s.enemy==='monsters',counter=!hunt&&h.counteredBy===s.faction;
  const v=id=>values[id]?.value||0, fra=h.stats.attack/12000, hp=h.stats.hp/8000, def=h.stats.defense/8000;
  const tagAttack=h.tag==='attack'||(hunt&&h.tag==='hunt'),tagGuard=h.tag==='anchor'||(hunt&&h.tag==='hunt-anchor');
  const output=({Frontline:.72,Support:.85,Backline:1.15})[h.role],exposure=(pos<2?1.45:.70)*(h.role==='Support'?1.1:1);
  const baseAtk=v(10003)/3000+fra*(v(10006)+.55*v(10030)+(hunt?v(10026):0)+(counter?v(10028):0))/.15;
  const baseGuard=v(10002)/100000+v(10004)/600+(hp*v(10005)+def*v(10007)+v(10037)+phys*v(10035)+(1-phys)*v(10036)+(hunt?v(10027):0)+(counter?v(10029):0)+.25*(v(10031)+v(10033)))/.20;
  const a=Math.round(10000*baseAtk*output*(tagAttack?1.1:1)*goals[s.goal][0]*focuses[focus][0]);
  const d=Math.round(10000*baseGuard*exposure*(tagGuard?1.1:1)*goals[s.goal][1]*focuses[focus][1]);
  return {a,d,total:a+d,counter};
}

// DP(mask) is the best score using any subset of those available heroes. For
// each lot, try *every* subset of the mask with size <= owned count. Empty slots
// and spare items are legal. Never create an array proportional to the count.
export function solveSlot(lots,n,trace=false){
  const size=1<<n,pop=new Uint8Array(size);for(let m=1;m<size;m++)pop[m]=pop[m>>1]+(m&1);
  let dp=new Float64Array(size);const parents=[];
  for(const lot of lots){
    const sum=new Float64Array(size);for(let m=1;m<size;m++)sum[m]=sum[m&(m-1)]+lot.fit[31-Math.clz32(m&-m)].total;
    const next=dp.slice(),choice=trace?new Uint8Array(size):null;
    if(lot.qty>0)for(let m=1;m<size;m++)for(let sub=m;sub;sub=(sub-1)&m){
      if(pop[sub]>lot.qty)continue;const v=dp[m^sub]+sum[sub];if(v>next[m]){next[m]=v;if(choice)choice[m]=sub;}
    }
    dp=next;if(trace)parents.push(choice);
  }
  const full=size-1,picks=Array(n).fill(null);if(trace){let mask=full;for(let i=lots.length-1;i>=0;i--){const used=parents[i][mask];for(let j=0;j<n;j++)if(used&(1<<j))picks[j]=lots[i];mask^=used;}}
  return {dp,best:dp[full],picks};
}
export function allocate(team,inventory,settings,all,guide){
  checkSettings(settings);const squad=members(team,guide),groups=slots.map(()=>[]),keys=new Set();
  for(const l of inventory){const e=checkLot(l,all),key=lotKey(l);if(keys.has(key))throw Error('Duplicate inventory group.');keys.add(key);
    const values=stats(e,l.lv,l.pi);groups[e.slot].push({...l,key,e,values,fit:squad.map(m=>score(values,m,settings))});}
  return {squad,groups:groups.map(lots=>{lots.sort((a,b)=>a.gear-b.gear||a.lv-b.lv||a.pi-b.pi);return {lots,...solveSlot(lots,squad.length,true)};})};
}
// Reserve one owned copy for recipient j. Re-optimize every other piece for
// the other heroes. The same identity with one *extra* unit uses the original
// dp on the remaining mask instead. Neither operation mutates inventory.
export function marginal(group,fit){
  const full=(1<<fit.length)-1;let gain=0,recipients=[];
  fit.forEach((f,i)=>{const delta=f.total+group.dp[full^(1<<i)]-group.best;
    if(delta>gain){gain=delta;recipients=[i];}else if(delta===gain&&gain>0)recipients.push(i);
  });return {gain,recipients};
}
// This single hypothetical copy is not part of the saved armory or loadout.
export function compareNext(result,all,settings,quality,lv,pi){
  return all.filter(e=>e.quality===quality).map(e=>{validate(e,{from:lv,to:lv,start:pi,end:pi,craft:false});
    const values=stats(e,lv,pi),fit=result.squad.map(m=>score(values,m,settings));
    return {e,...marginal(result.groups[e.slot],fit)};
  }).sort((a,b)=>b.gain-a.gain||a.e.slot-b.e.slot);
}
export function alternatives(group,key,n){
  const l=group.lots.find(x=>x.key===key);if(!l)throw Error('Select an owned piece.');
  const rest=solveSlot(group.lots.map(x=>x===l?{...x,qty:x.qty-1}:x),n).dp;
  const full=(1<<n)-1;
  const heroes=l.fit.map((fit,j)=>{const mask=full^(1<<j);return {loss:group.best-(fit.total+rest[mask]),...fit};});
  return {heroes,extra:marginal(group,l.fit).gain};
}
