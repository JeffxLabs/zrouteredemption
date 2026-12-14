import { esc, fmtNum, fmtCompact, fmtDur, loadItemIcons, rewardChipsHtml, progressBarHtml, rarityBadgeHtml } from '../assets/tool-kit.mjs';
import { calcMadVeinScore, madVeinChestStatus, calcPandoraProjection, calcChampionOdds, filterSecretTasks } from './model.mjs';

const $ = id => document.getElementById(id);
let DATA = null;
let ICONS = {};
let mvBoard = 'alliance';
let selectedPandoraForts = new Set([1, 2]);

function renderMadVein() {
  const mv = DATA.mad_vein;
  const srcImgs = {
    1: '../assets/svs/volcano-map.webp',
    2: '../assets/svs/volcano-ore-fragment.webp',
    3: '../assets/svs/volcano-ore-raw.webp',
    4: '../assets/svs/volcano-ore-crystal.webp',
  };
  $('mv-sources').innerHTML = mv.sources.map(s => `
    <article class="art-card ${s.id === 4 ? 'q5' : s.id === 3 ? 'q4' : 'q3'}">
      <img src="${srcImgs[s.id] || '../assets/svs/volcano-map.webp'}" alt="${esc(s.title)}" loading="lazy">
      <h4>${esc(s.title)}</h4>
      <p><strong>${s.gather_per_sec}/s</strong> gather${s.finish_bonus ? ` + <strong>${fmtNum(s.finish_bonus)}</strong> finish` : ''}</p>
      ${s.base_per_sec ? `<p>Base tick: <strong>${s.base_per_sec}/s</strong> (cap ${fmtCompact(s.base_capacity)})</p>` : ''}
    </article>
  `).join('');
  $('mv-stages').innerHTML = mv.stages.map(s => `<span class="q-badge q3">${s.id}. ${esc(s.name)} (${fmtDur(s.duration_sec)})</span>`).join('');
  $('mv-notes').innerHTML = [...mv.key_notes, `Configured Volcano server groups: ${mv.server_groups.map(n => `S${n}`).join(', ')}`].map(n => `• ${esc(n)}`).join('<br>');

  const cfgs = Object.keys(mv.activity_chests).sort();
  $('mv-cfg').innerHTML = cfgs.map((c, idx) => `<option value="${esc(c)}">Server Tier ${idx + 1} (${esc(c)})</option>`).join('');

  $('mv-waves').innerHTML = mv.waves.map(w => {
    const mins = (w.battle_sec / 60).toFixed(1).replace(/\.0$/, '');
    return `<div class="wave-pill${w.is_major_eruption ? ' major' : ''}">${mins}m${w.is_major_eruption ? '<br><small>Eruption</small>' : ''}</div>`;
  }).join('');
  $('mv-zones').textContent = 'Jutium distance density bands (tiles from volcano): ' + mv.zones.map(z => `${z.distance_min}-${z.distance_max}`).join(' · ');

  updateMadVeinCalc();
}

