// Destination rows carry the cost of reaching them. client_reward is dismantling output, not a cost.
export function validate(e, p) {
  const max=e.strengthen_levels.length-1, last=Math.max(0,e.promotion_levels.length-1);
  if (![p.from,p.to,p.start,p.end].every(Number.isInteger) || p.from<0 || p.from>p.to || p.to>max || p.start<0 || p.start>p.end || p.end>last) throw Error('Invalid upgrade range');
  if ((p.start && p.from!==max)||(p.end && p.to!==max)) throw Error('Promotion needs max enhancement');
  if (typeof p.craft!=='boolean' || (p.craft && (!e.manufacturable || p.from || p.start))) throw Error('Crafting starts at level zero');
}
export function budget(e,p) {
  validate(e,p);
  const steps=[];
  if(p.craft) steps.push({label:'Craft',costs:e.manufacturing_costs});
  for(const r of e.strengthen_levels.slice(p.from+1,p.to+1)) steps.push({label:`Enhance → Lv.${r.level}`,costs:r.costs});
  for(const r of e.promotion_levels.slice(p.start+1,p.end+1)) steps.push({label:`Promote → ${r.level}★ · stage ${r.stage}`,costs:r.costs});
  const total={}; for (const s of steps) for(const c of s.costs){const key=c.item_id||c.type_name;total[key]=(total[key]||0)+c.count;}
  return {steps,total};
}
export function stats(e,lv,pi) {
  const levels=e.strengthen_levels,stages=e.promotion_levels,out={};
  const apply=b=>{const a=out[b.type]??={name:b.name,value:0};a.value+=b.value;};
  for(const b of [...levels[lv].benefits,...(stages[pi]?.benefits||[])])apply(b);
  for(const r of [...levels.slice(0,lv+1),...stages.slice(0,pi+1)])for(const b of r.additional_benefits)apply(b);
  return out;
}
export function priorities(hero, threat) {
  const armor=threat==='radiation'?[3,1]:[1,3];
  return hero.role==='Frontline'? [...armor,2,0] : hero.role==='Support'? [2,...armor,0] : [0,2,...armor];
}
export function matches(heroes,slot) {
  const offense=slot===0||slot===2;
  return heroes.filter(h=>h.role===(offense?'Backline':'Frontline')).sort((a,b)=>offense?b.stats.attack-a.stats.attack:b.stats.hp-a.stats.hp || b.stats.defense-a.stats.defense).slice(0,3);
}
export function storeLine(lines,line,equipment) {
  const slot=equipment.find(e=>e.id===line.gear).slot;
  return [...lines.filter(x=>x.hero!==line.hero || equipment.find(e=>e.id===x.gear).slot!==slot),line];
}
