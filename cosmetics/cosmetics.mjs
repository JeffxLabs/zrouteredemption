/** Cosmetics gallery: every design with its art, bonuses and sources, plus the owned-bonus total. */
import { esc, fmtNum, rarityBadgeHtml } from '../assets/tool-kit.mjs';
import { getLang, t } from '../assets/field-i18n.mjs';
import { STORAGE_KEY, bonusTotals, formatBonus, matches, sourceKinds } from './model.mjs';

const $ = id => document.getElementById(id);
const ART = '../assets/cosmetics/';
const KINDS = {
  start: 'You start with it', shop: 'Shop', event: 'Event', rank: 'Ranking', season: 'Season reward',
  pass: 'Battle pass', level: 'Level or stage reward', pack: 'Pack or top-up', other: 'Other', none: 'No source found',
};
const DIVISION = { 4: 'Silver League', 5: 'Gold League', 6: 'Diamond League' };

const load = async path => {
  const res = await fetch(`../data/${path}`);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
};

let data;
let text = {};
let face = '';
let open = '';
let owned = new Set();
try { owned = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]').map(Number).filter(Number.isFinite)); } catch (_) {}

const tx = key => text[key] || '';
const days = n => (n ? t('{0} days', n) : t('Permanent'));
const price = cost => `${fmtNum(cost[1])} × ${tx(cost[0])}`;
const places = rows => rows.map(([from, to, n]) => `${from === to ? `#${from}` : `#${from}–${to}`}: ${days(n)}`).join(' · ');

function sourceText(s) {
  const at = s.at ? tx(s.at) : '';
  switch (s.k) {
    case 'default': return [t('You start with it'), ''];
    case 'office': return [t('Cabinet office'), t('Yours while you hold this office in the Capitol.')];
    case 'fighter': return [t('Fighter'), t('Upgrade Fighter to Lv.{0} to obtain.', s.n)];
    case 'shop': return [at, `${price(s.cost)} · ${days(s.days)}`];
    case 'box': return [at, s.cost ? `${tx(s.shop)}: ${price(s.cost)}` : t('Pick it from this chest.')];
    case 'rank': return [at, places(s.rows)];
    case 'duel': return [t('Champion Duel'), places(s.rows)];
    case 'league': return [t('Doomsday Showdown'), `${t(DIVISION[s.division])} · ${t('Top {0}, up to {1} days', s.n, s.days)}`];
    case 'season': return [t('Season {0}', s.season), `${t('Alliance reward tier {0}', s.n)} · ${days(s.days)}`];
    case 'day': return [at, t('Login day {0}', s.n)];
    case 'points': return [at, t('Reach {0} points', s.n)];
    case 'pass': return [s.season ? t('Season {0} battle pass', s.season) : t('Event battle pass'), t('Pass level {0}', s.n)];
    case 'vip': return [t('VIP {0} pack', s.n), days(s.days)];
    case 'stage': return [at, t('Clear stage {0}', s.n)];
    case 'topup': return [at, t('Top up {0} Diamonds in total', fmtNum(s.n))];
    case 'level': return [at, `${t('Level {0}', s.n)} · ${days(s.days)}`];
    case 'go': return [at, days(s.days)];
    case 'weapon': return [t('Exclusive weapon'), t('Unlocks as you level the hero’s exclusive weapon.')];
    default: return [t('No source found'), ''];
  }
}

function sources(list) {
  const places = new Map();
  for (const [head, line] of list.map(sourceText)) places.set(head, [...(places.get(head) || []), line].filter(Boolean));
  return `<ul class="sources">${[...places].map(([head, lines]) =>
    `<li><b>${esc(head)}</b>${lines.map(line => `<span>${esc(line)}</span>`).join('')}</li>`).join('')}</ul>`;
}

const bonuses = list => list.map(b => `${esc(tx(b[0]))} ${formatBonus(b[1], b[2])}`).join('<br>');
const gives = item => (item.own.length || item.use?.length ? `<dl class="gives">${
  item.own.length ? `<div><dt>${esc(t('For owning it'))}</dt><dd>${bonuses(item.own)}</dd></div>` : ''}${
  item.use?.length ? `<div><dt>${esc(t('While you use it'))}</dt><dd>${bonuses(item.use)}</dd></div>` : ''}</dl>` : `<p>${esc(t('No bonus'))}</p>`);

function art(item) {
  const src = `${ART}${item.g}/${item.g}_${item.id}.webp`;
  if (item.g === 'frame') return `<div class="framed"><img class="face" src="${ART}portrait/${face}.webp" alt=""><img src="${src}" alt="" loading="lazy"></div>`;
  if (item.g === 'plate') return `<div class="worded"><img src="${src}" alt="" loading="lazy"><span>${esc($('try-plate')?.value || t('My base'))}</span></div>`;
  if (item.g === 'bubble') return `<div class="worded" style="--ink:${esc(item.ink || '#33291d')}"><img src="${src}" alt="" loading="lazy"><span>${esc($('try-bubble')?.value || t('Only the strong survive!'))}</span></div>`;
  return `<img src="${src}" alt="" loading="lazy">`;
}

function card(item) {
  const more = [item.desc, ...(item.extra || [])].map(tx).filter(Boolean);
  return `<article class="design q${item.q}${owned.has(item.id) ? ' owned' : ''}" data-id="${item.id}"><div class="art">${art(item)}</div><div class="body">
    <div class="top"><h3>${esc(tx(item.name))}</h3>${rarityBadgeHtml(item.q)}</div>${gives(item)}${sources(item.src)}${
    more.length ? `<details><summary>${esc(t('Details'))}</summary>${more.map(p => `<p>${esc(p)}</p>`).join('')}</details>` : ''}
    <label class="own"><input type="checkbox"${owned.has(item.id) ? ' checked' : ''}>${esc(t('I own this'))}</label></div></article>`;
}

const TRY = {
  frame: () => `<div class="tryon"><div class="faces" role="group" aria-label="${esc(t('Portrait'))}">${data.portraits.map((p, i) =>
    `<button type="button" data-face="${p}" aria-pressed="${p === face}" aria-label="${esc(t('Portrait {0}', i + 1))}"><img src="${ART}portrait/${p}.webp" alt=""></button>`).join('')}</div><span>${esc(t('Try the frames on a starter portrait.'))}</span></div>`,
  plate: () => `<div class="tryon"><label>${esc(t('Try a base name'))}<input id="try-plate" maxlength="20" placeholder="${esc(t('My base'))}"></label></div>`,
  bubble: () => `<div class="tryon"><label>${esc(t('Try a message'))}<input id="try-bubble" maxlength="60" placeholder="${esc(t('Only the strong survive!'))}"></label></div>`,
};

function renderTotals() {
  const totals = bonusTotals(data.items, owned);
  $('totals').innerHTML = `<div class="kpi-grid"><div class="kpi-card"><small>${esc(t('Designs you own'))}</small><strong>${
    data.items.filter(i => owned.has(i.id)).length} / ${data.items.length}</strong></div>${totals.map(b =>
    `<div class="kpi-card"><small>${esc(tx(b.key))}</small><strong>${formatBonus(b.value, b.percent)}</strong></div>`).join('')}</div>`;
}

function filter() {
  const query = $('q').value.trim().toLowerCase();
  const kind = $('how').value;
  let count = 0;
  for (const el of document.querySelectorAll('.design[data-id]')) {
    const item = data.items.find(i => i.id === Number(el.dataset.id));
    const show = (!kind || sourceKinds(item).has(kind)) && (!$('mine').checked || owned.has(item.id)) && matches(el.textContent, query);
    el.hidden = !show;
    count += show;
  }
  const filtering = Boolean(query || kind || $('mine').checked);
  // One design type at a time; a search or filter looks through all of them.
  for (const group of document.querySelectorAll('.group')) {
    const cards = [...group.querySelectorAll('.design[data-id]')];
    group.hidden = filtering ? !cards.some(el => !el.hidden) : group.id !== open;
  }
  $('jump').hidden = filtering;
  for (const link of $('jump').children) link.setAttribute('aria-current', String(link.hash === `#${open}`));
  $('none').hidden = !filtering || count > 0;
}

const small = (id, name, note = '', src = `${ART}${id}.webp`) => `<article class="design"><div class="art"><img src="${src}" alt="" loading="lazy"></div><div class="body"><h3>${esc(name)}</h3>${note}</div></article>`;

function render() {
  const kept = { plate: $('try-plate')?.value || '', bubble: $('try-bubble')?.value || '', how: $('how').value };
  const label = g => tx(g.label);
  const extra = [
    ['hq', t('Stock base looks'), data.hq.length, `<p>${esc(t('Without a skin, your base changes its look at these HQ levels.'))}</p><div class="designs small">${data.hq.map(l => small(`hq/${l.art}`, `HQ ${l.level}`)).join('')}</div>`],
    ['emote', t('Map emotes'), data.emotes.length, `<div class="designs small emotes">${data.emotes.map(e => small(`emote/emote_${e.id}`, tx(e.name), sources(e.src))).join('')}</div>`],
    ['outfit', t('Hero outfits'), data.outfits.length, `<div class="designs">${data.outfits.map(o =>
      `<article class="design"><div class="art"><img src="../assets/heroes/outfits/${o.art}" alt="" loading="lazy"></div><div class="body"><h3>${esc(tx(o.name))}</h3><p>${esc(o.hero)}</p>${gives(o)}${sources(o.src)}</div></article>`).join('')}</div>`],
  ];
  $('stamp').textContent = t('{0} designs · {1} types', data.items.length + data.emotes.length + data.outfits.length + data.hq.length, data.groups.length + extra.length);
  $('jump').innerHTML = [...data.groups.map(g => [g.id, label(g)]), ...extra].map(([id, name]) => `<a href="#${id}">${esc(name)}</a>`).join('');
  $('how').innerHTML = `<option value="">${esc(t('Everywhere'))}</option>${Object.entries(KINDS).filter(([k]) => data.items.some(i => sourceKinds(i).has(k))).map(([k, name]) => `<option value="${k}">${esc(t(name))}</option>`).join('')}`;
  $('how').value = kept.how;
  $('groups').innerHTML = data.groups.map(g => {
    const items = data.items.filter(i => i.g === g.id);
    return `<section class="group ${g.id}" id="${g.id}"><h2>${esc(label(g))} <small>${items.length}</small></h2>${TRY[g.id]?.() || ''}<div class="designs">${items.map(card).join('')}</div></section>`;
  }).join('') + extra.map(([id, name, n, html]) => `<section class="group" id="${id}"><h2>${esc(name)} <small>${n}</small></h2>${html}</section>`).join('');
  $('try-plate').value = kept.plate;
  $('try-bubble').value = kept.bubble;
  write('plate');
  write('bubble');
  renderTotals();
  filter();
}

/** The address says which design type is open, so a type can be linked to. */
function pick() {
  const id = location.hash.slice(1);
  if ([...data.groups.map(g => g.id), 'hq', 'emote', 'outfit'].includes(id)) open = id;
  else if (open) return false;
  else open = data.groups[0].id;
  return true;
}

function write(group) {
  const input = $(`try-${group}`);
  for (const el of document.querySelectorAll(`.${group} .worded span`)) el.textContent = input.value.trim() || input.placeholder;
}

async function draw() {
  const lang = getLang();
  text = { ...english, ...(lang === 'en' ? {} : await load(`cosmetics_text/${lang}.json`).catch(() => ({}))) };
  render();
}

let english = {};
async function init() {
  [data, english] = await Promise.all([load('cosmetics.json'), load('cosmetics_text/en.json')]);
  face = data.portraits[0];
  pick();
  await draw();
  window.addEventListener('zr:lang-change', draw);
  for (const id of ['q', 'how', 'mine']) $(id).addEventListener('input', filter);
  $('groups').addEventListener('input', event => {
    if (event.target.id === 'try-plate') return write('plate');
    if (event.target.id === 'try-bubble') return write('bubble');
    if (!event.target.closest('.own')) return;
    const el = event.target.closest('.design');
    const id = Number(el.dataset.id);
    if (event.target.checked) owned.add(id); else owned.delete(id);
    el.classList.toggle('owned', event.target.checked);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...owned])); } catch (_) {}
    renderTotals();
  });
  $('groups').addEventListener('click', event => {
    const button = event.target.closest('[data-face]');
    if (!button) return;
    face = button.dataset.face;
    for (const b of document.querySelectorAll('[data-face]')) b.setAttribute('aria-pressed', String(b === button));
    for (const img of document.querySelectorAll('.framed .face')) img.src = `${ART}portrait/${face}.webp`;
  });
  window.addEventListener('hashchange', () => { if (pick()) filter(); });
}

init().catch(() => { $('groups').innerHTML = '<p>The designs could not load. Check your connection and reload the page.</p>'; });
