import {openArtPicker,setArtButton,heroArt,gearRack} from './art-picker.mjs';
import {budget,validate,stats,matches,priorities,storeLine} from './model.mjs';
const $=id=>document.getElementById(id),num=n=>n.toLocaleString('en-US',{maximumFractionDigits:3}),esc=window.ZR.esc;
const get=async file=>{const r=await fetch('../data/'+file+'.json');if(!r.ok)throw Error(file);return r.json();};
const opt=(v,t)=>new Option(t,v);function options(el,pairs,value){el.replaceChildren(...pairs.map(([v,t])=>opt(v,t)));el.value=String(value);}
const slotNames=['Rifle','Helmet','Scope','Bulletproof vest'];
try { const [data,g]=await Promise.all([get('equipment'),get('gear-guide')]);init(data.equipment,g); }
catch(error){$('status').textContent='Could not load the gear planner. Reload with a connection to the site.';console.error(error);}
function init(all,g){
  const heroes=g.heroes, heroFor=id=>heroes.find(h=>h.id===id),gearFor=id=>all.find(e=>e.id===id),key='zr:gear:v1';let heroId=50011,gearId=100501;
  let lines=[],owned={};try{const old=JSON.parse(localStorage.getItem(key)||'{}');for(const l of old.lines||[]){try{if(!heroFor(l.hero))continue;validate(gearFor(l.gear),l);lines=storeLine(lines,l,all);}catch{ /* invalid line only */ }}for(const k of ['Oil',...Object.keys(g.materials)])if(Number.isSafeInteger(old.owned?.[k]) && old.owned[k]>=0)owned[k]=old.owned[k];}catch{/* unavailable or obsolete storage */}
  const saveState=()=>{try{localStorage.setItem(key,JSON.stringify({lines,owned}));return true;}catch{return false;}};
  const unit=k=>g.materials[k]||k, art=k=>k==='Oil'?'../assets/ui/oil.webp':`../assets/gear/${k}.webp`, hero=()=>heroFor(heroId), gear=()=>gearFor(gearId);
  const promo=r=>`${r.level}★ · stage ${r.stage}${r.level===5?' (MR)':''}`;
  const selection=()=>({hero:hero().id,gear:gear().id,from:+$('from').value,to:+$('to').value,start:+$('start').value,end:+$('end').value,craft:$('craft').checked});
  $('hero').onclick=()=>openArtPicker({trigger:$('hero'),title:'Choose a hero',items:heroes.map(heroArt),current:heroId,roles:true,onPick:id=>{heroId=id;paint();}});
  const showRack=gearRack($('gear-rack'),all,e=>{if(e.id===gearId)return;const p=e.quality===gear().quality?selection():{};gearId=e.id;bounds(p);paint();});
  function bounds(p={}){const e=gear(),max=e.strengthen_levels.length-1,levels=e.strengthen_levels.map(r=>[r.level,'Lv.'+r.level]);$('craft').disabled=!e.manufacturable;$('craft').checked=e.manufacturable&&!!p.craft;
    const from=$('craft').checked?0:Math.min(p.from??0,max),to=Math.min(max,Math.max(from,p.to??10));options($('from'),levels,from);$('from').disabled=$('craft').checked||!max;options($('to'),levels.slice(from),to);$('to').disabled=!max;
    const promos=e.promotion_levels.map((r,i)=>[i,promo(r)]),start=(from===max&&promos.length)?Math.min(p.start??0,promos.length-1):0,end=(to===max&&promos.length)?Math.min(Math.max(start,p.end??0),promos.length-1):0;
    $('promotion').hidden=!promos.length;options($('start'),promos.length?promos:[[0,'None']],start);options($('end'),promos.length?promos.slice(start):[[0,'None']],end);$('start').disabled=from!==max;$('end').disabled=to!==max;
  }
  function paint(){const h=hero(),e=gear(),slot=e.slot,p=selection(),b=budget(e,p),order=priorities(h,$('threat').value),armor=$('threat').value==='radiation'?'vest':'helmet';
    setArtButton($('hero'),heroArt(h),'Change hero');showRack(gearId);
    $('advice').textContent=`Gear priority for ${h.name}: ${order.map(s=>slotNames[s]).join(' → ')}`;
    $('piece-note').textContent=e.manufacturable?`Craft at Gear Craft Center Lv.${e.required_building_level}. Base manufacturing time: ${Math.floor(e.manufacturing_time_seconds/3600)}h ${Math.floor(e.manufacturing_time_seconds%3600/60)}m.`:'This piece is not manufacturable and has no enhancement levels in build 362.';
    $('gate').textContent=e.promotion_levels.length?`UR promotion requires enhancement Lv.40 and Gear Craft Center Lv.${g.center}. Set the target to Lv.40 to include promotion. At 5★ the gear becomes MR.`:`${e.name.split(' - ')[0]} enhancement cap: Lv.${e.strengthen_levels.at(-1).level}. No promotion path for this quality.`;
    const next=e.strengthen_levels.find(r=>r.level>p.from && r.additional_benefits.length);
    $('breakpoint').hidden=!next;if(next){$('breakpoint').dataset.next=next.level;$('breakpoint').textContent='Price next bonus: Lv.'+next.level+' · '+next.additional_benefits.map(b=>num(b.value*(g.percent.includes(b.type)?100:1))+(g.percent.includes(b.type)?'% ':' ')+b.name).join(', ');}
    $('case-study').textContent=['Example: Lucian’s Tesla Coil scales with ATK and Frankenstein raises his crit rate. If he is your main damage dealer, the rifle improves both stats. Yana and Monroe also have ATK-scaling attacks.','Example: Arnold’s Field Support protects the front row against physical hits; an enhanced UR helmet helps Arnold survive those same hits.','Example: Carter’s Hawkeye buffs allied ATK while he is alive. A UR scope is a compromise between his own attack and damage resistance, not a multiplier on the buff.','Example: Vera counterattacks when hit during Guard. If radiation damage is cutting her Guard window short, give her the UR vest before buying more damage.'][slot];
    $('quote').textContent=e.name;$('range').textContent=`${h.name} · ${p.craft?'New craft':'Owned Lv.'+p.from} → Lv.${p.to}${p.end?' · '+promo(e.promotion_levels[p.end]):''}`;
    $('materials').innerHTML=Object.entries(b.total).map(([k,n])=>`<div><img src="${art(k)}" alt=""><span>${esc(unit(k))}<strong>${num(n)}</strong></span></div>`).join('')||'<p>No resources needed for this target.</p>';
    $('steps').replaceChildren(...b.steps.map(s=>{const li=document.createElement('li');li.textContent=`${s.label}: ${s.costs.map(c=>`${num(c.count)} ${unit(c.item_id||c.type_name)}`).join(' · ')}`;return li;}));
    const start=p.craft?{}:stats(e,p.from,p.start);$('stats').innerHTML=Object.entries(stats(e,p.to,p.end)).map(([id,v])=>{const pct=g.percent.includes(+id),fmt=x=>pct?num(x*100)+'%':num(x),d=v.value-(start[id]?.value||0);return `<div class="stat"><span>${esc(v.name)}${pct?' (%)':''}</span><b>${fmt(v.value)}</b><small>+${fmt(d)}</small></div>`;}).join('');
    $('fit-title').textContent=`${slotNames[slot]}: who gets it first?`;
    $('reason').textContent=[`Give your best rifle to the backline hero doing most of your damage. It adds attack; the UR rifle also adds crit rate, including bonuses at Lv.20 and 40.`,`Give your helmet to the frontliner who takes the most hits. The UR helmet adds physical damage resistance at Lv.20 and 40. Against radiation, prioritize the vest instead.`,`A scope combines attack with survivability. Start with your primary damage dealer after the rifle, or a support who needs to stay alive. The UR scope gains general damage resistance.`,`Put your vest on the frontliner who must survive radiation hits. The UR vest adds radiation resistance at Lv.20 and 40; the UR helmet is its physical counterpart.`][slot]+` For ${h.name}, ${h.role==='Frontline'?'prioritize the '+armor+' for the selected incoming damage.':h.role==='Support'?'start with a scope for a mix of offense and survival.':'prioritize the rifle unless survival is the bottleneck.'}`;
    $('matches').innerHTML=matches(heroes,slot).map(x=>`<button type="button" data-pick="${x.id}"><img src="${esc(x.head)}" alt=""><span>${esc(x.name)}<small>${esc(x.role)} · ${slot%2===0?'ATK '+num(x.stats.attack):'HP '+num(x.stats.hp)}</small></span></button>`).join('');
  }
  function drawBudget(){const total={};$('lines').innerHTML=lines.map((l,i)=>{const e=gearFor(l.gear);for(const [k,n]of Object.entries(budget(e,l).total)) total[k]=(total[k]||0)+n;
    const suffix=l.end?` · ${promo(e.promotion_levels[l.start])} → ${promo(e.promotion_levels[l.end])}`:'';return `<div class="saved"><span><b>${esc(heroFor(l.hero).name)}</b> · ${e.name}<small>${l.craft?'Craft + ':''}Lv.${l.from} → ${l.to}${suffix}</small></span><button type="button" data-edit="${i}">Edit</button><button type="button" data-remove="${i}">Remove</button></div>`;}).join('')||'<p>No saved pieces yet. Choose a target above and save it here.</p>';
    $('stock').innerHTML=Object.keys(total).length?`<table><caption>Combined resources for saved targets</caption><thead><tr><th>Resource</th><th>Required</th><th>On hand</th><th>Still needed</th></tr></thead><tbody>${Object.entries(total).map(([k,n])=>`<tr><th>${esc(unit(k))}</th><td>${num(n)}</td><td><input type="number" min="0" max="999999999999" step="1" data-inv="${k}" aria-label="${esc(unit(k))} on hand" value="${owned[k]||0}"></td><td data-need="${k}" data-cost="${n}">${num(Math.max(0,n-(owned[k]||0)))}</td></tr>`).join('')}</tbody></table>`:'';}
  $('stock').addEventListener('input',ev=>{const el=ev.target,k=el.dataset.inv;if(!k)return;const n=Math.min(999999999999,Math.max(0,Math.trunc(Number(el.value)||0)));owned[k]=n;if(el.value && Number(el.value)!==n)el.value=n;const td=$('stock').querySelector(`[data-need="${k}"]`);td.textContent=num(Math.max(0,+td.dataset.cost-n));if(!saveState())$('notice').textContent='Storage unavailable: changes last only for this visit.';});
  $('matches').addEventListener('click',ev=>{const b=ev.target.closest('[data-pick]');if(b){heroId=+b.dataset.pick;paint();}});
  for(const id of ['from','to','start','end','craft'])$(id).addEventListener('change',()=>{bounds(selection());paint();});
  $('breakpoint').addEventListener('click',()=>{bounds({...selection(),to:+$('breakpoint').dataset.next,end:0});paint();});
  $('threat').addEventListener('change',paint);
  $('save').addEventListener('click',()=>{lines=storeLine(lines,selection(),all);const ok=saveState();drawBudget();$('notice').textContent=ok?'Target saved on this device.':'Target added for this visit; storage unavailable.';});
  $('lines').addEventListener('click',ev=>{const t=ev.target;if(t.dataset.edit!==undefined){const l=lines[+t.dataset.edit],e=gearFor(l.gear);heroId=l.hero;gearId=e.id;bounds(l);paint();$('hero').focus();}else if(t.dataset.remove!==undefined){lines.splice(+t.dataset.remove,1);const ok=saveState();drawBudget();$('notice').textContent=ok?'Target removed.':'Removed for this visit; storage unavailable.';}});
  let initial;
  const assigned=location.hash.match(/^#piece=(\d+),(\d+),(\d+),(\d+)$/);
  if(assigned){const [id,gid,lv,pi]=assigned.slice(1).map(Number),e=gearFor(gid);try{
    validate(e,{from:lv,to:lv,start:pi,end:pi,craft:false});if(!heroFor(id))throw Error('Unknown hero');
    heroId=id;gearId=e.id;const cap=e.strengthen_levels.length-1;
    initial={from:lv,to:Math.min(lv+1,cap),start:pi,end:lv===cap?Math.min(pi+1,Math.max(0,e.promotion_levels.length-1)):pi};
  }catch{/* Ignore invalid share data; never change stored targets on arrival. */}}
  bounds(initial);paint();drawBudget();$('workshop').hidden=false;$('status').hidden=true;
}
