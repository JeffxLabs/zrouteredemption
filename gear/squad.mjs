import {openArtPicker,setArtButton,heroArt,gearArt,gearRack} from './art-picker.mjs';
import {allocate,alternatives,compareNext,score,blankTeam,checkLot,checkSettings,defaults,focuses,importTeam,lotKey,members,slots} from './allocation.mjs';

const $=id=>document.getElementById(id),esc=window.ZR.esc;
const key='zr:gear-allocation:v1', fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:3}), pts=n=>fmt(n/1000);
const posName=i=>i<2?`Front ${i+1}`:`Back ${i-1}`;
const read=async name=>{const r=await fetch('../data/'+name+'.json');if(!r.ok)throw Error(name);return r.json();};
try{const [data,guide]=await Promise.all([read('equipment'),read('gear-guide')]);init(data.equipment,guide);}catch(e){$('status').textContent='The gear and hero data could not be loaded. Refresh the page to try again.';console.error(e);}

function init(all,g){
  const byId=new Map(all.map(e=>[e.id,e])),byHero=new Map(g.heroes.map(h=>[h.id,h]));
  const asset=e=>`../assets/gear/${e.id}.webp`;
  const badge=h=>`<span class="recipient-badge"><img src="${esc(h.head)}" width="28" height="28" alt="">${esc(h.name)}</span>`;
  function stateName(l){const r=byId.get(l.gear).promotion_levels[l.pi];return `Lv.${l.lv}`+(l.pi?` · ${r.level}★/${r.stage}${r.level===5?' MR':''}`:'');}
  function name(l){return `${byId.get(l.gear).name} · ${stateName(l)}`;}
  const opts=(sel,items,value)=>{sel.replaceChildren(...items.map(([v,t])=>new Option(t,v)));sel.value=String(value);};
  let team=blankTeam(),settings={...defaults},inv=[],editing=null,gearId=100501,answer,selected=[null,null,null,null];
  try{
    const raw=JSON.parse(localStorage.getItem(key)||'null');if(raw){
      members(raw.team,g);checkSettings(raw.settings);const keys=new Set();if(!Array.isArray(raw.inv)||raw.inv.length>500)throw Error('Invalid armory.');
      for(const l of raw.inv){checkLot(l,all);if(keys.has(lotKey(l)))throw Error('Duplicate lot.');keys.add(lotKey(l));}
      team=raw.team;settings=raw.settings;inv=raw.inv;
    }
  }catch{$('storage-msg').textContent='Saved allocation data could not be read. Starting with an empty workspace.';}
  function save(){try{localStorage.setItem(key,JSON.stringify({team,settings,inv}));$('storage-msg').textContent='Squad, battle settings and owned equipment are saved on this device.';}catch{$('storage-msg').textContent='Storage is unavailable; this allocation lasts only for this visit.';}}
  const hash=location.hash.match(/^#squad=(.*)$/);if(hash){try{team=importTeam(hash[1],g);save();$('team-msg').textContent='Formation loaded from the Heroes directory. Your equipment counts were kept.';
    history.replaceState(null,'',location.pathname+location.search);}catch(e){$('team-msg').textContent=e.message;}}
  function formation(){
    $('formation').replaceChildren();team.forEach((m,i)=>{
      const card=document.createElement('div');card.className='formation-slot';
      card.innerHTML=`<strong>${posName(i)}</strong><button type="button" id="member-${i}"></button><label>Priority<select id="focus-${i}" aria-label="${posName(i)} priority"></select></label>`;
      const who=card.querySelector('button'),focus=card.querySelector('select');
      setArtButton(who,m.id?heroArt(byHero.get(m.id)):null,posName(i));
      function assign(id){if(id===m.id)return;team[i]={id,focus:'normal'};formation();update();}
      who.onclick=()=>{const items=g.heroes.map(h=>{const j=team.findIndex((x,p)=>p!==i&&byHero.get(x.id)?.family===h.family);
        return {...heroArt(h),disabled:j!==-1,note:j!==-1?`${team[j].id!==h.id?'Variant in':'In'} ${posName(j)}`:undefined};});
        openArtPicker({trigger:who,title:`Choose hero · ${posName(i)}`,items,current:m.id,roles:true,onPick:assign,onClear:m.id?()=>assign(0):null});};
      opts(focus,Object.keys(focuses).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),m.focus);focus.disabled=!m.id;
      focus.addEventListener('change',()=>{m.focus=focus.value;update();});$('formation').append(card);
    });
  }
  $('load-team').onclick=()=>{try{team=importTeam(localStorage.getItem('heroes-squad'),g);formation();update();$('team-msg').textContent='Saved formation loaded; your armory is unchanged.';}catch(e){$('team-msg').textContent=e.message;}};
  for(const k of Object.keys(defaults)){$(k).value=settings[k];$(k).onchange=()=>{settings[k]=k==='physical'?+$(k).value:$(k).value;$('faction').disabled=settings.enemy==='monsters';update();};}$('faction').disabled=settings.enemy==='monsters';
  const showRack=gearRack($('gear-rack'),all,e=>{if(e.id===gearId)return;gearId=e.id;buildLevel();});
  function entryArt(){const counts=new Map();for(const l of inv)counts.set(l.gear,(counts.get(l.gear)||0)+l.qty);showRack(gearId,counts);$('entry-piece').textContent=`Selected: ${byId.get(gearId).name}. Counts on the rack include all levels.`;}
  function buildPi(pi=0){const e=byId.get(gearId);const rows=e.promotion_levels.length&&+$('lv').value===40?e.promotion_levels:[];
    opts($('pi'),rows.length?rows.map((r,i)=>[i,`${r.level}★ · stage ${r.stage}${r.level===5?' (MR)':''}`]):[[0,'Not promoted']],rows.length?pi:0);$('pi').disabled=!rows.length;}
  function buildLevel(lv=0,pi=0){const e=byId.get(gearId);opts($('lv'),e.strengthen_levels.map(r=>[r.level,'Lv.'+r.level]),lv);buildPi(pi);entryArt();}
  $('lv').onchange=()=>buildPi();buildLevel();
  function finishEdit(){editing=null;$('commit-lot').textContent='Add copies';$('cancel-edit').hidden=true;$('qty').value=1;}
  $('cancel-edit').onclick=()=>{finishEdit();$('inventory-msg').textContent='Edit cancelled.';};
  $('entry').onsubmit=ev=>{ev.preventDefault();const l={gear:gearId,lv:+$('lv').value,pi:+$('pi').value,qty:Number($('qty').value)};
    try{checkLot(l,all);const k=lotKey(l),next=inv.filter(x=>lotKey(x)!==editing),same=next.find(x=>lotKey(x)===k);if(same){l.qty+=same.qty;checkLot(l,all);}const changed=editing!==null;
      inv=next.filter(x=>lotKey(x)!==k).concat(l);finishEdit();selected[byId.get(l.gear).slot]=k;update();$('inventory-msg').textContent=`${changed?'Updated':'Counted'}: ${l.qty} × ${name(l)}.`;
    }catch(e){$('inventory-msg').textContent=e.message;}};
  function inventory(){
    entryArt();
    $('inventory').innerHTML=inv.length?answer.groups.flatMap(group=>group.lots.map(l=>`<div class="armory-line"><img src="${asset(l.e)}" width="42" height="36" alt=""><span><b>${l.qty} × ${esc(name(l))}</b><small>${group.picks.filter(x=>x?.key===l.key).length} assigned · ${l.qty-group.picks.filter(x=>x?.key===l.key).length} spare</small></span><button type="button" data-edit="${l.key}">Edit</button><button type="button" data-del="${l.key}">Remove</button></div>`)).join(''):'<p class="subtle">No owned gear entered. Materials and upgrade targets from the budget planner are not equipment.</p>';
  }
  $('inventory').onclick=ev=>{const btn=ev.target.closest('button');if(!btn)return;const k=btn.dataset.edit||btn.dataset.del,l=inv.find(l=>lotKey(l)===k);if(!l)return;
    if(btn.dataset.edit){editing=k;gearId=l.gear;buildLevel(l.lv,l.pi);$('qty').value=l.qty;$('commit-lot').textContent='Replace inventory row';$('cancel-edit').hidden=false;$('qty').focus();$('inventory-msg').textContent='Edit the total count, level or promotion. Matching rows merge.';}
    else{inv=inv.filter(x=>lotKey(x)!==k);if(editing===k)finishEdit();update();$('inventory-msg').textContent=`Removed ${name(l)} from this armory.`;}};
  function loadout(){const {squad,groups}=answer,used=groups.reduce((n,g)=>n+g.picks.filter(Boolean).length,0),total=inv.reduce((n,l)=>n+l.qty,0),capacity=squad.length*4;
    $('summary').textContent=!squad.length?'Select at least one squad member to allocate gear.':`${squad.length} ${squad.length===1?'hero':'heroes'} · ${used} of ${total} owned pieces assigned · ${capacity-used} empty slots · ${total-used} spare · ${pts(groups.reduce((n,g)=>n+g.best,0))} total fit points.`;
    $('loadout-table').innerHTML=squad.length?`<table><caption>Assignments for this formation</caption><thead><tr><th>Hero</th>${slots.map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody>${squad.map((m,i)=>`<tr><th><span class="hero-cell"><img src="${esc(m.h.head)}" alt=""><span>${esc(m.h.name)}<small>${posName(m.pos)} · ${m.focus}</small></span></span></th>${groups.map((group,s)=>{const l=group.picks[i];return l?`<td><button type="button" data-inspect="${l.key}" data-slot="${s}" aria-label="Inspect ${esc(name(l))} on ${esc(m.h.name)}"><img src="${asset(l.e)}" alt="">${l.e.name.split(' - ')[0]} · ${stateName(l)}</button></td>`:'<td>—</td>';}).join('')}</tr>`).join('')}</tbody></table>`:'';
  }
  const slotNote=['Rifles trade mainly in ATK and, at higher qualities, crit. Monster and counter bonuses need the corresponding opponent.','Helmets combine HP and DEF. UR physical resistance milestones help in proportion to the physical damage expected.','Scopes mix attack with protection. A scoped support can beat a third damage dealer if survival is the bottleneck.','Vests combine DEF and HP. UR radiation resistance milestones matter against radiation, not physical hits.'];
  function inspect(s){const box=$(`inspection-${s}`),group=answer.groups[s],squad=answer.squad;
    if(!group.lots.length){box.innerHTML=`<h3>${slots[s]}</h3><p>${slotNote[s]}</p><p class="subtle">None owned. No ${slots[s].toLowerCase()} is assumed.</p>`;return;}
    const lot=group.lots.find(l=>l.key===selected[s])||group.lots[0];selected[s]=lot.key;const {heroes,extra}=alternatives(group,lot.key,squad.length);
    const pieceStats=Object.entries(lot.values).map(([id,v])=>`${esc(v.name)} ${fmt(v.value*(g.percent.includes(+id)?100:1))}${g.percent.includes(+id)?'%':''}`).join(' · ');
    const names=squad.filter((m,i)=>group.picks[i]?.key===lot.key).map(m=>m.h.name);
    const owners=names.length?`Equip on ${esc(names.join(', '))}.`:'Keep in reserve.';
    const used=names.length;
    box.innerHTML=`<h3>${slots[s]}</h3><p>${slotNote[s]}</p><p class="art-caption">Inspect owned ${slots[s].toLowerCase()}</p><button type="button" id="inspect-${s}"></button><p><strong>${owners}</strong> ${lot.qty} owned · ${used} assigned · ${lot.qty-used} spare. <b>One more identical copy: +${pts(extra)} squad fit.</b></p><details><summary>Stats included at this level</summary><p>${pieceStats}</p></details>`+(squad.length?`<div class="table-scroll"><table><caption>One copy reserved for…</caption><thead><tr><th>Recipient</th><th>Attack fit</th><th>Survival fit</th><th>Squad loss</th></tr></thead><tbody>${heroes.map((a,i)=>{const m=squad[i];return `<tr><th>${badge(m.h)}<small>${posName(m.pos)} · ${esc(m.h.skill)}${a.counter?' · countered':''}</small></th><td>${pts(a.a)}</td><td>${pts(a.d)}</td><td>${a.loss===0?(group.picks[i]?.key===lot.key?'Assigned':'Tied best'):'−'+pts(a.loss)}</td></tr>`;}).join('')}</tbody></table></div>`:'<p>Select squad members to compare recipients.</p>');
    if(squad.length){
      const breakdown=document.createElement('details');
      const rows=Object.entries(lot.values).map(([id,v])=>{
        const pct=g.percent.includes(+id), amount=fmt(v.value*(pct?100:1))+(pct?'%':'');
        const cells=squad.map(m=>score({[id]:v},m,settings).total);
        return `<tr><th>${esc(v.name)}<small>${amount}${cells.every(n=>!n)?' · inactive here':''}</small></th>${cells.map(n=>`<td>${pts(n)}</td>`).join('')}</tr>`;
      }).join('');
      breakdown.innerHTML=`<summary>Why the scores differ: stat by stat</summary><div class="table-scroll"><table><caption>Fit points from each gear stat</caption><thead><tr><th>Gear bonus</th>${squad.map(m=>`<th>${esc(m.h.name)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><p class="subtle">Zero means that bonus gives no scored benefit in this matchup. Individual rounded rows can differ slightly from the component total.</p>`;
      box.append(breakdown);
      const recipients=squad.filter((_,i)=>group.picks[i]?.key===lot.key);
      if(recipients.length){const links=document.createElement('p');links.className='subtle';links.append('Open upgrade quote: ');recipients.forEach((m,i)=>{const a=document.createElement('a');a.href=`./#piece=${m.h.id},${lot.gear},${lot.lv},${lot.pi}`;a.textContent=m.h.name;if(i)links.append(' · ');links.append(a);});box.append(links);}
    }
    const variant=l=>({...gearArt(l.e),id:l.key,detail:stateName(l),note:`${l.qty} owned`});
    const trigger=$(`inspect-${s}`);setArtButton(trigger,variant(lot),'Inspect owned '+slots[s]);
    trigger.onclick=()=>openArtPicker({trigger,title:`Owned gear · ${slots[s]}`,items:group.lots.map(variant),current:lot.key,onPick:k=>{selected[s]=k;inspect(s);}});
  }
  $('loadout-table').onclick=ev=>{const b=ev.target.closest('[data-inspect]');if(b){const s=+b.dataset.slot;selected[s]=b.dataset.inspect;inspect(s);$(`inspect-${s}`).focus();}};
  $('inspections').innerHTML=slots.map((_,i)=>`<article id="inspection-${i}"></article>`).join('');
  function compareControls(reset=true){const e=all.find(e=>e.quality===+$('test-quality').value);if(reset)opts($('test-level'),e.strengthen_levels.map(r=>[r.level,'Lv.'+r.level]),0);
    const stages=+$('test-level').value===40?e.promotion_levels:[];opts($('test-pi'),stages.length?stages.map((r,i)=>[i,`${r.level}★ · stage ${r.stage}`]):[[0,'Not promoted']],0);$('test-pi').disabled=!stages.length;}
  function next(){if(!answer.squad.length){$('next-copy').textContent='Select your heroes first.';return;}const rows=compareNext(answer,all,settings,+$('test-quality').value,+$('test-level').value,+$('test-pi').value);
    $('next-copy').innerHTML=`<table><caption>Gain from one extra copy, best first</caption><thead><tr><th>Piece</th><th>Squad gain</th><th>Best recipient(s)</th></tr></thead><tbody>${rows.map(r=>`<tr><th><span class="gear-entity"><img src="${asset(r.e)}" alt="">${slots[r.e.slot]}</span></th><td>+${pts(r.gain)}</td><td>${r.gain?r.recipients.map(i=>badge(answer.squad[i].h)).join(' '):'No improvement'}</td></tr>`).join('')}</tbody></table>`;}
  compareControls();$('test-quality').onchange=()=>{compareControls();next();};$('test-level').onchange=()=>{compareControls(false);next();};$('test-pi').onchange=next;
  function update(persist=true){answer=allocate(team,inv,settings,all,g);inventory();loadout();slots.forEach((_,i)=>inspect(i));next();if(persist)save();}
  formation();update(false);$('allocator').hidden=false;$('status').hidden=true;
}
