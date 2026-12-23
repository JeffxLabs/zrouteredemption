import { esc, fmtNum, rarityBadgeHtml } from '../assets/tool-kit.mjs';
import { getProfile, hasSavedProfile, onProfileChange, loadPageState, savePageState } from '../assets/profile-store.mjs';
import {
  calcSpeedupDiamonds,
  calcResourceDiamonds,
  calcFortressBuffTotal,
  calcKingCrossServerBuff,
  calcVipLoginPoints,
  calcAllianceCapacity,
  calcScoutCost,
  calcInstanceDamageMod,
  calcHeroPowerFormula,
  calcArenaElo,
  calcDamageSoftCap,
} from './model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let DEEP = null;
let hqFilter = 'all';

function saveCodexState() {
  savePageState('codex', {
    hqFilter,
    faqSelect: $('faq-select').value,
    formulaCat: $('formula-cat').value,
    profPool: $('prof-pool').value,
  });
}

function renderHqRoadmap() {
  const rm = DEEP?.hq_roadmap;
  if (!rm || !$('hq-timeline')) return;
  const prof = getProfile();
  const curHq = prof.hq || 25;
  const curRow = rm.levels.find(x => x.hq === curHq) || rm.levels[0];

  $('hq-summary').innerHTML = `
    <div class="kpi-card"><small>Your Profile HQ</small><strong>HQ Lv.${curHq}</strong><span>${hasSavedProfile() ? 'Synced with Commander Profile' : 'Example value'}</span></div>
    <div class="kpi-card"><small>Hero Lv Cap</small><strong>Lv.${curRow.hero_lv_cap}</strong><span>Max hero level at HQ ${curHq}</span></div>
    <div class="kpi-card"><small>Alliance Helps</small><strong>${curRow.help_max_count} helps</strong><span>UI gates at HQ ${curHq}: ${curRow.ui_unlocks}</span></div>
  `;

  const rows = rm.levels.filter(l => {
    if (hqFilter === 'unlocked') return l.hq <= curHq;
    if (hqFilter === 'next') return l.hq > curHq && l.hq <= curHq + 5;
    return true;
  });

  $('hq-timeline').innerHTML = rows.map(l => {
    const cls = l.hq === curHq ? ' current' : (l.hq === curHq + 1 ? ' next' : '');
    const bldTags = (l.buildings || []).map(b => `<span class="q-badge q3">${esc(b.name)}</span>`).join(' ');
    const msList = (l.milestones || []).map(m => esc(m)).join(' · ');
    return `<div class="roadmap-tier${cls}">
      <div class="roadmap-hq">HQ ${l.hq}<small>Hero Lv.${l.hero_lv_cap}</small><small>${l.help_max_count} helps</small></div>
      <div>
        <div>${bldTags || '<span class="subtle">Tier stat &amp; cap upgrade</span>'}</div>
        ${msList ? `<p class="subtle" style="margin:4px 0 0">${msList}</p>` : ''}
      </div>
    </div>`;
  }).join('') || '<p class="subtle">You are already at Max HQ 30.</p>';

  $('server-day-rows').innerHTML = (rm.server_days || []).map(sd => `
    <div class="diff-card">
      <h4>${esc(sd.label)}</h4>
      <p class="subtle" style="margin:4px 0 0">${esc(sd.detail)}</p>
    </div>
  `).join('');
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

function renderFormulasCalc() {
  const mins = Math.max(0, Number($('f-speed-min').value) || 0);
  $('f-speed-out').textContent = `${fmtNum(calcSpeedupDiamonds(mins * 60))} Diamonds`;

  const resKind = $('f-res-kind').value;
  const resAmt = Math.max(0, Number($('f-res-amt').value) || 0);
  $('f-res-out').textContent = `${fmtNum(calcResourceDiamonds(resKind, resAmt))} Diamonds`;

  const fBase = Math.max(0, Number($('f-fort-base').value) || 0);
  const fCnt = Math.max(0, Math.floor(Number($('f-fort-cnt').value) || 0));
  const fTotal = calcFortressBuffTotal(fBase, fCnt);
  const fCross = calcKingCrossServerBuff(fBase, fCnt);
  $('f-fort-out').textContent = `Total stacked buff: +${fTotal.toFixed(2)}% (cross-server extra: +${fCross.toFixed(2)}%)`;

  const vipDays = Math.max(0, Number($('f-vip-days').value) || 0);
  const vipStreak = Math.max(0, Number($('f-vip-streak').value) || 0);
  const allTech = Math.max(0, Number($('f-all-tech').value) || 0);
  const scoutLv = Math.max(0, Number($('f-scout-lv').value) || 0);
  $('f-misc-out').textContent = `VIP Login Points: ${calcVipLoginPoints(vipDays, vipStreak)} (cap 600) · Alliance Cap: ${calcAllianceCapacity(allTech)} members · Scout Cost: ${fmtNum(calcScoutCost(scoutLv))}`;

  const diff = Number($('f-inst-diff').value) || 0;
  const mod = calcInstanceDamageMod(diff);
  $('f-inst-out').textContent = `Damage Bonus +${(mod.bonus * 100).toFixed(0)}% · Damage Reduction +${(mod.reduction * 100).toFixed(0)}%`;

  // Hero Power, Arena Elo, Soft Cap
  const hp = calcHeroPowerFormula({
    heroLv: $('fc-hp-lv').value,
    starCount: $('fc-hp-stars').value,
    skillTotalLv: $('fc-hp-skills').value,
    tierWeight: $('fc-hp-mult').value,
  });
  const base5 = calcHeroPowerFormula({
    heroLv: $('fc-hp-lv').value,
    starCount: 5,
    skillTotalLv: $('fc-hp-skills').value,
    tierWeight: $('fc-hp-mult').value,
  });
  $('fc-hp-out').innerHTML = `Projected Hero Power: <strong>${fmtNum(hp)}</strong> <small>(5★ baseline: ${fmtNum(base5)})</small>`;

  const ar = calcArenaElo($('fc-ar-self').value, $('fc-ar-opp').value);
  $('fc-ar-out').innerHTML = `Victory: <strong>+${ar.winGain} pts</strong> · Defeat: <strong>-${ar.lossDrop} pts</strong>`;

  const rawD = Number($('fc-sc-dmg').value) || 0;
  const softD = calcDamageSoftCap(rawD);
  $('fc-sc-out').innerHTML = `Score: <strong>${fmtNum(softD)}</strong> (${rawD > 20000 ? `${Math.round(softD * 100 / rawD)}% of linear above 20K` : '100% linear'})`;
}

/** Rows the engine keeps from an older dragon game do nothing here, so they are not listed. */
const gameFormulas = () => (DEEP?.formulas_full || []).filter(f => !f.legacy_engine);

function renderFormulaTable() {
  const rows = gameFormulas();
  const cat = $('formula-cat').value;
  const q = $('formula-q').value.trim().toLowerCase();
  const filtered = rows.filter(f => {
    if (cat !== 'all' && f.category !== cat) return false;
    if (q && !`${f.id} ${f.category} ${f.title} ${f.formula}`.toLowerCase().includes(q)) return false;
    return true;
  });
  $('formula-rows').innerHTML = filtered.map(f => `<tr>
    <th scope="row" id="formula-${f.id}">${f.id}</th>
    <td><span class="q-badge q3">${esc(f.category)}</span></td>
    <td><strong>${esc(f.title)}</strong></td>
    <td><code>${esc(f.formula)}</code></td>
  </tr>`).join('') || '<tr><td colspan="4">No formulas match that filter.</td></tr>';
}

function renderPatchDiff() {
  const pd = DEEP?.patch_diff;
  if (!pd || !$('diff-cards')) return;
  $('diff-cards').innerHTML = (pd.highlights || []).map(h => {
    return `<article class="diff-card">
      <h3>${esc(h.title)}</h3>
      <p class="subtle" style="margin:0">${esc(h.detail)}</p>
    </article>`;
  }).join('');

  const nerfs = (pd.nerfed_cities || []).map(n =>
    `<li><strong>Lv.${n.level} ${esc(n.name)}</strong> (${n.count}×): <s>${fmtNum(n.old_hp)}</s> → <strong>${fmtNum(n.new_hp)} HP</strong></li>`
  ).join('');
  $('diff-details').innerHTML = `
    <ul>${nerfs}</ul>
  `;
}

function renderProfPool() {
  const poolNo = Number($('prof-pool').value);
  const pool = DATA.profession_card_pools.find(p => p.pool_no === poolNo) || DATA.profession_card_pools[0];
  $('prof-rows').innerHTML = (pool?.top_entries || []).map(e => `<tr>
    <th scope="row">${e.id}</th>
    <td>${esc(e.item?.name || '')} ×${e.item?.count || 1}</td>
    <td>${rarityBadgeHtml(e.item?.quality)}</td>
    <td>${fmtNum(e.weight)}</td>
    <td>${Number(e.pct).toFixed(4)}%</td>
  </tr>`).join('');
}

async function init() {
  try {
    const [res, resDeep] = await Promise.all([
      fetch('../data/codex_systems.json'),
      fetch('../data/deep_systems.json'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    DEEP = resDeep.ok ? await resDeep.json() : null;

    const saved = loadPageState('codex', {});
    if (saved.hqFilter) hqFilter = saved.hqFilter;

    $('faq-select').innerHTML = DATA.faq_guides.map(g => `<option value="${g.id}">${esc(g.title)} (${g.steps.length} steps)</option>`).join('');
    $('badge-grid').innerHTML = DATA.badges.map(b => `
      <article class="art-card q${b.quality || 0}">
        ${b.icon ? `<img src="../assets/codex/badges/${esc(b.icon)}" alt="${esc(b.name)}" loading="lazy">` : ''}
        <h4>${esc(b.name)}</h4>
        <p>${rarityBadgeHtml(b.quality)} · <code>${esc(b.item_id)}</code></p>
      </article>
    `).join('');

    $('firework-rows').innerHTML = DATA.fireworks.map(f => `<tr>
      <th scope="row">${f.id}</th>
      <td>${esc(f.name)}</td>
      <td>${f.duration_sec}s</td>
      <td>${f.max_gifts}</td>
      <td>${Math.round(f.available_sec / 3600)}h</td>
    </tr>`).join('');

    const allFormulas = gameFormulas();
    const fCats = [...new Set(allFormulas.map(f => f.category || 'Core'))];
    $('formula-cat').innerHTML = `<option value="all">All categories (${allFormulas.length})</option>`
      + fCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    $('prof-summary').innerHTML = `<div class="kpi-grid">${DATA.profession_card_pools.map(p => `
      <div class="kpi-card"><small>Pool #${p.pool_no}</small><strong>${p.entry_count} entries</strong><span>Total weight ${fmtNum(p.total_weight)}</span></div>
    `).join('')}</div>`;
    $('prof-pool').innerHTML = DATA.profession_card_pools.map(p => `<option value="${p.pool_no}">Pool #${p.pool_no} (${p.entry_count} entries, top ${p.top_entries.length})</option>`).join('');

    if (saved.faqSelect) $('faq-select').value = saved.faqSelect;
    if (saved.formulaCat) $('formula-cat').value = saved.formulaCat;
    if (saved.profPool) $('prof-pool').value = saved.profPool;

    $('hq-filter-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.hqf === hqFilter));
    $('hq-filter-tabs').addEventListener('click', e => {
      const btn = e.target.closest('button[data-hqf]');
      if (!btn) return;
      hqFilter = btn.dataset.hqf;
      $('hq-filter-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn));
      renderHqRoadmap();
      saveCodexState();
    });

    $('faq-select').addEventListener('change', () => { renderFaq(); saveCodexState(); });
    $('f-speed-presets').addEventListener('click', e => {
      const btn = e.target.closest('button[data-min]');
      if (!btn) return;
      $('f-speed-min').value = btn.dataset.min;
      renderFormulasCalc();
    });
    $('f-res-presets').addEventListener('click', e => {
      const btn = e.target.closest('button[data-amt]');
      if (!btn) return;
      $('f-res-amt').value = btn.dataset.amt;
      renderFormulasCalc();
    });

    for (const id of ['f-speed-min', 'f-res-kind', 'f-res-amt', 'f-fort-base', 'f-fort-cnt', 'f-vip-days', 'f-vip-streak', 'f-all-tech', 'f-scout-lv', 'f-inst-diff', 'fc-hp-lv', 'fc-hp-stars', 'fc-hp-skills', 'fc-hp-mult', 'fc-ar-self', 'fc-ar-opp', 'fc-sc-dmg']) {
      $(id).addEventListener('input', renderFormulasCalc);
      $(id).addEventListener('change', renderFormulasCalc);
    }
    $('formula-cat').addEventListener('change', () => { renderFormulaTable(); saveCodexState(); });
    $('formula-q').addEventListener('input', renderFormulaTable);
    $('prof-pool').addEventListener('change', () => { renderProfPool(); saveCodexState(); });

    onProfileChange(() => renderHqRoadmap());

    renderHqRoadmap();
    renderFaq();
    renderFormulasCalc();
    renderFormulaTable();
    renderPatchDiff();
    renderProfPool();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = 'This page could not load its data. Try again.';
  }
}

init();
