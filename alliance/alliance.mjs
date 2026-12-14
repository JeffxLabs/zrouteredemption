import { loadItemIcons, rewardChipsHtml, progressBarHtml, esc, fmtNum, fmtCompact, fmtDur } from '../assets/tool-kit.mjs';
import { getProfile, onProfileChange, loadPageState, savePageState } from '../assets/profile-store.mjs';
import { calcVsDay, selectVsWeeklyRewards, getGiftDropPool, calcAmbushChests } from './model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let DEEP = null;
let ICONS = {};
let activeDay = 1;
let activeTreeId = 1;
let activeTechId = null;
const vsCounts = {};

function saveAllianceState() {
  savePageState('alliance', {
    activeDay,
    activeTreeId,
    activeTechId,
    vsGlobalBuff: $('vs-global-buff').value,
    vsSeason: $('vs-season').checked,
    giftChestId: $('gift-chest-select').value,
    giftLv: $('gift-lv-input').value,
    ambushLv: $('ambush-lv').value,
    ambushDmg: $('ambush-dmg').value,
  });
}

function fmtBenefit(defs, b) {
  const def = defs[String(b.type)];
  if (def?.param_type === 1) return `${def.name} +${Math.round(b.value * 10000) / 100}%`;
  return `${def?.name || b.type} +${Number(b.value).toLocaleString('en-US')}`;
}

