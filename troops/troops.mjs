import { esc, fmtNum, fmtDur, loadItemIcons, rewardChipsHtml } from '../assets/tool-kit.mjs';
import { getProfile, onProfileChange, loadPageState, savePageState } from '../assets/profile-store.mjs';
import { batchSoldierCost, vipDelta, decoLevelLabel, decoUpgradeCost, soldiersForVsPoints } from './model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let ICONS = {};
let selectedDecoId = null;

function fmtBenefit(defs, typeId, value) {
  const def = defs[String(typeId)];
  const n = Number(value) || 0;
  if (def?.param_type === 1) return `+${Math.round(n * 10000) / 100}%`;
  return `+${n.toLocaleString('en-US')}`;
}

function renderSoldiers() {
  const tierLv = Number($('sol-tier').value);
  const mode = $('sol-mode').value;
  const count = Math.max(0, Number($('sol-count').value) || 0);
  const speed = Math.max(0, Number($('sol-speed').value) || 0);
  const vsTarget = Math.max(0, Number($('sol-vs-target').value) || 0);
  const vsBuff = Math.max(0, Number($('sol-vs-buff').value) || 0);
  const tier = DATA.soldiers.tiers.find(t => t.level === tierLv) || DATA.soldiers.tiers[0];
  const r = batchSoldierCost(tier, count, speed, mode);
  const vs = soldiersForVsPoints(tier, vsTarget, vsBuff, speed);

  if (tier.icon) {
    $('sol-portrait').src = `../assets/troops/${tier.icon}`;
    $('sol-portrait').alt = tier.name;
  }
  $('sol-name').textContent = `T${tier.level} · ${tier.name}`;
  $('sol-gate').textContent = `Barracks Lv.${tier.unlock_camp_level}${tier.tech_gate ? ` · ${tier.tech_gate.name}` : ''}`;

  $('sol-out').innerHTML = `
    <div class="stat"><span>Food / Metal</span><b>${fmtNum(r.food)} / ${fmtNum(r.metal)}</b></div>
    <div class="stat"><span>Base time</span><b>${esc(fmtDur(r.baseSec))}</b></div>
    <div class="stat"><span>Boosted time (+${speed}%)</span><b>${esc(fmtDur(r.boostedSec))}</b></div>
    <div class="stat"><span>Troop Power / Load</span><b>+${fmtNum(r.power)} / ${fmtNum(r.load)}</b></div>
    <div class="stat"><span>VS Day 5 Train Points (base)</span><b>${fmtNum(r.vsTrainPoints)}</b></div>
  `;

  $('sol-vs-out').innerHTML = `<div class="kpi-card">
    <small>VS Day 5 Target (${fmtNum(vsTarget)} pts)</small>
    <strong>${fmtNum(vs.count)} × ${esc(tier.name)}</strong>
    <span>Needs ${fmtNum(vs.food)} Food, ${fmtNum(vs.metal)} Metal · ${esc(fmtDur(vs.boostedSec))} (+${speed}% spd)</span>
  </div>`;
}

function renderVip() {
  const fromLv = Number($('vip-from').value);
  let toLv = Number($('vip-to').value);
  if (toLv < fromLv) { toLv = fromLv; $('vip-to').value = String(toLv); }
  const d = vipDelta(DATA.vip, fromLv, toLv);
  $('vip-out').innerHTML = `
    <div class="stat"><span>VIP Points needed</span><b>${fmtNum(d.expNeeded)}</b></div>
    <div class="stat"><span>Login days at max streak (200/day)</span><b>${fmtNum(d.daysAtMax)} days</b></div>
    <div class="stat"><span>Target Daily Free Pack</span><div>${rewardChipsHtml(d.toRow.daily_rewards, ICONS, '../', 6)}</div></div>
  `;
  $('vip-perks').innerHTML = d.changes.map(p => {
    const valText = p.special ? (p.toVal ? 'Unlocked' : 'Locked') : `${p.fromVal} → ${p.toVal}`;
    return `<div class="stat"><span>${esc(p.name)}</span><b>${esc(valText)}</b></div>`;
  }).join('');
}

