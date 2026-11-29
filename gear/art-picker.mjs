// Shared controls for the two gear tools. IDs, never display names, drive selection.
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const button=(cls,text)=>{const b=node('button',cls,text);b.type='button';return b;};
const photo=(src)=>{const im=node('img');im.src=src;im.alt='';im.decoding='async';return im;};
const quality=e=>({2:'R',3:'SR',4:'SSR',5:'UR'})[e.quality];
export const gearArt=e=>({id:e.id,name:e.name.split(' - ').at(-1),quality:quality(e),src:`../assets/gear/${e.id}.webp`});
export const heroArt=h=>({id:h.id,name:h.name,quality:h.quality,detail:h.role,src:h.head});

export function setArtButton(b,item,label,empty='Choose hero'){
  b.type='button';b.classList.add('art-trigger');b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',`${label}: ${item?[item.quality,item.name,item.detail].filter(Boolean).join(' · '):empty}`);
  b.dataset.quality=item?.quality||'';b.value=item?.id??'';
  const frame=node('span','art-frame');frame.append(item?photo(item.src):node('span','art-plus','+'));
  const words=node('span','art-words');words.append(node('strong','',item?.name||empty),node('small','',item?[item.quality,item.detail].filter(Boolean).join(' · '):'Tap to select'));
  b.replaceChildren(frame,words);
}

export function visibleItems(items,query,role){
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return items.filter(it=>(!role||it.detail===role)&&terms.every(t=>[it.name,it.quality,it.detail,it.note].filter(Boolean).join(' ').toLowerCase().includes(t)));
}

// Native modal supplies inert background, focus trapping and Escape/Back handling.
// Rebuild on each open: eligibility, counts and positions must never go stale.
export function openArtPicker({trigger,title,items,current,onPick,roles=false,onClear}){
  const dlg=node('dialog','art-dialog');dlg.setAttribute('aria-labelledby','art-title');
  const top=node('header','art-header'),heading=node('h2','',title);heading.id='art-title';heading.tabIndex=-1;
  const close=button('art-close','Close');top.append(heading,close);
  const filters=node('div','art-filters'),search=node('input');search.type='search';search.placeholder=roles?'Search name, role or rarity':'Search gear, rarity or level';search.setAttribute('aria-label',search.placeholder);filters.append(search);
  let filter='';const chips=node('div','art-chips');if(roles){for(const name of ['All','Frontline','Backline','Support']){const b=button('',name);b.dataset.role=name==='All'?'':name;b.onclick=()=>{filter=b.dataset.role;draw();};chips.append(b);}filters.append(chips);}
  const count=node('span','art-count');count.setAttribute('role','status');filters.append(count);
  const grid=node('div','art-gallery');grid.setAttribute('role','group');grid.setAttribute('aria-label',roles?'Hero portraits':'Owned gear');
  const body=node('div','art-scroll');body.append(grid);dlg.append(top,filters,body);
  function finish(action){dlg.close();dlg.remove();action?.();(document.getElementById(trigger.id)||trigger).focus({preventScroll:true});}
  close.onclick=()=>finish();dlg.addEventListener('cancel',ev=>{ev.preventDefault();finish();});
  dlg.onclick=ev=>{if(ev.target!==dlg)return;const r=dlg.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>=r.right||ev.clientY<r.top||ev.clientY>=r.bottom)finish();};
  function draw(){for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.role===filter);const shown=visibleItems(items,search.value,filter);count.textContent=`${shown.length} of ${items.length}`;
    grid.replaceChildren(...shown.map(it=>{const b=button('art-choice');b.dataset.id=it.id;b.dataset.quality=it.quality;b.disabled=!!it.disabled;
      b.setAttribute('aria-pressed',it.id===current);b.setAttribute('aria-label',[it.name,it.quality,it.detail,it.note].filter(Boolean).join(' · '));
      const tile=node('span','art-frame');tile.append(photo(it.src),node('small','art-grade',it.quality));
      b.append(tile,node('strong','',it.name));if(it.detail)b.append(node('small','',it.detail));if(it.note)b.append(node('small','art-note',it.note));
      b.onclick=()=>finish(()=>onPick(it.id));return b;}));
    if(!shown.length)grid.append(node('p','art-none','No matches. Try a different name or filter.'));body.scrollTop=0;
  }
  if(onClear){const foot=node('footer','art-footer'),clear=button('','Clear this position');clear.onclick=()=>finish(onClear);foot.append(clear);dlg.append(foot);}
  search.oninput=draw;document.body.append(dlg);draw();dlg.showModal();heading.focus();
}

// All four slots stay in the same order on every rarity row. Repaint selection and
// badges in place to preserve keyboard focus when the user is pricing pieces.
export function gearRack(el,all,onPick){
  const cells=[];el.classList.add('gear-rack');el.setAttribute('role','group');el.setAttribute('aria-label','Gear by rarity and slot');el.replaceChildren();
  for(const q of [2,3,4,5]){const row=node('div','rack-row'),grade=quality({quality:q});row.dataset.quality=grade;row.setAttribute('role','group');row.setAttribute('aria-label',grade+' gear');row.append(node('strong','rack-grade',grade));
    for(const e of all.filter(e=>e.quality===q).sort((a,b)=>a.slot-b.slot)){const a=gearArt(e),b=button('rack-piece'),count=node('small','rack-count');b.dataset.gear=e.id;b.dataset.quality=grade;b.append(photo(a.src),node('span','',a.name),count);b.onclick=()=>onPick(e);row.append(b);cells.push({a,b,count});}el.append(row);}
  return (id,counts)=>{for(const {a,b,count} of cells){b.setAttribute('aria-pressed',a.id===id);const n=counts?.get(a.id)||0;count.textContent=counts?`${n} owned`:'';count.hidden=!counts;b.setAttribute('aria-label',`${a.quality} ${a.name}${counts?', '+n+' owned':''}`);}};
}
