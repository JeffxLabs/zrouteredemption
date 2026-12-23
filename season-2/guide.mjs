import { mountGuide } from '../assets/live-guide.mjs';

const $ = id => document.getElementById(id);
const ART = '../assets/season-2/polar/';

mountGuide(({ season2 }, { tx, chips }) => {
  $('countdown-cards').innerHTML = season2.countdown.map(d => `<article class="guide-card">
    <img src="${ART}${d.art}.webp" width="560" height="559" alt="" loading="lazy">
    <div class="body"><span class="day">${d.days_left === 1 ? '1 day to go' : `${d.days_left} days to go`}</span>
      <h3>${tx(d.name)}</h3><p>${tx(d.desc)}</p>
      <details><summary>Warzone task and reward</summary><p>${tx(d.task)}</p>${chips(d.rewards)}</details></div>
  </article>`).join('');
  $('rule-cards').innerHTML = season2.rules.map(r => `<article class="rule-row">
    <img src="${ART}${r.art}.webp" width="720" height="376" alt="" loading="lazy">
    <div><h3>${tx(r.name)}</h3><p>${tx(r.desc)}</p>${r.points.length ? `<dl>${r.points.map(p => `<div>
      <dt>${p.icon ? `<img src="${ART}${p.icon}.webp" width="24" height="24" alt="">` : ''}${tx(p.title)}</dt><dd>${tx(p.desc)}</dd></div>`).join('')}</dl>` : ''}</div>
  </article>`).join('');
  for (const side of ['warm', 'cold']) {
    $(`manual-${side}`).innerHTML = season2.manual[side].map(m => `<div><dt>${tx(m.title)}</dt><dd>${tx(m.desc)}</dd></div>`).join('');
  }
}).catch(() => {
  for (const id of ['countdown-cards', 'rule-cards']) $(id).innerHTML = '<p>This guide could not load. Check your connection and reload the page.</p>';
});
