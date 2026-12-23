import { QUALITY_LABELS, starLabel, formatBenefitValue, getCurveRow, upgradeCost, rosterTotals, producerRoiHref } from './model.mjs';
import { loadPageState, savePageState } from '../assets/profile-store.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STORAGE_KEY = 'zr_survivor_roster_v1';

let DATA = null;
let selectedId = null;
let roster = [];

function loadRoster() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(raw)) {
      roster = raw.filter(x => x && Number.isInteger(x.id) && Number.isInteger(x.star) && x.star >= 0 && x.star <= 25);
    }
  } catch (_) {
    roster = [];
  }
}

function saveRoster() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(roster)); } catch (_) {}
}

function starOptions(selected) {
  let out = '';
  for (let s = 0; s <= 25; s++) {
    out += `<option value="${s}"${s === selected ? ' selected' : ''}>${starLabel(s)}</option>`;
  }
  return out;
}

function itemLabel(id) {
  return DATA.items[id] || id;
}

function renderList() {
  const postFilter = $('filter-post').value;
  const qualFilter = Number($('filter-quality').value);
  const query = $('filter-search').value.trim().toLowerCase();

  const matches = DATA.survivors.filter(s => {
    if (postFilter !== 'all' && `${s.classify}:${s.post}` !== postFilter) return false;
    if (qualFilter && s.quality !== qualFilter) return false;
    if (query && !s.name.toLowerCase().includes(query) && !s.post.toLowerCase().includes(query)) return false;
    return true;
  });

  $('match-count').textContent = `${matches.length} of ${DATA.survivors.length} survivors`;
  const rowsHtml = matches.slice(0, 120).map(s => {
    const r0 = getCurveRow(DATA, s, 0);
    const rMax = getCurveRow(DATA, s, 25);
    const bSummary = Object.entries(rMax.benefits).map(([bt, bv]) => {
      const def = DATA.benefit_defs[bt];
      return `${esc(def?.name || bt)}: ${esc(formatBenefitValue(def, bv))}`;
    }).join(' · ');
    const active = s.id === selectedId ? ' aria-current="true"' : '';
    const thumb = s.portrait ? `<img class="surv-thumb" src="../assets/survivors/${esc(s.portrait)}" width="32" height="32" alt="" loading="lazy">` : '';
    return `<tr${active}>
      <th scope="row"><button type="button" class="pick-survivor" data-id="${s.id}">${thumb}<span>${esc(s.name)}</span></button></th>
      <td>${esc(s.post)}</td>
      <td>${esc(QUALITY_LABELS[s.quality] || s.quality)}</td>
      <td>${r0.ability.toLocaleString('en-US')} → ${rMax.ability.toLocaleString('en-US')}</td>
      <td>${bSummary || '—'}</td>
    </tr>`;
  }).join('');
  $('survivor-rows').innerHTML = rowsHtml || '<tr><td colspan="5">No survivors match these filters.</td></tr>';
  $('list-cap-note').hidden = matches.length <= 120;
}

function renderPlanner() {
  const s = DATA.survivors.find(x => x.id === selectedId) || DATA.survivors[0];
  if (!s) return;
  selectedId = s.id;
  const fromStar = Math.min(25, Math.max(0, Number($('from-star').value)));
  let toStar = Math.min(25, Math.max(0, Number($('to-star').value)));
  if (toStar < fromStar) {
    toStar = fromStar;
    $('to-star').value = String(toStar);
  }
  const calc = upgradeCost(DATA, s, fromStar, toStar);
  const portrait = $('selected-portrait');
  if (portrait && s.portrait) {
    portrait.src = `../assets/survivors/${s.portrait}`;
    portrait.alt = s.name;
  }
  $('selected-name').textContent = `${s.name} · ${s.post} (${QUALITY_LABELS[s.quality] || `Q${s.quality}`})`;
  $('selected-meta').textContent = `Power: ${calc.fromRow.ability.toLocaleString('en-US')} → ${calc.toRow.ability.toLocaleString('en-US')} (+${calc.abilityGain.toLocaleString('en-US')}) · Unlock: ${s.auto_activate ? 'Auto-active' : `${s.medal_amount}× ${itemLabel(s.medal_id)}`}`;

  const costItems = Object.entries(calc.totalCosts);
  $('upgrade-costs').innerHTML = costItems.length
    ? costItems.map(([id, cnt]) => `<div><span>${esc(itemLabel(id))}</span><strong>${cnt.toLocaleString('en-US')}</strong></div>`).join('')
    : '<div><span>Upgrade cost</span><strong>0 (select a higher target star)</strong></div>';

  const bKeys = new Set([...Object.keys(calc.fromRow.benefits), ...Object.keys(calc.toRow.benefits)]);
  $('upgrade-benefits').innerHTML = [...bKeys].map(bt => {
    const def = DATA.benefit_defs[bt];
    const v0 = calc.fromRow.benefits[bt] || 0;
    const v1 = calc.toRow.benefits[bt] || 0;
    return `<div class="stat"><span>${esc(def?.name || bt)}</span><b>${esc(formatBenefitValue(def, v0))} → ${esc(formatBenefitValue(def, v1))}</b></div>`;
  }).join('') || '<p class="subtle">No active numeric benefit at this star.</p>';

  const maxInfo = getCurveRow(DATA, s, 25);
  $('roster-add-star').value = $('to-star').value;
  $('add-hint').textContent = `At ${starLabel(toStar)}: ${Object.entries(calc.toRow.benefits).map(([bt, bv]) => `${DATA.benefit_defs[bt]?.name}: ${formatBenefitValue(DATA.benefit_defs[bt], bv)}`).join(' · ') || `5★ Power ${maxInfo.ability.toLocaleString('en-US')}`}`;
}