function renderVsMatchIntel() {
  const r = DEEP?.matchmaking_and_rules?.vs_duel;
  if (!r || !$('vs-match-kpis')) return;
  $('vs-match-kpis').innerHTML = `
    <div class="kpi-card"><small>VS Matchmaking Key</small><strong>Troop Power ×${r.troop_power_weight}</strong><span>Active / Spend / Total Power weights = ${r.active_weight}</span></div>
    <div class="kpi-card"><small>Matching Window</small><strong>±${r.troop_power_range_pct}%</strong><span>No rematch within ${r.ban_cycles} cycles</span></div>
    <div class="kpi-card"><small>Rec. Tech Bonus</small><strong>+${r.recommended_tech_bonus_pct}%</strong><span>Extra donation gain on Starred Tech</span></div>
  `;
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

function renderGiftOdds() {
  const ag = DEEP?.alliance_gifts;
  if (!ag || !$('gift-chest-select')) return;
  const chestId = $('gift-chest-select').value;
  const lv = Math.max(1, Math.min(40, Math.round(Number($('gift-lv-input').value) || 1)));
  $('gift-lv-input').value = String(lv);
  const chest = ag.chests.find(c => String(c.id) === String(chestId)) || ag.chests[0];
  const lvInfo = ag.levels.find(x => x.level === lv) || ag.levels[0];
  const pool = getGiftDropPool(ag.drop_rates, chest?.id, lv);

  $('gift-odds-meta').innerHTML = `
    <div class="kpi-card"><small>Selected Chest</small><strong>${esc(chest?.name || 'Chest')}</strong><span>+${fmtNum(chest?.exp || 0)} Gift EXP · Q${chest?.quality || 1}</span></div>
    <div class="kpi-card"><small>Gift Level ${lv}</small><strong>${fmtCompact(lvInfo?.exp || 0)} EXP</strong><span>${pool.length} possible drop rows</span></div>
  `;
  $('gift-odds-rows').innerHTML = pool.map(e => `<tr>
    <th scope="row"><strong>${e.pct.toFixed(2)}%</strong> <small>(w=${e.rate})</small></th>
    <td>${rewardChipsHtml(e.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('') || '<tr><td colspan="2">No drop rows for this chest.</td></tr>';
}

function renderAmbushCalc() {
  const ab = DEEP?.alliance_ambush;
  if (!ab || !$('ambush-lv')) return;
  const lvNum = Number($('ambush-lv').value || 1);
  const row = ab.levels.find(x => x.lv === lvNum) || ab.levels[0];
  const dmg = Math.max(0, Number($('ambush-dmg').value) || 0);
  const res = calcAmbushChests(row, dmg);
  const maxBp = res.breakpoints.length ? res.breakpoints[res.breakpoints.length - 1].damage : 1;

  $('ambush-out').innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><small>Chests Earned</small><strong>${res.chestsEarned} / ${res.maxChests}</strong><span>${res.neededForNext ? `${fmtCompact(res.neededForNext)} dmg to Chest #${res.nextChest}` : 'Max 10 chests earned'}</span></div>
      <div class="kpi-card"><small>Score Multiplier</small><strong>${row.score_multiplier}×</strong><span>Score est: ${fmtCompact(res.scoreEstimate)}</span></div>
      <div class="kpi-card"><small>Unlock Requirement</small><strong>Day ${row.server_open_day}+</strong><span>${row.season ? `Season ${row.season}+` : 'Pre-Season+'}</span></div>
    </div>
    ${progressBarHtml(dmg, maxBp, `Progress to ${res.maxChests} chests on Ambush Lv.${row.lv}`)}
  `;
  $('ambush-bps').innerHTML = res.breakpoints.map(bp => {
    const hit = dmg >= bp.damage;
    return `<tr class="${hit ? 'unlocked' : ''}">
      <th scope="row">Chest ${bp.chests}</th>
      <td>${fmtNum(bp.damage)} (${fmtCompact(bp.damage)})</td>
      <td>${hit ? 'Unlocked' : `Need +${fmtCompact(bp.damage - dmg)}`}</td>
    </tr>`;
  }).join('');
}

async function init() {
  try {
    const [res, resDeep, icons] = await Promise.all([
      fetch('../data/alliance_systems.json'),
      fetch('../data/deep_systems.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    DEEP = resDeep.ok ? await resDeep.json() : null;
    ICONS = icons;

    const prof = getProfile();
    const saved = loadPageState('alliance', {});
    if (saved.activeDay) activeDay = Number(saved.activeDay) || 1;
    if (saved.activeTreeId) activeTreeId = Number(saved.activeTreeId) || 1;
    if (saved.activeTechId) activeTechId = Number(saved.activeTechId) || null;
    if (saved.vsGlobalBuff !== undefined) $('vs-global-buff').value = saved.vsGlobalBuff;
    if (saved.vsSeason !== undefined) $('vs-season').checked = Boolean(saved.vsSeason);

    renderVsMatchIntel();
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

    if (DEEP?.alliance_gifts) {
      $('gift-chest-select').innerHTML = DEEP.alliance_gifts.chests.map(c =>
        `<option value="${c.id}">#${c.id} · ${esc(c.name)} (Q${c.quality}, +${c.exp} EXP)</option>`
      ).join('');
      $('gift-lv-input').value = saved.giftLv ?? String(prof.giftLevel || 15);
      if (saved.giftChestId) $('gift-chest-select').value = saved.giftChestId;
      renderGiftOdds();
    }

    if (DEEP?.alliance_ambush) {
      const ab = DEEP.alliance_ambush;
      const c = ab.constants;
      $('ambush-rules').innerHTML = `
        <div class="kpi-card"><small>Open Gate</small><strong>${c.open_member_count} members</strong><span>Join ≥${c.join_less_hour}h ago</span></div>
        <div class="kpi-card"><small>Window</small><strong>${fmtDur(c.challenge_duration_sec)}</strong><span>Auto-join ≤${c.auto_join_distance} tiles (${c.auto_join_daily_times}/d)</span></div>
        <div class="kpi-card"><small>Double Dmg Count</small><strong>${c.double_damage_num} hits</strong><span>Bonus window cap</span></div>
      `;
      const seasonNum = prof.season === 'S0' ? 0 : (prof.season === 'S2' ? 2 : 1);
      $('ambush-lv').innerHTML = ab.levels.map(l => {
        const avail = prof.serverDay >= l.server_open_day && seasonNum >= l.season;
        return `<option value="${l.lv}">Lv.${l.lv} (${l.score_multiplier}× · Day ${l.server_open_day}+${avail ? ' · Unlocked' : ''})</option>`;
      }).join('');
      if (saved.ambushLv) $('ambush-lv').value = saved.ambushLv;
      if (saved.ambushDmg !== undefined) $('ambush-dmg').value = saved.ambushDmg;
      renderAmbushCalc();
    }

    $('vs-day-tabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-day]');
      if (!btn) return;
      activeDay = Number(btn.dataset.day);
      renderVsDayTabs();
      renderVsBuffInputs();
      renderVsDay();
      saveAllianceState();
    });
    $('vs-season').addEventListener('change', () => { renderVsDay(); saveAllianceState(); });
    $('vs-global-buff').addEventListener('input', () => { renderVsDay(); saveAllianceState(); });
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
      saveAllianceState();
    });
    $('ut-list').addEventListener('click', e => {
      const btn = e.target.closest('[data-tech]');
      if (!btn) return;
      activeTechId = Number(btn.dataset.tech);
      renderTechTree();
      saveAllianceState();
    });

    $('gift-chest-select')?.addEventListener('change', () => { renderGiftOdds(); saveAllianceState(); });
    $('gift-lv-input')?.addEventListener('input', () => { renderGiftOdds(); saveAllianceState(); });
    $('ambush-lv')?.addEventListener('change', () => { renderAmbushCalc(); saveAllianceState(); });
    $('ambush-dmg')?.addEventListener('input', () => { renderAmbushCalc(); saveAllianceState(); });
    document.querySelectorAll('[data-admg]').forEach(btn => btn.addEventListener('click', () => {
      $('ambush-dmg').value = btn.dataset.admg;
      renderAmbushCalc();
      saveAllianceState();
    }));

    onProfileChange(p => {
      if ($('gift-lv-input')) {
        $('gift-lv-input').value = String(p.giftLevel || 15);
        renderGiftOdds();
      }
      renderAmbushCalc();
    });

    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load alliance data: ${err.message}`;
  }
}

init();
