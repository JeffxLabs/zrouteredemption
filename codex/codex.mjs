import {
  sumOwnedCosmeticBenefits,
  calcSpeedupDiamonds,
  calcResourceDiamonds,
  calcFortressBuffTotal,
  calcKingCrossServerBuff,
  calcVipLoginPoints,
  calcAllianceCapacity,
  calcScoutCost,
} from './model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const QUALITY = { 1: 'White', 2: 'Green', 3: 'Blue', 4: 'Purple', 5: 'Orange' };
const STORAGE_KEY = 'zr_owned_cosmetics_v1';

let DATA = null;
let ownedIds = new Set();

function loadOwned() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(raw)) ownedIds = new Set(raw.map(Number).filter(Number.isFinite));
  } catch (_) {
    ownedIds = new Set();
  }
}

function saveOwned() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...ownedIds])); } catch (_) {}
}

function fmtBenefits(list) {
  if (!list || !list.length) return '—';
  return list.map(b => {
    const val = b.param_type === 1 ? `+${(Math.round(b.value * 10000) / 100)}%` : `+${Number(b.value).toLocaleString('en-US')}`;
    return `${esc(b.name)} ${val}`;
  }).join(' · ');
}

function renderFaq() {
  const id = Number($('faq-select').value);
  const guide = DATA.faq_guides.find(g => g.id === id) || DATA.faq_guides[0];
  $('faq-steps').innerHTML = (guide?.steps || []).map((st, idx) => `
    <article class="guide-card">
      ${st.image ? `<img src="../assets/codex/faq/${esc(st.image)}" alt="${esc(st.title)}" loading="lazy">` : ''}
      <h3>${idx + 1}. ${esc(st.title)}</h3>
      <p>${esc(st.description)}</p>
    </article>
  `).join('');
}

function renderCosmeticTotals() {
  const sums = sumOwnedCosmeticBenefits(DATA.cosmetics, [...ownedIds]);
  if (!ownedIds.size) {
    $('cosmetic-totals').innerHTML = '<p class="subtle">Check owned cosmetics below to compute your stacked permanent owned bonuses (saved locally in your browser).</p>';
    return;
  }
  $('cosmetic-totals').innerHTML = `<div class="stat"><span>Owned cosmetics selected</span><b>${ownedIds.size}</b></div>`
    + (sums.map(b => {
      const val = b.param_type === 1 ? `+${(Math.round(b.value * 10000) / 100)}%` : `+${Number(b.value).toLocaleString('en-US')}`;
      return `<div class="stat"><span>${esc(b.name)}</span><b>${esc(val)}</b></div>`;
    }).join('') || '<p class="subtle">Selected cosmetics have no permanent owned stat bonus.</p>');
}