function renderRoster() {
  const byId = new Map(DATA.survivors.map(s => [s.id, s]));
  const totals = rosterTotals(DATA, roster);
  $('roster-summary').innerHTML = `
    <div class="stat"><span>Assigned Survivors</span><b>${totals.count}</b></div>
    <div class="stat"><span>Food Output Bonus</span><b>+${totals.foodPct}%</b></div>
    <div class="stat"><span>Metal Output Bonus</span><b>+${totals.metalPct}%</b></div>
    <div class="stat"><span>Oil Output Bonus</span><b>+${totals.oilPct}%</b></div>
    <div class="stat"><span>Free Building Speedup Time</span><b>${totals.freeMinutes} min (${totals.freeSeconds.toLocaleString('en-US')}s)</b></div>
  `;

  const otherBenefits = Object.entries(totals.totals).filter(([bt]) => ![20001, 20002, 20003, 20006].includes(Number(bt)));
  $('roster-other-benefits').innerHTML = otherBenefits.length
    ? otherBenefits.map(([bt, bv]) => {
      const def = DATA.benefit_defs[bt];
      return `<div class="stat"><span>${esc(def?.name || bt)}</span><b>${esc(formatBenefitValue(def, bv))}</b></div>`;
    }).join('')
    : '<p class="subtle">Add Researchers, Medics, Instructors, or Advisors to see their totals here.</p>';

  $('open-roi').href = producerRoiHref(totals);
  $('roster-list').innerHTML = roster.length
    ? roster.map((entry, idx) => {
      const s = byId.get(entry.id);
      if (!s) return '';
      const row = getCurveRow(DATA, s, entry.star);
      const summary = Object.entries(row.benefits).map(([bt, bv]) => `${DATA.benefit_defs[bt]?.name}: ${formatBenefitValue(DATA.benefit_defs[bt], bv)}`).join(' · ');
      return `<div class="saved"><span><strong>${esc(s.name)}</strong> <small>${esc(s.post)} · ${starLabel(entry.star)} · ${esc(summary)}</small></span>
        <select aria-label="Star for ${esc(s.name)}" class="roster-star" data-idx="${idx}">${starOptions(entry.star)}</select>
        <button type="button" class="remove-roster" data-idx="${idx}">Remove</button></div>`;
    }).join('')
    : '<p class="subtle">No survivors assigned yet. Pick any survivor above and click “Add to my roster”.</p>';
}

async function init() {
  try {
    const res = await fetch('../data/survivors.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    loadRoster();

    const postOpts = DATA.posts.map(p => `<option value="${p.classify}:${esc(p.post)}">${esc(p.post)} (${p.count}) — ${esc(p.buildings.join(', ') || 'Base post')}</option>`).join('');
    $('filter-post').innerHTML = `<option value="all">All posts (${DATA.survivors.length})</option>${postOpts}`;
    $('from-star').innerHTML = starOptions(0);
    $('to-star').innerHTML = starOptions(25);
    $('roster-add-star').innerHTML = starOptions(25);
    selectedId = DATA.survivors[0]?.id || null;

    $('vip-radar-rows').innerHTML = DATA.vip_radar_workers.map(v => `
      <tr>
        <th scope="row">${v.star}★</th>
        <td>${esc(v.chest_name)} ×${v.count}</td>
        <td>${v.rewards.map(r => `${esc(r.name)} ×${r.count}`).join(', ')}</td>
      </tr>
    `).join('');

    $('filter-post').addEventListener('change', renderList);
    $('filter-quality').addEventListener('change', renderList);
    $('filter-search').addEventListener('input', renderList);
    $('survivor-rows').addEventListener('click', e => {
      const btn = e.target.closest('.pick-survivor');
      if (!btn) return;
      selectedId = Number(btn.dataset.id);
      renderList();
      renderPlanner();
    });
    $('from-star').addEventListener('change', () => { renderPlanner(); savePageState('survivors', { selectedId, fromStar: $('from-star').value, toStar: $('to-star').value }); });
    $('to-star').addEventListener('change', () => { renderPlanner(); savePageState('survivors', { selectedId, fromStar: $('from-star').value, toStar: $('to-star').value }); });
    const savedSurv = loadPageState('survivors', {});
    if (savedSurv.selectedId && DATA.survivors.some(x => x.id === Number(savedSurv.selectedId))) selectedId = Number(savedSurv.selectedId);
    if (savedSurv.fromStar !== undefined) $('from-star').value = savedSurv.fromStar;
    if (savedSurv.toStar !== undefined) $('to-star').value = savedSurv.toStar;

    $('add-to-roster').addEventListener('click', () => {
      const star = Number($('roster-add-star').value);
      const existing = roster.find(x => x.id === selectedId);
      if (existing) existing.star = star;
      else roster.push({ id: selectedId, star });
      saveRoster();
      renderRoster();
      window.ZR?.toast?.('Added to survivor roster');
    });

    $('clear-roster').addEventListener('click', () => {
      roster = [];
      saveRoster();
      renderRoster();
    });

    $('roster-list').addEventListener('change', e => {
      const sel = e.target.closest('.roster-star');
      if (!sel) return;
      roster[Number(sel.dataset.idx)].star = Number(sel.value);
      saveRoster();
      renderRoster();
    });

    $('roster-list').addEventListener('click', e => {
      const btn = e.target.closest('.remove-roster');
      if (!btn) return;
      roster.splice(Number(btn.dataset.idx), 1);
      saveRoster();
      renderRoster();
    });

    renderList();
    renderPlanner();
    renderRoster();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = 'This page could not load its data. Try again.';
  }
}

init();
