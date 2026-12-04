import { batchSoldierCost, vipDelta, decoLevelLabel, decoUpgradeCost } from './model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;
let selectedDecoId = null;

function fmtDur(sec) {
  return window.ZR?.duration ? window.ZR.duration(sec) : `${Math.round(sec)}s`;
}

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
  const tier = DATA.soldiers.tiers.find(t => t.level === tierLv) || DATA.soldiers.tiers[0];
  const r = batchSoldierCost(tier, count, speed, mode);

  $('sol-out').innerHTML = `
    <div class="stat"><span>Food / Metal</span><b>${r.food.toLocaleString('en-US')} / ${r.metal.toLocaleString('en-US')}</b></div>
    <div class="stat"><span>Base time</span><b>${esc(fmtDur(r.baseSec))}</b></div>
    <div class="stat"><span>Boosted time (+${speed}%)</span><b>${esc(fmtDur(r.boostedSec))}</b></div>
    <div class="stat"><span>Troop Power / Load</span><b>+${r.power.toLocaleString('en-US')} / ${r.load.toLocaleString('en-US')}</b></div>
    <div class="stat"><span>VS Day 5 Train Points (base)</span><b>${r.vsTrainPoints.toLocaleString('en-US')}</b></div>
  `;
}

function renderVip() {
  const fromLv = Number($('vip-from').value);
  let toLv = Number($('vip-to').value);
  if (toLv < fromLv) { toLv = fromLv; $('vip-to').value = String(toLv); }
  const d = vipDelta(DATA.vip, fromLv, toLv);
  $('vip-out').innerHTML = `
    <div class="stat"><span>VIP Points needed</span><b>${d.expNeeded.toLocaleString('en-US')}</b></div>
    <div class="stat"><span>Login days at max streak (200/day)</span><b>${d.daysAtMax.toLocaleString('en-US')} days</b></div>
    <div class="stat"><span>Target Daily Free Pack</span><b>${d.toRow.daily_rewards.map(x => `${esc(x.name)} ×${x.count}`).join(', ')}</b></div>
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
    return `<tr${d.id === selectedDecoId ? ' aria-current="true"' : ''}>
      <th scope="row"><button type="button" class="pick-deco" data-id="${d.id}">${esc(d.name)}</button></th>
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
  $('deco-title').textContent = `${d.name} (Quality ${d.quality})`;
  $('deco-out').innerHTML = `
    <div class="stat"><span>Decoration parts / copies needed</span><b>${res.totalCost.toLocaleString('en-US')}</b></div>
    ${Object.entries(res.toB).map(([t, v]) => `<div class="stat"><span>${esc(defs[t]?.name || t)}</span><b>${esc(fmtBenefit(defs, t, res.fromB[t] || 0))} → ${esc(fmtBenefit(defs, t, v))}</b></div>`).join('')}
  `;
}

async function init() {
  try {
    const res = await fetch('../data/base_systems.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();

    // Soldiers table + selects
    $('sol-tier').innerHTML = DATA.soldiers.tiers.map(t => `<option value="${t.level}"${t.level === 10 ? ' selected' : ''}>${esc(t.name)} (Camp Lv.${t.unlock_camp_level})</option>`).join('');
    $('soldier-rows').innerHTML = DATA.soldiers.tiers.map(t => `<tr>
      <th scope="row">${esc(t.name)}</th>
      <td>Lv.${t.unlock_camp_level}${t.tech_gate ? ` + ${esc(t.tech_gate.name)}` : ''}</td>
      <td>${t.power.toLocaleString('en-US')}</td>
      <td>${t.load.toLocaleString('en-US')}</td>
      <td>${t.recruit.food.toLocaleString('en-US')}</td>
      <td>${t.recruit.metal.toLocaleString('en-US')}</td>
      <td>${t.train_time_sec}s / ${t.heal_time_sec}s</td>
      <td>${t.stats.atk} / ${t.stats.def} / ${t.stats.hp}</td>
      <td>${t.vs_train_points}</td>
    </tr>`).join('');
    const tNames = DATA.soldiers.type_names;
    $('restraint-rows').innerHTML = DATA.soldiers.restraints.map(r => `<tr>
      <th scope="row">${esc(tNames[r.src_type] || r.src_type)}</th>
      <td>${esc(tNames[r.target_type] || r.target_type)}</td>
      <td>${r.factor}×</td>
    </tr>`).join('');

    // VIP selects + matrix
    $('vip-from').innerHTML = DATA.vip.levels.map(v => `<option value="${v.level}">VIP ${v.level} (${v.exp.toLocaleString('en-US')} pts)</option>`).join('');
    $('vip-to').innerHTML = DATA.vip.levels.map(v => `<option value="${v.level}"${v.level === 12 ? ' selected' : ''}>VIP ${v.level} (${v.exp.toLocaleString('en-US')} pts)</option>`).join('');
    $('vip-matrix').innerHTML = DATA.vip.levels.map(v => `<tr>
      <th scope="row">VIP ${v.level}</th>
      <td>${v.exp.toLocaleString('en-US')}</td>
      <td>+${v.delta_exp.toLocaleString('en-US')}</td>
      <td>${v.daily_rewards.map(x => `${esc(x.name)} ×${x.count}`).join(', ')}</td>
    </tr>`).join('');

    // Decorations
    selectedDecoId = DATA.decorations.items[0]?.id || null;
    populateDecoSteps();

    for (const id of ['sol-tier', 'sol-mode', 'sol-count', 'sol-speed']) $(id).addEventListener('input', renderSoldiers);
    for (const id of ['vip-from', 'vip-to']) $(id).addEventListener('change', renderVip);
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
