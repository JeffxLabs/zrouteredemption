import { loadItemIcons, rewardChipsHtml, progressBarHtml } from '../assets/tool-kit.mjs';
import { calcVsDay, selectVsWeeklyRewards } from './model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;
let ICONS = {};
let activeDay = 1;
let activeTreeId = 1;
let activeTechId = null;
const vsCounts = {};

function fmtDur(sec) {
  return window.ZR?.duration ? window.ZR.duration(sec) : `${Math.round(sec)}s`;
}

function fmtBenefit(defs, b) {
  const def = defs[String(b.type)];
  if (def?.param_type === 1) return `${def.name} +${Math.round(b.value * 10000) / 100}%`;
  return `${def?.name || b.type} +${Number(b.value).toLocaleString('en-US')}`;
}

function renderVsDayTabs() {
  $('vs-day-tabs').innerHTML = DATA.vs_duel.days.map(d =>
    `<button type="button" class="day-btn" data-day="${d.day}" aria-pressed="${d.day === activeDay}">Day ${d.day} · ${esc(d.title)} (${d.stage_points} pt${d.stage_points > 1 ? 's' : ''})</button>`
  ).join('');
}

function renderVsBuffInputs() {
  const dayData = DATA.vs_duel.days.find(d => d.day === activeDay);
  const specificIds = new Set();
  for (const s of dayData.sources) {
    for (const b of s.benefit_ids || []) if (b !== 6004) specificIds.add(b);
  }
  $('vs-specific-buffs').innerHTML = [...specificIds].map(bid => {
    const def = DATA.vs_duel.benefit_defs[String(bid)];
    return `<label>${esc(def?.name || `Buff ${bid}`)} (%)<input type="number" class="vs-spec-buff" data-bid="${bid}" min="0" max="500" step="1" value="0"></label>`;
  }).join('') || '<p class="subtle">No extra action-specific tech bonus on this day beyond Points Buff.</p>';
}

function currentBuffs() {
  const byBenefitId = {};
  document.querySelectorAll('.vs-spec-buff').forEach(inp => {
    byBenefitId[inp.dataset.bid] = Number(inp.value) || 0;
  });
  return {
    globalPct: Number($('vs-global-buff').value) || 0,
    byBenefitId,
  };
}

function renderVsDay() {
  const dayData = DATA.vs_duel.days.find(d => d.day === activeDay);
  const includeSeason = $('vs-season').checked;
  const res = calcVsDay(dayData, vsCounts, currentBuffs(), includeSeason);

  $('vs-score-line').innerHTML = `<strong>Day ${res.day} (${esc(res.title)}): ${res.totalPoints.toLocaleString('en-US')} pts</strong> · ${res.unlockedCount} / ${res.chests.length} chests unlocked${res.nextChest ? ` · Next chest at ${res.nextChest.goal.toLocaleString('en-US')}` : ' · All 9 chests unlocked!'}`;
  const maxGoal = res.chests.length ? res.chests[res.chests.length - 1].goal : 1;
  $('vs-progress').innerHTML = progressBarHtml(res.totalPoints, maxGoal, res.nextChest ? `Progress to Chest ${res.nextChest.stage}` : 'All 9 daily chests unlocked');

  $('vs-chests').innerHTML = res.chests.map(c => `<tr${c.unlocked ? ' class="unlocked"' : ''}>
    <th scope="row">Chest ${c.stage}</th>
    <td>${c.goal.toLocaleString('en-US')}</td>
    <td>${c.tech_gate_name ? esc(c.tech_gate_name) : '—'}</td>
    <td>${rewardChipsHtml(c.rewards, ICONS, '../', 8)}</td>
    <td>${c.unlocked ? 'Unlocked' : '—'}</td>
  </tr>`).join('');

  $('vs-sources').innerHTML = res.rows.map(r => `<tr>
    <th scope="row">${esc(r.text)}${r.season_only ? ' <small>(Season)</small>' : ''}</th>
    <td>${r.points.toLocaleString('en-US')}</td>
    <td>${r.perUnit.toLocaleString('en-US')}</td>
    <td><input type="number" class="vs-qty" data-sid="${r.id}" min="0" max="100000000" step="1" value="${vsCounts[r.id] || 0}" aria-label="Quantity for ${esc(r.text)}"></td>
    <td>${r.earned.toLocaleString('en-US')}</td>
  </tr>`).join('');

  $('vs-weekly').innerHTML = selectVsWeeklyRewards(DATA.vs_duel.weekly_rewards, includeSeason).map(w => `<tr>
    <th scope="row">${esc(w.title)}</th>
    <td>${w.score.toLocaleString('en-US')}</td>
    <td>${esc(w.tips)}</td>
    <td>${rewardChipsHtml(w.rewards, ICONS, '../', 8)}</td>
  </tr>`).join('');
}