function renderDecoList() {
  const qFilter = Number($('deco-quality').value);
  const query = $('deco-search').value.trim().toLowerCase();
  const defs = DATA.decorations.benefit_defs;
  const list = DATA.decorations.items.filter(d => {
    if (qFilter && d.quality !== qFilter) return false;
    if (query && !d.name.toLowerCase().includes(query)) return false;
    return true;
  });
  $('deco-rows').innerHTML = list.map(d => {
    const maxRow = d.levels[d.levels.length - 1];
    const maxB = [...(maxRow.benefits || []), ...(maxRow.extra_benefits || [])].reduce((acc, b) => {
      acc[b.type] = (acc[b.type] || 0) + b.value;
      return acc;
    }, {});
    const bStr = Object.entries(maxB).map(([t, v]) => `${esc(defs[t]?.name || t)}: ${esc(fmtBenefit(defs, t, v))}`).join(' · ');
    const img = d.icon ? `<img class="inline-ico" src="../assets/troops/${esc(d.icon)}" width="28" height="28" alt="" loading="lazy">` : '';
    return `<tr${d.id === selectedDecoId ? ' aria-current="true"' : ''}>
      <th scope="row"><button type="button" class="pick-deco" data-id="${d.id}" style="display:inline-flex;align-items:center">${img}<span>${esc(d.name)}</span></button></th>
      <td>Q${d.quality}</td>
      <td>${decoLevelLabel(maxRow)}</td>
      <td>${bStr}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4">No decorations match.</td></tr>';
}

function populateDecoSteps() {
  const d = DATA.decorations.items.find(x => x.id === selectedDecoId) || DATA.decorations.items[0];
  if (!d) return;
  selectedDecoId = d.id;
  const opts = d.levels.map((r, i) => `<option value="${i}">${esc(decoLevelLabel(r))}</option>`).join('');
  $('deco-from').innerHTML = opts;
  $('deco-to').innerHTML = opts;
  $('deco-from').value = '0';
  $('deco-to').value = String(d.levels.length - 1);
}

function renderDecoCalc() {
  const d = DATA.decorations.items.find(x => x.id === selectedDecoId) || DATA.decorations.items[0];
  if (!d) return;
  const fromIdx = Number($('deco-from').value);
  let toIdx = Number($('deco-to').value);
  if (toIdx < fromIdx) { toIdx = fromIdx; $('deco-to').value = String(toIdx); }
  const res = decoUpgradeCost(d, fromIdx, toIdx);
  const defs = DATA.decorations.benefit_defs;
  if (d.icon) {
    $('deco-portrait').src = `../assets/troops/${d.icon}`;
    $('deco-portrait').alt = d.name;
  }
  $('deco-title').textContent = `${d.name} (Quality ${d.quality})`;
  $('deco-out').innerHTML = `
    <div class="stat"><span>Decoration parts / copies needed</span><b>${fmtNum(res.totalCost)}</b></div>
    ${Object.entries(res.toB).map(([t, v]) => `<div class="stat"><span>${esc(defs[t]?.name || t)}</span><b>${esc(fmtBenefit(defs, t, res.fromB[t] || 0))} → ${esc(fmtBenefit(defs, t, v))}</b></div>`).join('')}
  `;
}

async function init() {
  try {
    const [res, icons] = await Promise.all([
      fetch('../data/base_systems.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    ICONS = icons;

    const prof = getProfile();
    const saved = loadPageState('troops', {});

    // Soldiers table + selects
    $('sol-tier').innerHTML = DATA.soldiers.tiers.map(t => `<option value="${t.level}"${t.level === (Number(saved.solTier) || prof.troopTier || 10) ? ' selected' : ''}>${esc(t.name)} (Camp Lv.${t.unlock_camp_level})</option>`).join('');
    if (saved.solMode) $('sol-mode').value = saved.solMode;
    if (saved.solCount !== undefined) $('sol-count').value = saved.solCount;
    $('sol-speed').value = saved.solSpeed ?? String(prof.trainSpeed || 0);
    if (saved.solVsTarget !== undefined) $('sol-vs-target').value = saved.solVsTarget;
    if (saved.solVsBuff !== undefined) $('sol-vs-buff').value = saved.solVsBuff;
    $('soldier-rows').innerHTML = DATA.soldiers.tiers.map(t => {
      const img = t.icon ? `<img class="inline-ico" src="../assets/troops/${esc(t.icon)}" width="28" height="28" alt="" loading="lazy">` : '';
      return `<tr>
        <th scope="row">${img}${esc(t.name)}</th>
        <td>Lv.${t.unlock_camp_level}${t.tech_gate ? ` + ${esc(t.tech_gate.name)}` : ''}</td>
        <td>${fmtNum(t.power)}</td>
        <td>${fmtNum(t.load)}</td>
        <td>${fmtNum(t.recruit.food)}</td>
        <td>${fmtNum(t.recruit.metal)}</td>
        <td>${t.train_time_sec}s / ${t.heal_time_sec}s</td>
        <td>${t.stats.atk} / ${t.stats.def} / ${t.stats.hp}</td>
        <td>${t.vs_train_points}</td>
      </tr>`;
    }).join('');
    const tNames = DATA.soldiers.type_names;
    $('restraint-rows').innerHTML = DATA.soldiers.restraints.map(r => `<tr>
      <th scope="row">${esc(tNames[r.src_type] || r.src_type)}</th>
      <td>${esc(tNames[r.target_type] || r.target_type)}</td>
      <td>${r.factor}×</td>
    </tr>`).join('');

    // VIP selects + matrix
    $('vip-from').innerHTML = DATA.vip.levels.map(v => `<option value="${v.level}"${v.level === (Number(saved.vipFrom ?? prof.vip) || 0) ? ' selected' : ''}>VIP ${v.level} (${fmtNum(v.exp)} pts)</option>`).join('');
    $('vip-to').innerHTML = DATA.vip.levels.map(v => `<option value="${v.level}"${v.level === (Number(saved.vipTo) || 12) ? ' selected' : ''}>VIP ${v.level} (${fmtNum(v.exp)} pts)</option>`).join('');
    $('vip-matrix').innerHTML = DATA.vip.levels.map(v => `<tr>
      <th scope="row">VIP ${v.level}</th>
      <td>${fmtNum(v.exp)}</td>
      <td>+${fmtNum(v.delta_exp)}</td>
      <td>${rewardChipsHtml(v.daily_rewards, ICONS, '../', 4)}</td>
    </tr>`).join('');

    // Decorations
    selectedDecoId = DATA.decorations.items[0]?.id || null;
    populateDecoSteps();

    const saveTroops = () => savePageState('troops', {
      solTier: $('sol-tier').value,
      solMode: $('sol-mode').value,
      solCount: $('sol-count').value,
      solSpeed: $('sol-speed').value,
      solVsTarget: $('sol-vs-target').value,
      solVsBuff: $('sol-vs-buff').value,
      vipFrom: $('vip-from').value,
      vipTo: $('vip-to').value,
    });
    for (const id of ['sol-tier', 'sol-mode', 'sol-count', 'sol-speed', 'sol-vs-target', 'sol-vs-buff']) $(id).addEventListener('input', () => { renderSoldiers(); saveTroops(); });
    for (const id of ['vip-from', 'vip-to']) $(id).addEventListener('change', () => { renderVip(); saveTroops(); });
    onProfileChange(p => {
      $('sol-tier').value = String(p.troopTier || 10);
      $('sol-speed').value = String(p.trainSpeed || 0);
      $('vip-from').value = String(p.vip || 0);
      renderSoldiers();
      renderVip();
    });
    for (const id of ['deco-quality', 'deco-search']) $(id).addEventListener('input', renderDecoList);
    $('deco-rows').addEventListener('click', e => {
      const btn = e.target.closest('.pick-deco');
      if (!btn) return;
      selectedDecoId = Number(btn.dataset.id);
      renderDecoList();
      populateDecoSteps();
      renderDecoCalc();
    });
    for (const id of ['deco-from', 'deco-to']) $(id).addEventListener('change', renderDecoCalc);

    renderSoldiers();
    renderVip();
    renderDecoList();
    renderDecoCalc();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load troops/VIP/decorations data: ${err.message}`;
  }
}

init();
