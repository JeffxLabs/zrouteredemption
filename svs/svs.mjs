import { esc, fmtNum, fmtCompact, fmtDur, loadItemIcons, rewardChipsHtml, progressBarHtml, rarityBadgeHtml } from '../assets/tool-kit.mjs';
import { getProfile, onProfileChange, loadPageState, savePageState } from '../assets/profile-store.mjs';
import { calcMadVeinScore, madVeinChestStatus, calcPandoraProjection, calcRustCityProjection, calcChampionOdds, filterSecretTasks } from './model.mjs';

const $ = id => document.getElementById(id);
let DATA = null;
let DEEP = null;
let ICONS = {};
let mvBoard = 'alliance';
let activeMvZone = 4; // 51-100 Dark Zone highlighted by default
let activeCapId = 1;
let activeRustId = 1;
let selectedPandoraForts = new Set([1, 2]);
let selectedRustForts = new Set([1, 2, 3]);
let rustHoldMin = 10;
let rustAirdrops = 2;

const PERSIST_IDS = ['mv-dz-min', 'mv-cfg', 'mv-frag-cnt', 'mv-frag-min', 'mv-raw-cnt', 'mv-raw-gmin', 'mv-raw-bmin', 'mv-cry-cnt', 'mv-cry-gmin', 'mv-cry-bmin', 'pan-min', 'gl-server', 'gl-div', 'cd-diff', 'cd-wager', 'sec-qual', 'sec-hero-lv'];

function saveSvsState() {
  const vals = {};
  for (const id of PERSIST_IDS) {
    if ($(id)) vals[id] = $(id).value;
  }
  vals.mvBoard = mvBoard;
  vals.selectedPandoraForts = [...selectedPandoraForts];
  vals.selectedRustForts = [...selectedRustForts];
  vals.rustHoldMin = rustHoldMin;
  vals.rustAirdrops = rustAirdrops;
  savePageState('svs', vals);
}

function renderMadVeinMap() {
  const mvRules = DEEP?.matchmaking_and_rules?.mad_vein || {};
  const zones = DATA.mad_vein.zones || [];
  const colors = ['#ef4444', '#f97316', '#eab308', '#a855f7', '#3b82f6'];
  const zoneMeta = {
    1: 'Volcano Core (0–11 tiles): Restricted eruption epicenter.',
    2: 'Inner Blast Margin (12–20 tiles): Intense volcanic shockwave ring.',
    3: 'Crystal Vein Ring (20–50 tiles): Rich Jutium Crystals + Raw Ore spawns.',
    4: 'Dark Zone (51–100 tiles): Grants +40 pts/sec passive stay income + vein spawns.',
    5: 'Outer Perimeter (101–150 tiles): Staging edge up to 150-tile radius cap.',
  };

  // Concentric SVG rings from outermost (zone 5 = r 150) down to innermost (zone 1 = r 14)
  const sortedDesc = [...zones].sort((a, b) => b.distance_max - a.distance_max);
  const cx = 180;
  const cy = 180;
  const scale = 155 / 150;
  const ringsSvg = sortedDesc.map(z => {
    const r = Math.max(12, z.distance_max * scale);
    const col = colors[(z.id - 1) % colors.length];
    const isSel = Number(activeMvZone) === Number(z.id);
    return `<circle class="map-node" data-mvz="${z.id}" cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="${col}" fill-opacity="${isSel ? '0.32' : '0.12'}" stroke="${col}" stroke-width="${isSel ? '2.8' : '1.4'}" />`;
  }).join('');

  const curZone = zones.find(z => Number(z.id) === Number(activeMvZone)) || zones[3] || zones[0];
  $('mv-map-shell').innerHTML = `
    <div class="map-stage">
      <svg viewBox="0 0 360 360" aria-label="Mad Vein 150-tile concentric radar map">
        <defs><radialGradient id="mv-lava" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f97316" stop-opacity=".75"/><stop offset="100%" stop-color="#ef4444" stop-opacity="0"/></radialGradient></defs>
        ${ringsSvg}
        <circle cx="${cx}" cy="${cy}" r="18" fill="url(#mv-lava)" />
        <circle cx="${cx}" cy="${cy}" r="9" fill="#f97316" stroke="#fff" stroke-width="1.5" />
        <text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">CORE</text>
        <text x="${cx}" y="${cy - 103}" text-anchor="middle" fill="#e9d5ff" font-size="10" font-weight="700">Dark Zone (≤100)</text>
        <text x="${cx}" y="${cy - 146}" text-anchor="middle" fill="#bfdbfe" font-size="9.5" font-weight="700">150-tile Outer Limit</text>
      </svg>
      <div class="map-legend">
        ${zones.map(z => `<span><i style="background:${colors[(z.id - 1) % colors.length]}"></i>Z${z.id}: ${z.distance_min}-${z.distance_max}</span>`).join('')}
      </div>
    </div>
    <div class="map-inspector">
      <h3>Zone ${curZone?.id || activeMvZone}: ${curZone?.distance_min || 0}–${curZone?.distance_max || 0} tiles</h3>
      <p class="subtle">${esc(zoneMeta[curZone?.id] || 'Click any ring on the radar to inspect.')}</p>
      <div class="kpi-grid">
        <div class="kpi-card"><small>Early Entry</small><strong>${fmtDur(mvRules.early_entry_sec || 300)}</strong><span>Advance relocation</span></div>
        <div class="kpi-card"><small>Move CD / Stay</small><strong>${mvRules.move_cd_sec || 5}s / +${mvRules.stay_income || 40}/s</strong><span>Dark Zone ≤${mvRules.dark_zone_tiles || 100}</span></div>
        <div class="kpi-card"><small>Waves / Rock Hit</small><strong>${mvRules.major_wave_cd_sec || 180}s · ${mvRules.rock_damage || 50} dmg</strong><span>Sub-waves ${mvRules.sub_wave_cd_sec || 30}s</span></div>
        <div class="kpi-card"><small>Breach Pillage</small><strong>${mvRules.rob_num || 1} ore</strong><span>Min collect ${mvRules.min_collect_sec || 10}s</span></div>
      </div>
    </div>
  `;
  $('mv-map-shell').querySelectorAll('[data-mvz]').forEach(el => {
    el.addEventListener('click', () => {
      activeMvZone = Number(el.dataset.mvz);
      renderMadVeinMap();
    });
  });
}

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

  renderMadVeinMap();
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