function updateMadVeinCalc() {
  const cfg = $('mv-cfg').value || Object.keys(DATA.mad_vein.activity_chests)[0];
  const score = calcMadVeinScore({
    darkZoneMin: Number($('mv-dz-min').value),
    fragments: Number($('mv-frag-cnt').value),
    fragmentGatherMin: Number($('mv-frag-min').value),
    rawOres: Number($('mv-raw-cnt').value),
    rawGatherMin: Number($('mv-raw-gmin').value),
    rawBaseMin: Number($('mv-raw-bmin').value),
    crystals: Number($('mv-cry-cnt').value),
    crystalGatherMin: Number($('mv-cry-gmin').value),
    crystalBaseMin: Number($('mv-cry-bmin').value),
  });
  const chests = DATA.mad_vein.activity_chests[cfg] || [];
  const status = madVeinChestStatus(chests, score.total);

  $('mv-kpis').innerHTML = `
    <div class="kpi-card"><small>Projected Jutium</small><strong>${fmtNum(score.total)}</strong><span>DZ ${fmtCompact(score.darkZonePts)} · Frag ${fmtCompact(score.fragmentPts)}</span></div>
    <div class="kpi-card"><small>Raw + Crystal</small><strong>${fmtCompact(score.rawGatherPts + score.rawBasePts + score.crystalGatherPts + score.crystalBasePts)}</strong><span>Base ${fmtCompact(score.rawBasePts + score.crystalBasePts)}</span></div>
    <div class="kpi-card"><small>Chests Unlocked</small><strong>${status.unlockedCount} / ${status.totalChests}</strong><span>${status.nextChest ? `${fmtNum(status.neededForNext)} to next` : 'All 9 unlocked'}</span></div>
  `;
  $('mv-progress').innerHTML = progressBarHtml(score.total, status.maxScore, 'Progress to 600K chest cap');

  $('mv-chests').innerHTML = chests.map(c => {
    const unlocked = score.total >= c.score;
    return `<tr class="${unlocked ? 'unlocked' : ''}">
      <th scope="row">${fmtNum(c.score)}${unlocked ? ' <small>(Unlocked)</small>' : ''}</th>
      <td>${rarityBadgeHtml(c.quality)}</td>
      <td>${rewardChipsHtml(c.rewards, ICONS, '../', 6)}</td>
    </tr>`;
  }).join('');

  const rRows = (DATA.mad_vein.ranking_rewards[cfg] || {})[mvBoard] || [];
  $('mv-rank-rows').innerHTML = rRows.map(r => `<tr>
    <th scope="row">${r.min_rank === r.max_rank ? `#${r.min_rank}` : `#${r.min_rank}-${r.max_rank}`}</th>
    <td>${rewardChipsHtml(r.rewards, ICONS, '../', 8)}</td>
  </tr>`).join('');
}

function renderCapitol() {
  const cap = DATA.capitol_and_warzone;
  $('cap-kpis').innerHTML = `
    <div class="kpi-card"><small>War Frenzy Duration</small><strong>${fmtDur(cap.war_frenzy_sec)}</strong><span>Active PvP debuff cooldown</span></div>
    <div class="kpi-card"><small>Siege Structures</small><strong>${cap.buildings.length}</strong><span>Capitol + 4 Turrets</span></div>
    <div class="kpi-card"><small>Retake Buffs</small><strong>${cap.retake_warzone.buffs.length}</strong><span>Cross-zone recovery perks</span></div>
  `;
  $('cap-tiers').innerHTML = cap.occupation_tiers.map(t => `<tr>
    <th scope="row">${esc(t.name)}</th>
    <td>${fmtNum(t.min_point)}-${fmtNum(t.max_point)}</td>
    <td>${fmtNum(t.occupy0)}</td>
    <td>${fmtNum(t.occupy1)} / ${fmtNum(t.occupy2)} / ${fmtNum(t.occupy3)}</td>
  </tr>`).join('');

  const rewRows = [
    ...cap.target_rewards.map(r => `<tr><th scope="row">Stage ${r.stage}: ${fmtNum(r.goal)} pts</th><td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td></tr>`),
    ...cap.leaderboard_rewards.map(r => `<tr><th scope="row">Board ${r.leaderboard_id} (#${r.min_rank}${r.max_rank > r.min_rank ? `-${r.max_rank}` : ''})</th><td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td></tr>`),
  ];
  $('cap-rewards').innerHTML = rewRows.join('');

  $('cap-buildings').innerHTML = cap.buildings.map(b => `<tr>
    <th scope="row">${esc(b.name)}</th>
    <td>(${b.x}, ${b.y})</td>
    <td>Lv.${b.level}</td>
  </tr>`).join('');
  $('cap-state-rew').innerHTML = cap.state_rewards.map(s => `<tr>
    <th scope="row">${esc(s.name)}</th>
    <td>×${s.send_amount}</td>
    <td>${rewardChipsHtml(s.rewards, ICONS, '../', 5)}</td>
  </tr>`).join('');

  const zc = cap.clash_of_eight_nations;
  $('zc-scores').innerHTML = zc.scores.map(s => `<tr><th scope="row">${esc(s.desc)}</th><td>${fmtNum(s.score)}</td></tr>`).join('');
  $('zc-rewards').innerHTML = zc.rewards.map(r => `<tr><th scope="row">G${r.group} Rank #${r.rank}</th><td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td></tr>`).join('');

  $('rt-buffs').innerHTML = cap.retake_warzone.buffs.map(b => `<div class="kpi-card"><small>Lv.${b.lv}</small><strong>${esc(b.name)}</strong><span>${esc(b.desc)}</span></div>`).join('');
  $('rt-bosses').innerHTML = cap.retake_warzone.bosses.map(b => `<tr><th scope="row">${esc(b.name)}</th><td>Lv.${b.lv}</td><td>${b.max_march_time}m</td><td>${esc(b.benefit_desc)}</td></tr>`).join('');
}

function renderPandora() {
  const pan = DATA.pandora;
  $('pan-fort-checks').innerHTML = `<table><thead><tr><th>Hold</th><th>Structure</th><th>Coords</th><th>Personal/s</th><th>Alliance Safe+Plunder/s</th></tr></thead><tbody>${pan.forts.map(f => `<tr>
    <td><input type="checkbox" class="pan-fort" data-id="${f.id}" aria-label="Hold ${esc(f.name)}"${selectedPandoraForts.has(f.id) ? ' checked' : ''}></td>
    <th scope="row">${esc(f.name)}</th>
    <td>(${f.x}, ${f.y})</td>
    <td>+${f.player_per_sec}/s</td>
    <td>+${f.union_safe_per_sec} / +${f.union_plunderable_per_sec}</td>
  </tr>`).join('')}</tbody></table>`;

  $('pan-urewards').innerHTML = pan.union_rewards.map(r => `<tr>
    <th scope="row">${r.team_count} Team(s) · ${r.win ? 'Victory' : 'Defeat'}</th>
    <td>${rewardChipsHtml(r.rewards, ICONS, '../', 8)}</td>
  </tr>`).join('');

  updatePandoraCalc();
}

function updatePandoraCalc() {
  const mins = Math.max(1, Math.min(60, Number($('pan-min').value) || 1));
  const proj = calcPandoraProjection(DATA.pandora.forts, [...selectedPandoraForts], mins);
  $('pan-kpis').innerHTML = `
    <div class="kpi-card"><small>Forts Held</small><strong>${proj.fortCount}</strong><span>Over ${proj.holdMinutes} minutes</span></div>
    <div class="kpi-card"><small>Personal Score</small><strong>${fmtNum(proj.playerPoints)}</strong><span>+${proj.playerPerSec}/sec</span></div>
    <div class="kpi-card"><small>Alliance Score</small><strong>${fmtNum(proj.unionTotalPoints)}</strong><span>Safe ${fmtNum(proj.unionSafePoints)} · Plunder ${fmtNum(proj.unionPlunderablePoints)}</span></div>
  `;
  $('pan-prewards').innerHTML = DATA.pandora.player_rewards.map(r => {
    const hit = proj.playerPoints >= r.min_score && proj.playerPoints <= r.max_score;
    return `<tr class="${hit ? 'unlocked' : ''}">
      <th scope="row">${r.win ? 'Victory' : 'Defeat'}</th>
      <td>${fmtNum(r.min_score)}-${fmtNum(r.max_score)}</td>
      <td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td>
    </tr>`;
  }).join('');
}

function renderRustCity() {
  const rc = DATA.rust_city;
  $('rust-badges').innerHTML = rc.titles.map(t => `
    <article class="art-card q5">
      ${t.badge_art ? `<img src="../assets/svs/${esc(t.badge_art)}" alt="${esc(t.name)}" loading="lazy">` : ''}
      <h4>${esc(t.name)}</h4>
      <p>Threshold: <strong>${fmtNum(t.point_threshold)}</strong> pts</p>
    </article>
  `).join('');
  $('rust-forts').innerHTML = rc.forts.map(f => `<tr>
    <th scope="row">${esc(f.name)}</th>
    <td>(${f.x}, ${f.y})</td>
    <td>${f.shield_sec}s</td>
    <td>${f.union_safe} / ${f.union_plunderable}</td>
    <td>${f.personal_defend} / ${f.personal_break}</td>
  </tr>`).join('');
  $('rust-rewards').innerHTML = [
    ...rc.personal_rewards.map(r => `<tr><th scope="row">${esc(r.desc)}</th><td>${r.param}x</td><td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td></tr>`),
    ...rc.achievements.map(a => `<tr><th scope="row">${esc(a.name)}</th><td>${fmtNum(a.target)}</td><td>${esc(a.desc)}</td></tr>`),
  ].join('');
}

function renderGoldLeague() {
  const gl = DATA.gold_league;
  const sid = Math.max(1, Math.floor(Number($('gl-server').value) || 1));
  const matches = gl.server_groups.filter(g => g.servers.includes(sid));
  $('gl-server-out').innerHTML = matches.length
    ? matches.map(g => `<div class="stat"><span>Pool #${g.id} (Season ${g.season})</span><b>S${g.servers[0]}-S${g.servers[g.servers.length - 1]} (${g.servers.length} servers)</b></div>`).join('')
    : `<p class="subtle">Server S${sid} not listed in the 9 current Gold League pools.</p>`;

  const div = $('gl-div').value || 'diamond';
  $('gl-daily-rows').innerHTML = (gl.daily_ranking_rewards[div] || []).map(r => `<tr>
    <th scope="row">${r.min_rank === r.max_rank ? `#${r.min_rank}` : `#${r.min_rank}-${r.max_rank}`}</th>
    <td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('');
  $('gl-tier-rows').innerHTML = gl.tier_rewards.map(r => `<tr>
    <th scope="row">Tier #${r.id}</th>
    <td>${rewardChipsHtml(r.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('');
}

function renderChampionDuel() {
  const cd = DATA.champion_duel;
  const diff = Number($('cd-diff').value) || 0;
  const wager = Number($('cd-wager').value) || 0;
  const calc = calcChampionOdds(cd.odds, 4, diff, wager);
  $('cd-kpis').innerHTML = `
    <div class="kpi-card"><small>Matched Odds</small><strong>${calc.multiplier}x</strong><span>At ${diff}% power gap</span></div>
    <div class="kpi-card"><small>Win Payout</small><strong>${fmtNum(calc.grossReturn)}</strong><span>Net profit +${fmtNum(calc.netProfit)}</span></div>
    <div class="kpi-card"><small>Loss Refund</small><strong>${fmtNum(calc.refundOnLoss)}</strong><span>100% risk-free</span></div>
  `;
  $('cd-phases').innerHTML = cd.phases.map(p => `<span class="q-badge q3">${p.id}. ${esc(p.name)}</span>`).join('');
  $('cd-odds-rows').innerHTML = cd.odds.map(o => `<tr>
    <th scope="row">Phase ${o.phase}</th>
    <td>Day ${o.day}</td>
    <td>${Math.round(o.power_diff_min * 100)}%-${Math.round(o.power_diff_max * 100)}%</td>
    <td><strong>${o.odds}x</strong></td>
  </tr>`).join('');
  $('cd-task-rows').innerHTML = cd.tasks.slice(0, 30).map(t => `<tr>
    <th scope="row">#${t.id}</th>
    <td>Phase ${t.phase}</td>
    <td>${esc(t.desc)}</td>
    <td>${rewardChipsHtml(t.rewards, ICONS, '../', 5)}</td>
  </tr>`).join('');
}

function renderRecurring() {
  const rm = DATA.recurring_modes;
  $('ar-stages').innerHTML = rm.arms_race.stages.map(s => `
    <article class="art-card q3">
      <img src="../assets/svs/${esc(s.icon)}" alt="${esc(s.name)}" loading="lazy" style="width:100%;height:72px;object-fit:cover;border-radius:8px">
      <h4>${s.id}. ${esc(s.name)}</h4>
      <p>${esc(s.focus)}</p>
    </article>
  `).join('');
  $('ar-chests').innerHTML = rm.arms_race.daily_chests.map(c => `<tr>
    <th scope="row">Chest ${c.stage}</th>
    <td>${c.daily_score} pts</td>
    <td>${rewardChipsHtml(c.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('');

  $('arena-modes').innerHTML = rm.arena.modes.map(m => `<tr>
    <th scope="row">${esc(m.name)}</th>
    <td>${m.enter_rank ? `Top ${m.enter_rank}` : 'Open entry'}</td>
  </tr>`).join('');
  $('arena-costs').innerHTML = rm.arena.ticket_costs.map(c => `<tr>
    <th scope="row">#${c.arena_id}</th>
    <td>${c.min_count === c.max_count ? `${c.min_count}` : `${c.min_count}-${c.max_count}`}</td>
    <td>${fmtNum(c.diamonds)}</td>
  </tr>`).join('');
  $('arena-cnt').innerHTML = rm.arena.battle_milestones.map(m => `<tr>
    <th scope="row">${m.count} battles</th>
    <td>${rewardChipsHtml(m.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('');
  const roleLabel = { 104: 'R4', 105: 'R5', 201: 'Officer I', 202: 'Officer II', 203: 'Officer III', 204: 'Officer IV' };
  $('ab-buffs').innerHTML = rm.alliance_boss.officer_buffs.map(b => `<span class="q-badge q5">${roleLabel[b.rank_job] || `Job ${b.rank_job}`}: +${b.bonus_pct}%</span>`).join('');
  $('ab-rows').innerHTML = rm.alliance_boss.levels.map(b => `<tr>
    <th scope="row">Lv.${b.lv} ${esc(b.name)}</th>
    <td>${fmtNum(b.next_lv_need_damage)}</td>
    <td>Day ${b.server_open_day}</td>
  </tr>`).join('');
  const s2 = rm.season2_wars;
  $('s2-factions-cap').textContent = `Factions: ${[...new Set(s2.factions.map(f => f.name))].join(' vs ')} · Replace CD: ${fmtDur(s2.replace_cd_sec)}`;
  $('s2-legion-cap').textContent = `Frostforge Legion: ${s2.frostforge_wave_count} wave tiers & ${s2.frostforge_reward_count} reward tiers`;

  renderSecretTasks();
}

function renderSecretTasks() {
  const q = Number($('sec-qual').value);
  const maxHero = Number($('sec-hero-lv').value) || 200;
  const rows = filterSecretTasks(DATA.recurring_modes.secret_tasks, { quality: q, maxHeroLevel: maxHero });
  $('sec-rows').innerHTML = rows.map(s => `<tr>
    <th scope="row">#${s.id}</th>
    <td>Lv.${s.secret_level}</td>
    <td>${rarityBadgeHtml(s.quality)}</td>
    <td>${fmtDur(s.dispatch_sec)}</td>
    <td>${s.grab_times}x</td>
    <td>Lv.${s.hero_level} ×${s.hero_level_count}</td>
  </tr>`).join('');
}

async function init() {
  try {
    const [res, icons] = await Promise.all([
      fetch('../data/svs_events.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    ICONS = icons;

    renderMadVein();
    renderCapitol();
    renderPandora();
    renderRustCity();
    renderGoldLeague();
    renderChampionDuel();
    renderRecurring();

    for (const id of ['mv-dz-min', 'mv-cfg', 'mv-frag-cnt', 'mv-frag-min', 'mv-raw-cnt', 'mv-raw-gmin', 'mv-raw-bmin', 'mv-cry-cnt', 'mv-cry-gmin', 'mv-cry-bmin']) {
      $(id).addEventListener('input', updateMadVeinCalc);
      $(id).addEventListener('change', updateMadVeinCalc);
    }
    $('mv-rank-tabs').addEventListener('click', e => {
      const btn = e.target.closest('button[data-board]');
      if (!btn) return;
      mvBoard = btn.dataset.board;
      for (const b of $('mv-rank-tabs').querySelectorAll('button')) b.setAttribute('aria-pressed', b === btn);
      updateMadVeinCalc();
    });
    $('pan-min').addEventListener('input', updatePandoraCalc);
    $('pan-fort-checks').addEventListener('change', e => {
      const cb = e.target.closest('.pan-fort');
      if (!cb) return;
      const fid = Number(cb.dataset.id);
      if (cb.checked) selectedPandoraForts.add(fid);
      else selectedPandoraForts.delete(fid);
      updatePandoraCalc();
    });
    $('gl-server').addEventListener('input', renderGoldLeague);
    $('gl-div').addEventListener('change', renderGoldLeague);
    $('cd-diff').addEventListener('input', renderChampionDuel);
    $('cd-wager').addEventListener('input', renderChampionDuel);
    $('sec-qual').addEventListener('change', renderSecretTasks);
    $('sec-hero-lv').addEventListener('input', renderSecretTasks);

    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load SvS event data: ${err.message}`;
  }
}

init();