function renderCosmetics() {
  const cat = $('cos-cat').value;
  const q = $('cos-q').value.trim().toLowerCase();
  const rows = DATA.cosmetics.filter(c => {
    if (cat !== 'all' && c.category !== cat) return false;
    if (q) {
      const ob = (c.owned_benefits || []).map(b => b.name).join(' ');
      const eb = (c.equipped_benefits || []).map(b => b.name).join(' ');
      if (!`${c.name} ${c.category} ${ob} ${eb}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });
  $('cos-rows').innerHTML = rows.map(c => `<tr>
    <td><input type="checkbox" class="cos-own" data-id="${c.id}" aria-label="Own ${esc(c.name)}"${ownedIds.has(c.id) ? ' checked' : ''}></td>
    <th scope="row">${esc(c.name)}</th>
    <td>${esc(c.category)}</td>
    <td>${QUALITY[c.quality] || `Q${c.quality}`}</td>
    <td>${fmtBenefits(c.owned_benefits)}</td>
    <td>${fmtBenefits(c.equipped_benefits)}</td>
  </tr>`).join('') || '<tr><td colspan="6">No cosmetics match these filters.</td></tr>';
}

function renderFormulasCalc() {
  const mins = Math.max(0, Number($('f-speed-min').value) || 0);
  $('f-speed-out').textContent = `${calcSpeedupDiamonds(mins * 60).toLocaleString('en-US')} Diamonds`;

  const resKind = $('f-res-kind').value;
  const resAmt = Math.max(0, Number($('f-res-amt').value) || 0);
  $('f-res-out').textContent = `${calcResourceDiamonds(resKind, resAmt).toLocaleString('en-US')} Diamonds`;

  const fBase = Math.max(0, Number($('f-fort-base').value) || 0);
  const fCnt = Math.max(0, Math.floor(Number($('f-fort-cnt').value) || 0));
  const fTotal = calcFortressBuffTotal(fBase, fCnt);
  const fCross = calcKingCrossServerBuff(fBase, fCnt);
  $('f-fort-out').textContent = `Total stacked buff: +${fTotal.toFixed(2)}% (cross-server extra: +${fCross.toFixed(2)}%)`;

  const vipDays = Math.max(0, Number($('f-vip-days').value) || 0);
  const vipStreak = Math.max(0, Number($('f-vip-streak').value) || 0);
  const allTech = Math.max(0, Number($('f-all-tech').value) || 0);
  const scoutLv = Math.max(0, Number($('f-scout-lv').value) || 0);
  $('f-misc-out').textContent = `VIP Login Points: ${calcVipLoginPoints(vipDays, vipStreak)} (cap 600) · Alliance Cap: ${calcAllianceCapacity(allTech)} members · Scout Cost: ${calcScoutCost(scoutLv).toLocaleString('en-US')}`;
}

function renderProfPool() {
  const poolNo = Number($('prof-pool').value);
  const pool = DATA.profession_card_pools.find(p => p.pool_no === poolNo) || DATA.profession_card_pools[0];
  $('prof-rows').innerHTML = (pool?.top_entries || []).map(e => `<tr>
    <th scope="row">${e.id}</th>
    <td>${esc(e.item?.name || '')} ×${e.item?.count || 1}</td>
    <td>${QUALITY[e.item?.quality] || `Q${e.item?.quality || ''}`}</td>
    <td>${Number(e.weight).toLocaleString('en-US')}</td>
    <td>${Number(e.pct).toFixed(4)}%</td>
  </tr>`).join('');
}

async function init() {
  try {
    const res = await fetch('../data/codex_systems.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    loadOwned();

    $('faq-select').innerHTML = DATA.faq_guides.map(g => `<option value="${g.id}">${esc(g.title)} (${g.steps.length} steps)</option>`).join('');

    const cosCats = [...new Set(DATA.cosmetics.map(c => c.category))].sort();
    $('cos-cat').innerHTML = `<option value="all">All categories (${DATA.cosmetics.length})</option>`
      + cosCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    $('march-rows').innerHTML = DATA.march_skins.map(m => `<tr>
      <th scope="row">${m.id}</th>
      <td>${esc(m.name)}</td>
      <td>${m.attack_offset}</td>
      <td><code>${m.world_skill_id}</code></td>
    </tr>`).join('');

    $('badge-rows').innerHTML = DATA.badges.map(b => `<tr>
      <th scope="row">${b.id}</th>
      <td>${esc(b.name)}</td>
      <td><code>${esc(b.item_id)}</code></td>
      <td>${QUALITY[b.quality] || `Q${b.quality}`}</td>
    </tr>`).join('');

    $('firework-rows').innerHTML = DATA.fireworks.map(f => `<tr>
      <th scope="row">${f.id}</th>
      <td>${esc(f.name)}</td>
      <td>${f.duration_sec}s</td>
      <td>${f.max_gifts}</td>
      <td>${Math.round(f.available_sec / 3600)}h</td>
    </tr>`).join('');

    $('formula-rows').innerHTML = DATA.formulas.map(f => `<tr>
      <th scope="row">${f.id}</th>
      <td>${esc(f.name)}</td>
      <td>${esc(f.summary)}</td>
      <td><code>${esc(f.expression)}</code></td>
    </tr>`).join('');

    $('prof-summary').innerHTML = DATA.profession_card_pools.map(p => `
      <div class="stat"><span>Pool #${p.pool_no}</span><b>${p.entry_count} entries (total weight ${p.total_weight.toLocaleString('en-US')})</b></div>
    `).join('');
    $('prof-pool').innerHTML = DATA.profession_card_pools.map(p => `<option value="${p.pool_no}">Pool #${p.pool_no} (${p.entry_count} entries, top ${p.top_entries.length})</option>`).join('');

    $('faq-select').addEventListener('change', renderFaq);
    $('cos-cat').addEventListener('change', renderCosmetics);
    $('cos-q').addEventListener('input', renderCosmetics);
    $('cos-rows').addEventListener('change', e => {
      const cb = e.target.closest('.cos-own');
      if (!cb) return;
      const id = Number(cb.dataset.id);
      if (cb.checked) ownedIds.add(id);
      else ownedIds.delete(id);
      saveOwned();
      renderCosmeticTotals();
    });
    $('cos-clear').addEventListener('click', () => {
      ownedIds.clear();
      saveOwned();
      renderCosmeticTotals();
      renderCosmetics();
    });

    for (const id of ['f-speed-min', 'f-res-kind', 'f-res-amt', 'f-fort-base', 'f-fort-cnt', 'f-vip-days', 'f-vip-streak', 'f-all-tech', 'f-scout-lv']) {
      $(id).addEventListener('input', renderFormulasCalc);
      $(id).addEventListener('change', renderFormulasCalc);
    }
    $('prof-pool').addEventListener('change', renderProfPool);

    renderFaq();
    renderCosmeticTotals();
    renderCosmetics();
    renderFormulasCalc();
    renderProfPool();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load codex data: ${err.message}`;
  }
}

init();