function renderCapitolMap() {
  const buildings = DATA.capitol_and_warzone.buildings || [];
  const xs = buildings.map(b => b.x);
  const ys = buildings.map(b => b.y);
  const minX = Math.min(...xs) - 10;
  const maxX = Math.max(...xs) + 10;
  const minY = Math.min(...ys) - 10;
  const maxY = Math.max(...ys) + 10;
  const proj = (x, y) => [
    24 + ((x - minX) / Math.max(1, maxX - minX)) * 312,
    24 + (1 - (y - minY) / Math.max(1, maxY - minY)) * 222,
  ];
  const [cx, cy] = proj(500, 500);
  const nodesSvg = buildings.map(b => {
    const [px, py] = proj(b.x, b.y);
    const isMain = b.id === 1 || b.type === 1;
    const isSel = Number(b.id) === Number(activeCapId);
    const r = isMain ? 16 : 11;
    const col = isMain ? '#f5b301' : '#5ab4ff';
    return `<g class="map-node" data-cap="${b.id}">
      ${!isMain ? `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#5ab4ff" stroke-opacity=".28" stroke-dasharray="3 3" />` : ''}
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${col}" fill-opacity="${isSel ? '0.95' : '0.65'}" stroke="${isSel ? '#fff' : col}" stroke-width="${isSel ? '2.5' : '1.4'}" />
      <text x="${px.toFixed(1)}" y="${(py + r + 11).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">${esc(b.name.replace(' Battery', ''))}</text>
    </g>`;
  }).join('');

  const cur = buildings.find(b => b.id === activeCapId) || buildings[0] || {};
  $('cap-map-shell').innerHTML = `
    <div class="map-stage">
      <svg viewBox="0 0 360 270" aria-label="Capitol & Batteries tactical siege layout">
        <rect x="44" y="34" width="272" height="202" rx="18" fill="none" stroke="#678da3" stroke-opacity=".3" stroke-dasharray="4 4" />
        ${nodesSvg}
      </svg>
    </div>
    <div class="map-inspector">
      <h3>${esc(cur.name || 'Capitol')} (Lv.${cur.level || 7})</h3>
      <p class="subtle">Coordinates: <strong>(${cur.x}, ${cur.y})</strong> · Holding Batteries weakens rival control and accelerates siege victory.</p>
      <p class="subtle">Multi-Fortress / King Buff Stacking follows geometric halving: <code>base × (1 - 0.5^n) / 0.5</code> (caps at <strong>2.0×</strong>).</p>
    </div>
  `;
  $('cap-map-shell').querySelectorAll('[data-cap]').forEach(el => {
    el.addEventListener('click', () => {
      activeCapId = Number(el.dataset.cap);
      renderCapitolMap();
    });
  });
}

function renderCapitol() {
  const cap = DATA.capitol_and_warzone;
  const cen = DEEP?.matchmaking_and_rules?.clash_eight_nations || {};
  $('cap-kpis').innerHTML = `
    <div class="kpi-card"><small>War Frenzy Duration</small><strong>${fmtDur(cap.war_frenzy_sec)}</strong><span>Active PvP debuff cooldown</span></div>
    <div class="kpi-card"><small>Siege Structures</small><strong>${cap.buildings.length}</strong><span>Capitol + Turrets</span></div>
    <div class="kpi-card"><small>Retake Buffs</small><strong>${cap.retake_warzone.buffs.length}</strong><span>Cross-zone recovery perks</span></div>
  `;
  $('cap-hidden-rules').innerHTML = `
    <div class="kpi-card"><small>8 Nations Match Weights</small><strong>Login ${cen.alliance_login_weight ?? 8} / Top3 ${cen.top3_alliance_login_weight ?? 8}</strong><span>Spend factor $${fmtNum(cen.server_pay_money || 2000)}</span></div>
    <div class="kpi-card"><small>Temple Round Wins</small><strong>${(cen.temple_round_wins || [100, 10, 1]).join(' / ')}</strong><span>Points per Round 1 / 2 / 3</span></div>
    <div class="kpi-card"><small>Diamond Mine Limit</small><strong>${fmtNum(cen.diamond_mine_refresh_count || 400)}</strong><span>Warzone &amp; S2 refresh cap</span></div>
  `;
  renderCapitolMap();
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

function renderPandoraMap() {
  const forts = DATA.pandora.forts || [];
  const xs = forts.map(f => f.x);
  const ys = forts.map(f => f.y);
  const minX = Math.min(...xs) - 18;
  const maxX = Math.max(...xs) + 18;
  const minY = Math.min(...ys) - 18;
  const maxY = Math.max(...ys) + 18;
  const proj = (x, y) => [
    26 + ((x - minX) / Math.max(1, maxX - minX)) * 328,
    24 + (1 - (y - minY) / Math.max(1, maxY - minY)) * 222,
  ];
  const nodesSvg = forts.map(f => {
    const [px, py] = proj(f.x, f.y);
    const held = selectedPandoraForts.has(f.id);
    const isCenter = f.id === 1;
    const r = isCenter ? 16 : 11;
    const col = held ? '#45c176' : (f.is_special ? '#f5b301' : '#5ab4ff');
    return `<g class="map-node" data-pan-id="${f.id}">
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${col}" fill-opacity="${held ? '0.9' : '0.35'}" stroke="${held ? '#fff' : col}" stroke-width="${held ? '2.4' : '1.4'}" />
      <text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">${f.id}</text>
      <text x="${px.toFixed(1)}" y="${(py + r + 11).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="8.5" font-weight="650">${esc(f.name)}</text>
    </g>`;
  }).join('');

  $('pan-map-shell').innerHTML = `
    <div class="map-stage">
      <svg viewBox="0 0 380 270" aria-label="Battlefield Pandora 30v30 interactive map">
        <line x1="26" y1="135" x2="354" y2="135" stroke="#678da3" stroke-opacity=".22" stroke-dasharray="4 4" />
        <line x1="190" y1="24" x2="190" y2="246" stroke="#678da3" stroke-opacity=".22" stroke-dasharray="4 4" />
        ${nodesSvg}
      </svg>
      <div class="map-legend">
        <span><i style="background:#45c176"></i>Selected / Held</span>
        <span><i style="background:#f5b301"></i>Special Buff Structure</span>
        <span><i style="background:#5ab4ff"></i>Standard Structure</span>
      </div>
    </div>
    <div class="map-inspector">
      <h3>Click any structure on the map</h3>
      <p class="subtle">Click a fort circle to toggle ownership in sync with the Pandora 30v30 Hold Simulator below. Central Lab + Refinery control dominates alliance safe points; 50 Oil Wells spawn at 13:00.</p>
    </div>
  `;
  $('pan-map-shell').querySelectorAll('[data-pan-id]').forEach(el => {
    el.addEventListener('click', () => {
      const fid = Number(el.dataset.panId);
      if (selectedPandoraForts.has(fid)) selectedPandoraForts.delete(fid);
      else selectedPandoraForts.add(fid);
      renderPandora();
      saveSvsState();
    });
  });
}

function renderPandora() {
  const pan = DATA.pandora;
  renderPandoraMap();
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

function renderRustCityMap() {
  const rc = DATA.rust_city;
  const forts = rc.forts || [];
  const xs = forts.map(f => f.x);
  const ys = forts.map(f => f.y);
  const minX = Math.min(...xs) - 10;
  const maxX = Math.max(...xs) + 10;
  const minY = Math.min(...ys) - 10;
  const maxY = Math.max(...ys) + 10;
  const proj = (x, y) => [
    26 + ((x - minX) / Math.max(1, maxX - minX)) * 328,
    24 + (1 - (y - minY) / Math.max(1, maxY - minY)) * 222,
  ];
  const nodesSvg = forts.map(f => {
    const [px, py] = proj(f.x, f.y);
    const held = selectedRustForts.has(f.id);
    const isSel = f.id === activeRustId;
    const isMain = f.type === 1;
    const r = isMain ? 14 : 9.5;
    const col = held ? '#45c176' : (f.type === 2 ? '#f5b301' : '#5ab4ff');
    return `<g class="map-node" data-rust-id="${f.id}">
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${col}" fill-opacity="${held ? '0.92' : '0.4'}" stroke="${isSel ? '#fff' : col}" stroke-width="${isSel ? '2.5' : '1.3'}" />
      <text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="800">${f.id}</text>
    </g>`;
  }).join('');

  const cur = forts.find(f => f.id === activeRustId) || forts[0] || {};
  const sim = calcRustCityProjection(forts, [...selectedRustForts], rustHoldMin, rustAirdrops);
  const prof = getProfile();
  const eligText = prof.hq >= rc.min_hq ? `HQ ${prof.hq} eligible (min HQ ${rc.min_hq})` : `Requires HQ ${rc.min_hq} (your HQ ${prof.hq})`;

  $('rust-map-shell').innerHTML = `
    <div class="map-stage">
      <svg viewBox="0 0 380 270" aria-label="Rust City 5v5 interactive map">
        <rect x="24" y="20" width="332" height="230" rx="14" fill="none" stroke="#678da3" stroke-opacity=".28" stroke-dasharray="4 4" />
        ${nodesSvg}
      </svg>
      <div class="map-legend">
        <span><i style="background:#45c176"></i>Held in Simulator (${selectedRustForts.size})</span>
        <span><i style="background:#f5b301"></i>Power Plant</span>
        <span><i style="background:#5ab4ff"></i>Outpost / Airdrop</span>
        <span>${esc(eligText)}</span>
      </div>
    </div>
    <div class="map-inspector">
      <h3>#${cur.id} ${esc(cur.name)}</h3>
      <p class="subtle">Coords: <strong>(${cur.x}, ${cur.y})</strong> · Shield: <strong>${cur.shield_sec}s</strong> · Union: <strong>+${cur.union_safe} safe</strong> / +${cur.union_plunderable} plunder/s · Personal Def/Break: <strong>${cur.personal_defend} / ${cur.personal_break}</strong></p>
      <div class="fields" style="margin-top:8px">
        <label>Hold (min)<input id="rc-hold-min" type="number" min="1" max="30" step="1" value="${rustHoldMin}"></label>
        <label>Airdrops captured<input id="rc-airdrops" type="number" min="0" max="30" step="1" value="${rustAirdrops}"></label>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><small>Squad / Union Score</small><strong>${fmtNum(sim.unionTotalPoints)}</strong><span>Safe ${fmtNum(sim.unionSafePoints)} · Plunder ${fmtNum(sim.unionPlunderablePoints)}</span></div>
        <div class="kpi-card"><small>Personal Estimate</small><strong>${fmtNum(sim.personalEstimate)}</strong><span>Click forts on map to toggle</span></div>
      </div>
    </div>
  `;
  $('rust-map-shell').querySelectorAll('[data-rust-id]').forEach(el => {
    el.addEventListener('click', () => {
      const fid = Number(el.dataset.rustId);
      activeRustId = fid;
      if (selectedRustForts.has(fid)) selectedRustForts.delete(fid);
      else selectedRustForts.add(fid);
      renderRustCityMap();
      saveSvsState();
    });
  });
  $('rc-hold-min').addEventListener('input', () => {
    rustHoldMin = Math.max(1, Math.min(30, Number($('rc-hold-min').value) || 1));
    renderRustCityMap();
    saveSvsState();
  });
  $('rc-airdrops').addEventListener('input', () => {
    rustAirdrops = Math.max(0, Math.min(30, Number($('rc-airdrops').value) || 0));
    renderRustCityMap();
    saveSvsState();
  });
}

function renderRustCity() {
  const rc = DATA.rust_city;
  renderRustCityMap();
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
    const [res, resDeep, icons] = await Promise.all([
      fetch('../data/svs_events.json'),
      fetch('../data/deep_systems.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    DEEP = resDeep.ok ? await resDeep.json() : null;
    ICONS = icons;

    const saved = loadPageState('svs', {});
    if (saved.mvBoard) mvBoard = saved.mvBoard;
    if (Array.isArray(saved.selectedPandoraForts)) selectedPandoraForts = new Set(saved.selectedPandoraForts);
    if (Array.isArray(saved.selectedRustForts)) selectedRustForts = new Set(saved.selectedRustForts);
    if (saved.rustHoldMin) rustHoldMin = Number(saved.rustHoldMin) || 10;
    if (Number.isFinite(saved.rustAirdrops)) rustAirdrops = Number(saved.rustAirdrops);

    renderMadVein();
    renderCapitol();
    renderPandora();
    renderRustCity();
    renderGoldLeague();
    renderChampionDuel();
    renderRecurring();

    // Restore input values after populating dropdowns
    for (const id of PERSIST_IDS) {
      if (saved[id] !== undefined && $(id)) $(id).value = saved[id];
    }
    updateMadVeinCalc();
    updatePandoraCalc();
    renderGoldLeague();
    renderChampionDuel();
    renderSecretTasks();

    for (const id of ['mv-dz-min', 'mv-cfg', 'mv-frag-cnt', 'mv-frag-min', 'mv-raw-cnt', 'mv-raw-gmin', 'mv-raw-bmin', 'mv-cry-cnt', 'mv-cry-gmin', 'mv-cry-bmin']) {
      $(id).addEventListener('input', () => { updateMadVeinCalc(); saveSvsState(); });
      $(id).addEventListener('change', () => { updateMadVeinCalc(); saveSvsState(); });
    }
    $('mv-rank-tabs').addEventListener('click', e => {
      const btn = e.target.closest('button[data-board]');
      if (!btn) return;
      mvBoard = btn.dataset.board;
      for (const b of $('mv-rank-tabs').querySelectorAll('button')) b.setAttribute('aria-pressed', b === btn);
      updateMadVeinCalc();
      saveSvsState();
    });
    $('pan-min').addEventListener('input', () => { updatePandoraCalc(); saveSvsState(); });
    $('pan-fort-checks').addEventListener('change', e => {
      const cb = e.target.closest('.pan-fort');
      if (!cb) return;
      const fid = Number(cb.dataset.id);
      if (cb.checked) selectedPandoraForts.add(fid);
      else selectedPandoraForts.delete(fid);
      renderPandoraMap();
      updatePandoraCalc();
      saveSvsState();
    });
    $('gl-server').addEventListener('input', () => { renderGoldLeague(); saveSvsState(); });
    $('gl-div').addEventListener('change', () => { renderGoldLeague(); saveSvsState(); });
    $('cd-diff').addEventListener('input', () => { renderChampionDuel(); saveSvsState(); });
    $('cd-wager').addEventListener('input', () => { renderChampionDuel(); saveSvsState(); });
    $('sec-qual').addEventListener('change', () => { renderSecretTasks(); saveSvsState(); });
    $('sec-hero-lv').addEventListener('input', () => { renderSecretTasks(); saveSvsState(); });

    onProfileChange(() => renderRustCityMap());

    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load SvS event data: ${err.message}`;
  }
}

init();
