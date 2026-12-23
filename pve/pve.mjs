import { esc, fmtNum, fmtCompact, loadItemIcons, rewardChipsHtml } from '../assets/tool-kit.mjs';
import { getProfile, onProfileChange, loadPageState, savePageState } from '../assets/profile-store.mjs';
import { filterMonsters, filterRallies, filterSiegeByStage, scorePveEfficiency, analyzeDoomsdayProgress, calcHangupYield } from './model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let DEEP = null;
let ICONS = {};

function savePveState() {
  savePageState('pve', {
    myPower: $('my-power').value,
    pveSort: $('pve-sort').value,
    monCat: $('mon-cat').value,
    ralCat: $('ral-cat').value,
    ralHq: $('ral-hq').value,
    ddMinStage: $('dd-min-stage')?.value,
    huStage: $('hu-stage')?.value,
    huHours: $('hu-hours')?.value,
    ffGroup: $('ff-group')?.value,
  });
}

function sortTargets(list, mode, myPower) {
  // Table order, but placeholder rows without any reward go last instead of filling the first page.
  const hasReward = t => Boolean(t.rewards?.length || t.join_rewards?.length || t.first_rewards?.length);
  const arr = [...list].sort((a, b) => hasReward(b) - hasReward(a));
  if (mode === 'level-asc') arr.sort((a, b) => a.level - b.level || a.rec_power - b.rec_power);
  else if (mode === 'level-desc') arr.sort((a, b) => b.level - a.level || b.rec_power - a.rec_power);
  else if (mode === 'exp-stam') arr.sort((a, b) => scorePveEfficiency(b, myPower).expPerStam - scorePveEfficiency(a, myPower).expPerStam);
  else if (mode === 'res-stam') arr.sort((a, b) => scorePveEfficiency(b, myPower).resPerStam - scorePveEfficiency(a, myPower).resPerStam);
  return arr;
}

function powerCellHtml(recPower, status) {
  const txt = fmtNum(recPower || 0);
  if (status === 'none') return txt;
  return `<span class="pwr-${status}">${txt}</span>`;
}

