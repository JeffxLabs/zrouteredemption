import { mountGuide, splitSteps } from '../assets/live-guide.mjs';

const $ = id => document.getElementById(id);
const ART = '../assets/updates/';
const STAT = { 10001: 'Command', 10002: 'Hero HP', 10003: 'Hero ATK', 10004: 'Hero DEF' };

mountGuide(({ new_year: ny, decoration }, { raw, tx, esc, fmtNum }) => {
  $('ny-events').innerHTML = ny.events.map(e => `<article class="guide-card">
    <img src="${ART}${e.art}.webp" width="640" height="360" alt="" loading="lazy">
    <div class="body"><h3>${tx(e.name)}</h3><details><summary>How it works</summary>
      <ol>${splitSteps(raw(e.rules)).map(s => `<li>${esc(s)}</li>`).join('')}</ol></details></div>
  </article>`).join('');
  $('ny-items').innerHTML = ny.items.map(i => `<li><img src="${ART}${i.icon}.webp" width="52" height="52" alt="" loading="lazy">
    <div><b>${tx(i.name)}</b><span>${tx(i.desc)}</span></div></li>`).join('');
  $('ny-names').innerHTML = ny.text_only.map(k => `<li>${tx(k)}</li>`).join('');

  $('deco-name').innerHTML = tx(decoration.name);
  $('deco-desc').innerHTML = tx(decoration.desc);
  const types = decoration.levels[0].benefits.map(b => b.type);
  let spent = 0;
  $('deco-head').innerHTML = `<th class="txt">Reach</th><th>Copies</th><th>Total</th>${types.map(t => `<th>${STAT[t]}</th>`).join('')}`;
  // A row's cost buys the row after it; the first copy builds Lv.1.
  $('deco-rows').innerHTML = decoration.levels.slice(1).map((l, i) => {
    const cost = decoration.levels[i].cost;
    if (!cost) return '';
    spent += cost;
    return `<tr><th scope="row" class="txt">Lv.${l.level}${l.star ? ` · ${l.star}★` : ''}</th><td>${fmtNum(cost)}</td><td>${fmtNum(spent)}</td>${
      types.map(t => `<td>+${fmtNum(l.benefits.find(b => b.type === t)?.value ?? 0)}</td>`).join('')}</tr>`;
  }).join('');
}).catch(() => {
  $('ny-events').innerHTML = '<p>These details could not load. Check your connection and reload the page.</p>';
});