function renderTechTree() {
  const tree = DATA.alliance_tech.trees.find(t => t.id === activeTreeId) || DATA.alliance_tech.trees[0];
  $('ut-tabs').innerHTML = DATA.alliance_tech.trees.map(t =>
    `<button type="button" data-tree="${t.id}" aria-pressed="${t.id === tree.id}">${esc(t.name)} (${t.techs.length})</button>`
  ).join('');

  if (!tree.techs.length) {
    $('ut-list').innerHTML = '<p class="subtle">This category is present in <code>UnionTechType</code> but has 0 technologies configured in build 362.</p>';
    $('ut-detail').innerHTML = '';
    return;
  }
  if (!tree.techs.some(x => x.id === activeTechId)) activeTechId = tree.techs[0].id;
  $('ut-list').innerHTML = tree.techs.map(tech => `<button type="button" class="tech-btn" data-tech="${tech.id}" aria-pressed="${tech.id === activeTechId}">
    <strong>${esc(tech.name)}</strong><small>Max Lv.${tech.max_level} · Row ${tech.row}</small>
  </button>`).join('');

  const tech = tree.techs.find(x => x.id === activeTechId) || tree.techs[0];
  const defs = DATA.alliance_tech.benefit_defs;
  $('ut-detail').innerHTML = `<h3>${esc(tech.name)}</h3><p class="subtle">${esc(tech.desc)}</p>
    <div style="overflow-x:auto"><table><thead><tr><th>Lv</th><th>EXP</th><th>Time</th><th>Donation</th><th>Benefits</th></tr></thead><tbody>
    ${tech.levels.map(lv => `<tr>
      <th scope="row">${lv.level}</th>
      <td>${lv.exp.toLocaleString('en-US')}</td>
      <td>${esc(fmtDur(lv.upgrade_time_sec))}</td>
      <td>${lv.cost.toLocaleString('en-US')}</td>
      <td>${lv.benefits.map(b => esc(fmtBenefit(defs, b))).join(', ') || '—'}</td>
    </tr>`).join('')}
    </tbody></table></div>`;
}

async function init() {
  try {
    const [res, icons] = await Promise.all([
      fetch('../data/alliance_systems.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    ICONS = icons;

    renderVsDayTabs();
    renderVsBuffInputs();
    renderVsDay();

    renderTechTree();

    $('gift-levels').innerHTML = DATA.alliance_gifts.levels.map(g => `<tr>
      <th scope="row">Lv.${g.level}</th>
      <td>${g.exp.toLocaleString('en-US')}</td>
      <td>${g.title ? `<strong>${esc(g.title)}</strong>` : '—'}</td>
      <td>${esc(g.desc || '—')}</td>
    </tr>`).join('');

    $('gift-types').innerHTML = DATA.alliance_gifts.gift_types.map(g => `<tr>
      <th scope="row">${esc(g.name)}</th>
      <td>Q${g.quality}</td>
      <td>${g.exp.toLocaleString('en-US')}</td>
      <td>${esc(g.desc)}</td>
    </tr>`).join('');

    $('vs-day-tabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-day]');
      if (!btn) return;
      activeDay = Number(btn.dataset.day);
      renderVsDayTabs();
      renderVsBuffInputs();
      renderVsDay();
    });
    $('vs-season').addEventListener('change', renderVsDay);
    $('vs-global-buff').addEventListener('input', renderVsDay);
    $('vs-specific-buffs').addEventListener('input', renderVsDay);
    $('vs-sources').addEventListener('input', e => {
      const inp = e.target.closest('.vs-qty');
      if (!inp) return;
      vsCounts[Number(inp.dataset.sid)] = Math.max(0, Number(inp.value) || 0);
      renderVsDay();
    });
    $('vs-reset').addEventListener('click', () => {
      for (const k of Object.keys(vsCounts)) delete vsCounts[k];
      renderVsDay();
    });

    $('ut-tabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-tree]');
      if (!btn) return;
      activeTreeId = Number(btn.dataset.tree);
      renderTechTree();
    });
    $('ut-list').addEventListener('click', e => {
      const btn = e.target.closest('[data-tech]');
      if (!btn) return;
      activeTechId = Number(btn.dataset.tech);
      renderTechTree();
    });

    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load alliance data: ${err.message}`;
  }
}

init();