function renderMonsters() {
  const category = $('mon-cat').value;
  const minLevel = Number($('mon-min').value) || 0;
  const maxLevel = Number($('mon-max').value) || 999;
  const query = $('mon-q').value;
  const myPower = Number($('my-power').value) || 0;
  const sortMode = $('pve-sort').value;

  const matches = sortTargets(
    filterMonsters(DATA.monsters, { category, minLevel, maxLevel, query }),
    sortMode,
    myPower
  );
  $('mon-count').textContent = `${fmtNum(matches.length)} of ${fmtNum(DATA.monsters.length)} monsters`;
  $('mon-rows').innerHTML = matches.slice(0, 120).map(m => {
    const thumb = m.portrait ? `<img class="mob-thumb" src="../assets/pve/${esc(m.portrait)}" width="36" height="36" alt="" loading="lazy">` : '';
    const eff = scorePveEfficiency(m, myPower);
    const rwHtml = m.rewards?.length ? rewardChipsHtml(m.rewards, ICONS, '../', 6) : '';
    const frHtml = m.first_rewards?.length ? `<div><small>First kill:</small>${rewardChipsHtml(m.first_rewards, ICONS, '../', 4)}</div>` : '';
    return `<tr>
      <th scope="row"><span class="mob-cell">${thumb}<span>${esc(m.name)}</span></span></th>
      <td>${esc(m.category)}</td>
      <td>${m.level}</td>
      <td>${m.stamina}</td>
      <td>${powerCellHtml(m.rec_power, eff.powerStatus)}</td>
      <td>${eff.expPerStam ? fmtCompact(eff.expPerStam) : '—'}</td>
      <td>${rwHtml || frHtml ? `${rwHtml}${frHtml}` : '—'}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="7">No monsters match these filters.</td></tr>';
  $('mon-cap').hidden = matches.length <= 120;
}

/** One always-on pool with its odds, then the names of pools that need a running event. */
function joinDropsHtml(rally) {
  const pools = (rally.join_drops || []).map(id => DATA.join_drop_pools[id]).filter(Boolean);
  const always = pools.filter(p => !p.event_only).flatMap(p => [...p.entries].sort((a, b) => b.chance - a.chance));
  const event = [...new Set(pools.filter(p => p.event_only).flatMap(p => p.entries.map(e => e.name)))];
  return (always.length ? `<div><small>Joiner drop:</small>${rewardChipsHtml(always, ICONS, '../', 10)}</div>` : '')
    + (event.length ? `<div><small>During events: ${event.map(esc).join(', ')}</small></div>` : '');
}

function renderRallies() {
  const category = $('ral-cat').value;
  const maxHq = Number($('ral-hq').value) || 999;
  const minLevel = Number($('ral-min').value) || 0;
  const maxLevel = Number($('ral-max').value) || 999;
  const query = $('ral-q').value;
  const myPower = Number($('my-power').value) || 0;
  const sortMode = $('pve-sort').value;

  const matches = sortTargets(
    filterRallies(DATA.rallies, { pools: DATA.join_drop_pools, category, maxHq, minLevel, maxLevel, query }),
    sortMode,
    myPower
  );
  $('ral-count').textContent = `${fmtNum(matches.length)} of ${fmtNum(DATA.rallies.length)} rally targets`;
  $('ral-rows').innerHTML = matches.slice(0, 120).map(r => {
    const thumb = r.portrait ? `<img class="mob-thumb" src="../assets/pve/${esc(r.portrait)}" width="36" height="36" alt="" loading="lazy">` : '';
    const eff = scorePveEfficiency(r, myPower);
    const rwHtml = r.rewards?.length ? rewardChipsHtml(r.rewards, ICONS, '../', 6) : '';
    const jwHtml = r.join_rewards?.length ? `<div><small>Joiner:</small>${rewardChipsHtml(r.join_rewards, ICONS, '../', 4)}</div>` : '';
    const jdHtml = joinDropsHtml(r);
    return `<tr>
      <th scope="row"><span class="mob-cell">${thumb}<span>${esc(r.name)}</span></span></th>
      <td>${esc(r.category)}</td>
      <td>${r.level}</td>
      <td>${r.need_hq ? `HQ ${r.need_hq}` : '—'}</td>
      <td>${r.stamina}</td>
      <td>${powerCellHtml(r.rec_power, eff.powerStatus)}</td>
      <td>${rwHtml || jwHtml || jdHtml ? `${rwHtml}${jwHtml}${jdHtml}` : '—'}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="7">No rallies match these filters.</td></tr>';
  $('ral-cap').hidden = matches.length <= 120;
}

function renderAbyss() {
  const grp = $('abyss-grp').value;
  const rows = DATA.abyss_boss.filter(a => grp === 'all' || String(a.reward_group) === grp);
  $('abyss-rows').innerHTML = rows.map(a => `<tr>
    <th scope="row">${a.reward_group}</th>
    <td>Tier ${a.damage_tier}</td>
    <td>${rewardChipsHtml(a.rewards, ICONS, '../', 8)}</td>
  </tr>`).join('');
}

function renderSiege() {
  const stage = Number($('siege-stage').value) || 1;
  const { waves, rewards } = filterSiegeByStage(DATA.zombie_siege, stage);
  $('siege-wave-rows').innerHTML = waves.map(w => `<tr>
    <th scope="row">S${w.stage} · Wave ${w.wave}</th>
    <td>${w.born_time}s</td>
    <td>${w.run_time}s</td>
    <td>${w.wait_time}s</td>
  </tr>`).join('');
  $('siege-reward-rows').innerHTML = rewards.map(r => `<tr>
    <th scope="row">S${r.stage} · Type ${r.type}</th>
    <td>Wave ${r.guard_wave}</td>
    <td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('');
}

function renderQueen() {
  const grp = $('queen-grp').value;
  const rows = DATA.queen_revenge.filter(q => grp === 'all' || String(q.difficulty_group) === grp);
  $('queen-rows').innerHTML = rows.map(q => `<tr>
    <th scope="row">#${q.order}</th>
    <td><code>${q.city}</code></td>
    <td>Lv.${q.level}</td>
    <td>${q.difficulty_group} (ID ${q.difficulty_id})</td>
    <td>${q.atk_num} / ${q.def_num}</td>
    <td>Box ${q.box_id}</td>
  </tr>`).join('');
}

function renderDoomsday() {
  const pd = DEEP?.pve_deep;
  if (!pd || !$('dd-kpis')) return;
  const stages = pd.doomsday_stages || [];
  const myPower = Number($('my-power').value) || 0;
  const prog = analyzeDoomsdayProgress(stages, myPower);

  $('dd-kpis').innerHTML = `
    <div class="kpi-card"><small>Highest Clearable</small><strong>Stage ${prog.highestClear} / ${prog.totalStages}</strong><span>At ${fmtCompact(myPower)} power</span></div>
    <div class="kpi-card"><small>Quick-Clear (1.2×)</small><strong>Stage ${prog.highestQuick} / ${prog.totalStages}</strong><span>Fast sweep cutoff</span></div>
    <div class="kpi-card"><small>Next Bottleneck</small><strong>${prog.nextBottleneck ? `Stage ${prog.nextBottleneck.stage}` : 'All 360 cleared'}</strong><span>${prog.nextBottleneck ? `Needs ${fmtCompact(prog.nextBottleneck.rec)}` : 'Complete'}</span></div>
  `;

  // Lightweight SVG power curve (sampled every 6 stages + final)
  const maxPwr = stages.length ? stages[stages.length - 1][1] : 1;
  const pts = [];
  // Drawn at the box's own width, so the labels stay their real size on every screen.
  const W = Math.max(240, ($('dd-chart').clientWidth || 384) - 24), span = W - 32;
  for (let i = 0; i < stages.length; i += 6) {
    const [st, rec] = stages[i];
    const x = 16 + ((st - 1) / Math.max(1, stages.length - 1)) * span;
    const y = 134 - (rec / maxPwr) * 114;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  if (stages.length) {
    const [st, rec] = stages[stages.length - 1];
    pts.push(`${(16 + ((st - 1) / Math.max(1, stages.length - 1)) * span).toFixed(1)},${(134 - (rec / maxPwr) * 114).toFixed(1)}`);
  }
  const myY = Math.max(14, Math.min(134, 134 - (myPower / maxPwr) * 114));
  $('dd-chart').innerHTML = `
    <svg viewBox="0 0 ${W} 150" aria-label="Doomsday 360-stage recommended power curve">
      <line x1="16" y1="134" x2="${W - 16}" y2="134" stroke="#678da3" stroke-opacity=".35" />
      <polyline fill="none" stroke="#5ab4ff" stroke-width="2.5" points="${pts.join(' ')}" />
      <line x1="16" y1="${myY.toFixed(1)}" x2="${W - 16}" y2="${myY.toFixed(1)}" stroke="#45c176" stroke-width="1.6" stroke-dasharray="5 3" />
      <text x="20" y="${Math.max(12, myY - 4).toFixed(1)}" fill="#45c176" font-size="11" font-weight="700">Your Squad (${fmtCompact(myPower)})</text>
      <text x="${W - 18}" y="145" text-anchor="end" fill="#9fb3c8" font-size="11">Stage 360 (${fmtCompact(maxPwr)})</text>
    </svg>
  `;

  const minSt = Math.max(1, Math.min(360, Number($('dd-min-stage').value) || 1));
  const slice = stages.filter(r => r[0] >= minSt).slice(0, 60);
  $('dd-rows').innerHTML = slice.map(([st, rec, qm]) => {
    const quickPwr = Math.ceil(rec * qm);
    const status = myPower >= quickPwr ? '<span class="pwr-ok">Quick-Clear</span>'
      : myPower >= rec ? '<span class="pwr-near">Clearable</span>'
      : '<span class="pwr-hard">Under-Power</span>';
    return `<tr>
      <th scope="row">Stage ${st}</th>
      <td>${fmtNum(rec)}</td>
      <td>${fmtNum(quickPwr)}</td>
      <td>${status}</td>
    </tr>`;
  }).join('');
}

function renderHangupAndFrontline() {
  const pd = DEEP?.pve_deep;
  if (!pd || !$('hu-kpis')) return;
  const st = Math.max(1, Math.min(pd.hangup_stages.length, Math.round(Number($('hu-stage').value) || 1)));
  const hrs = Math.max(0.5, Math.min(8, Number($('hu-hours').value) || 8));
  $('hu-stage').value = String(st);
  const row = pd.hangup_stages[st - 1];
  const y = calcHangupYield(row, hrs, pd.hangup_constants?.max_hours || 8);
  const yDay = calcHangupYield(row, 8, 8);

  $('hu-kpis').innerHTML = `
    <div class="kpi-card"><small>Food + Metal (${hrs}h)</small><strong>${fmtCompact(y.food)} / ${fmtCompact(y.metal)}</strong><span>24h (3× 8h): ${fmtCompact(yDay.food * 3)}</span></div>
    <div class="kpi-card"><small>Oil (${hrs}h)</small><strong>${fmtCompact(y.oil)}</strong><span>Hourly: ${fmtCompact(row[3])}/h</span></div>
    <div class="kpi-card"><small>Hero EXP (${hrs}h)</small><strong>${fmtCompact(y.heroExp)}</strong><span>Hourly: ${fmtCompact(row[4])}/h · Max cap 8h</span></div>
  `;

  const exp = pd.expedition_summary || {};
  $('exp-summary').innerHTML = `Campaign <code>ExpeditionLevel</code>: <strong>${fmtNum(exp.total_stages || 3000)}</strong> stages (${(exp.by_camp || []).map(c => `${c.camp}: ${c.stages}`).join(' · ')}; max enemy power ${fmtCompact(exp.max_enemy_power || 0)}).`;
  const curHq = getProfile().hq || 25;
  $('fl-rows').innerHTML = (pd.frontline_chapters || []).map(ch => `<tr>
    <th scope="row">Ch.${ch.chapter}</th>
    <td><span class="${curHq >= ch.min_hq ? 'pwr-ok' : 'pwr-hard'}">HQ ${ch.min_hq}</span></td>
    <td>${ch.stages}</td>
    <td>${rewardChipsHtml(ch.rewards, ICONS, '../', 4)}</td>
  </tr>`).join('');
}

function renderFrostforge() {
  const pd = DEEP?.pve_deep;
  if (!pd || !$('ff-group')) return;
  const grpId = Number($('ff-group').value || 1);
  const grp = (pd.frostforge_groups || []).find(g => g.group === grpId) || pd.frostforge_groups[0];
  $('ff-rows').innerHTML = (grp?.milestones || []).map(m => `<tr>
    <th scope="row">Wave ${m.wave}</th>
    <td>${m.interval_sec}s</td>
    <td>${rewardChipsHtml(m.rewards, ICONS, '../', 5)}</td>
  </tr>`).join('');

  const rs = pd.radar_narrative_summary || {};
  $('radar-summary-kpi').innerHTML = `
    <div class="kpi-card"><small>Radar Narrative Nodes</small><strong>${fmtNum(rs.total_nodes || 2178)}</strong><span>${rs.story_groups || 0} story event chains</span></div>
  `;
  $('rad-story-rows').innerHTML = (rs.samples || []).map(s => `<tr>
    <th scope="row">Group #${s.group}</th>
    <td><strong>${esc(s.name)}</strong><div class="subtle">${esc(s.desc)}</div></td>
    <td>${s.nodes}</td>
  </tr>`).join('');
}

async function init() {
  try {
    const [res, resDeep, icons] = await Promise.all([
      fetch('../data/pve_systems.json'),
      fetch('../data/deep_systems.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    DEEP = resDeep.ok ? await resDeep.json() : null;
    ICONS = icons;

    const prof = getProfile();
    const saved = loadPageState('pve', {});

    const monCats = [...new Set(DATA.monsters.map(m => m.category))].sort();
    $('mon-cat').innerHTML = `<option value="all">All categories (${DATA.monsters.length})</option>`
      + monCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    const ralCats = [...new Set(DATA.rallies.map(r => r.category))].sort();
    $('ral-cat').innerHTML = `<option value="all">All categories (${DATA.rallies.length})</option>`
      + ralCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    $('dawn-rows').innerHTML = DATA.dawn_break.map(d => `<tr>
      <th scope="row">${d.id}</th>
      <td>${d.min_time}–${d.max_time} min</td>
      <td>${fmtNum(d.max_soldier)}</td>
      <td><strong>${d.one_time_soldier}</strong></td>
    </tr>`).join('');

    const abyssGrps = [...new Set(DATA.abyss_boss.map(a => a.reward_group))];
    $('abyss-grp').innerHTML = `<option value="all">All groups (${DATA.abyss_boss.length})</option>`
      + abyssGrps.map(g => `<option value="${g}">Group ${g}</option>`).join('');

    const siegeStages = [...new Set(DATA.zombie_siege.waves.map(w => w.stage))].sort((a, b) => a - b);
    $('siege-stage').innerHTML = siegeStages.map(s => `<option value="${s}">Stage ${s}</option>`).join('');

    const queenGrps = [...new Set(DATA.queen_revenge.map(q => q.difficulty_group))];
    $('queen-grp').innerHTML = `<option value="all">All groups (${DATA.queen_revenge.length})</option>`
      + queenGrps.map(g => `<option value="${g}">Group ${g}</option>`).join('');

    if (DEEP?.pve_deep?.frostforge_groups) {
      $('ff-group').innerHTML = DEEP.pve_deep.frostforge_groups.map(g =>
        `<option value="${g.group}">Tier Group ${g.group} (${g.wave_count} waves)</option>`
      ).join('');
    }

    $('my-power').value = saved.myPower ?? String(Math.round((prof.squadPowerM || 12) * 1e6));
    $('ral-hq').value = saved.ralHq ?? String(prof.hq || 25);
    if (saved.pveSort) $('pve-sort').value = saved.pveSort;
    if (saved.monCat) $('mon-cat').value = saved.monCat;
    if (saved.ralCat) $('ral-cat').value = saved.ralCat;
    if (saved.ddMinStage) $('dd-min-stage').value = saved.ddMinStage;
    if (saved.huStage) $('hu-stage').value = saved.huStage;
    if (saved.huHours) $('hu-hours').value = saved.huHours;
    if (saved.ffGroup) $('ff-group').value = saved.ffGroup;

    // Redraw the power curve when its box gets a width (it starts off screen) or changes size.
    let chartWidth = 0;
    new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width && Math.abs(width - chartWidth) > 8) { chartWidth = width; renderDoomsday(); }
    }).observe($('dd-chart'));
    for (const id of ['my-power', 'pve-sort']) {
      $(id).addEventListener('input', () => { renderMonsters(); renderRallies(); renderDoomsday(); savePveState(); });
      $(id).addEventListener('change', () => { renderMonsters(); renderRallies(); renderDoomsday(); savePveState(); });
    }
    for (const id of ['mon-cat', 'mon-min', 'mon-max', 'mon-q']) {
      $(id).addEventListener('input', () => { renderMonsters(); savePveState(); });
      $(id).addEventListener('change', () => { renderMonsters(); savePveState(); });
    }
    for (const id of ['ral-cat', 'ral-hq', 'ral-min', 'ral-max', 'ral-q']) {
      $(id).addEventListener('input', () => { renderRallies(); savePveState(); });
      $(id).addEventListener('change', () => { renderRallies(); savePveState(); });
    }

    $('abyss-grp').addEventListener('change', renderAbyss);
    $('siege-stage').addEventListener('change', renderSiege);
    $('queen-grp').addEventListener('change', renderQueen);
    $('dd-min-stage')?.addEventListener('input', () => { renderDoomsday(); savePveState(); });
    $('hu-stage')?.addEventListener('input', () => { renderHangupAndFrontline(); savePveState(); });
    $('hu-hours')?.addEventListener('input', () => { renderHangupAndFrontline(); savePveState(); });
    $('ff-group')?.addEventListener('change', () => { renderFrostforge(); savePveState(); });

    onProfileChange(p => {
      $('my-power').value = String(Math.round((p.squadPowerM || 12) * 1e6));
      $('ral-hq').value = String(p.hq || 25);
      renderMonsters();
      renderRallies();
      renderDoomsday();
      renderHangupAndFrontline();
    });

    renderMonsters();
    renderRallies();
    renderAbyss();
    renderSiege();
    renderQueen();
    renderDoomsday();
    renderHangupAndFrontline();
    renderFrostforge();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = 'This page could not load its data. Try again.';
  }
}

init();
