const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n ?? 0).toLocaleString('en-US');

function fmtTime(sec) {
  const s = Number(sec || 0);
  if (s < 60) return `${s}s`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h >= 24) {
    const d = Math.floor(h / 24);
    const rh = h % 24;
    return rh ? `${d}d ${rh}h` : `${d}d`;
  }
  if (h) return m ? `${h}h ${m}m` : `${h}h`;
  return rem ? `${m}m ${rem}s` : `${m}m`;
}

function fmtCosts(costs) {
  if (!costs || !costs.length) return '—';
  return costs.map(c => `${fmt(c.count)} ${esc(c.name)}`).join(' + ');
}

function fmtRewards(rewards) {
  if (!rewards || !rewards.length) return '—';
  return rewards.map(r => `${esc(r.name)} ×${fmt(r.count)}`).join(', ');
}

let DATA = null;
let CURRENT_TAB = 'furnace';

function renderTab(tab) {
  CURRENT_TAB = tab;
  document.querySelectorAll('#polar-tabs .seg-btn').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.tab === tab ? 'true' : 'false');
  });
  const host = $('polar-view');
  if (!host || !DATA) return;

  if (tab === 'furnace') {
    const rows = DATA.personal_furnace.levels;
    host.innerHTML = `
      <p class="subtle">Building <code>#${DATA.personal_furnace.building_id}</code> (${esc(DATA.personal_furnace.name)}): upgrades with <strong>Titanium Alloy</strong> and burns <strong>Combustible Ice</strong> to raise Base temperature and Virus Resistance.</p>
      <div class="table-scroll"><table><thead><tr><th>Lv</th><th>Build Time</th><th>Upgrade Cost</th><th>Normal / Overload Heat</th><th>Ice / min (Overload)</th><th>Resistance</th><th>Power</th></tr></thead><tbody>
        ${rows.map(r => `<tr><th scope="row">${r.level}</th><td>${fmtTime(r.base_time_seconds)}</td><td>${fmtCosts(r.costs)}</td><td>+${r.startup_temp_c}°C / +${r.overload_temp_c}°C</td><td>${fmt(r.normal_ice_per_min)} (${fmt(r.overload_ice_per_min)})</td><td>${fmt(r.virus_resistance)}</td><td>${fmt(r.ability)}</td></tr>`).join('')}
      </tbody></table></div>`;
  } else if (tab === 'titanium') {
    const tf = DATA.titanium_factory;
    host.innerHTML = `
      <div class="kpi-grid">
        ${tf.buildings.map(b => `<div class="kpi-card"><small>#${b.id}</small><strong>${esc(b.name)}</strong><span>${esc(b.unlock)} · Max Lv.${b.max_level}</span></div>`).join('')}
      </div>
      <div class="table-scroll"><table><thead><tr><th>Lv</th><th>Build Time</th><th>Upgrade Cost</th><th>Output / hr</th><th>Max Storage (cap)</th><th>Power</th></tr></thead><tbody>
        ${tf.levels.map(r => `<tr><th scope="row">${r.level}</th><td>${fmtTime(r.base_time_seconds)}</td><td>${fmtCosts(r.costs)}</td><td>${fmt(r.speed_per_hour)}/hr</td><td>${fmt(r.max_storage)} (${r.max_storage_hours}h)</td><td>${fmt(r.ability)}</td></tr>`).join('')}
      </tbody></table></div>`;
  } else if (tab === 'bases') {
    const ub = DATA.unit_bases;
    host.innerHTML = `
      <div class="kpi-grid">
        ${ub.buildings.map(b => `<div class="kpi-card"><small>Building #${b.id}</small><strong>${esc(b.name)}</strong><span>Max Lv.${b.max_level}</span></div>`).join('')}
      </div>
      <p class="subtle">Warrior, Assault, and Tactical Bases share the exact Season 2 Lv.1–30 upgrade table below (Combustible Ice + Titanium Alloy):</p>
      <div class="table-scroll"><table><thead><tr><th>Lv</th><th>Build Time</th><th>Upgrade Cost</th><th>Power</th></tr></thead><tbody>
        ${ub.faction_base_levels.map(r => `<tr><th scope="row">${r.level}</th><td>${fmtTime(r.base_time_seconds)}</td><td>${fmtCosts(r.costs)}</td><td>${fmt(r.ability)}</td></tr>`).join('')}
      </tbody></table></div>`;
  } else if (tab === 'blizzards') {
    const bz = DATA.blizzards;
    const p = bz.parameters;
    host.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><small>Freeze Threshold</small><strong>${p.freezing_threshold_c}°C</strong><span>Blackland ambient ${p.blackland_temp_c}°C</span></div>
        <div class="kpi-card"><small>Burn Threshold</small><strong>+${p.burning_threshold_c}°C</strong><span>Max safe cap +${p.cold_away_fire_c}°C</span></div>
        <div class="kpi-card"><small>Clear Ally Ice</small><strong>${p.clear_ice_stamina} Stamina</strong><span>−${fmt(p.clear_ice_durability)} ice durability</span></div>
        <div class="kpi-card"><small>Defend Fail Drop</small><strong>−${p.def_fail_drop_c}°C</strong><span>Monster rally freeze ${p.rally_monster_ice_c ?? p.cold_away_ice_c}°C</span></div>
      </div>
      <h3>Polar Blizzard Waves (26 Waves)</h3>
      <div class="table-scroll"><table><thead><tr><th>Wave</th><th>Day</th><th>Tier</th><th>Temp Drop</th><th>Notice</th><th>Prep</th><th>Storm</th><th>Recovery</th></tr></thead><tbody>
        ${bz.waves.map(w => `<tr><th scope="row">#${w.wave}</th><td>Day ${w.day}</td><td>Lv.${w.level}</td><td>${w.temperature_c}°C</td><td>${fmtTime(w.notice_sec)}</td><td>${fmtTime(w.prep_sec)}</td><td>${fmtTime(w.duration_sec)}</td><td>${fmtTime(w.recovery_sec)}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="workgrid" style="margin-top:14px">
        <div><h3>City Cold Zones (7 Tiers)</h3><table><thead><tr><th>Tier</th><th>Zone</th><th>Blizzard</th><th>Post-Storm</th></tr></thead><tbody>
          ${bz.city_zones.map(z => `<tr><th scope="row">${z.tier}</th><td>${esc(z.name)}</td><td>${z.blizzard_temp_c}°C</td><td>${z.post_blizzard_delta_c}°C</td></tr>`).join('')}
        </tbody></table></div>
        <div><h3>Base Thermal States</h3><table><thead><tr><th>State</th><th>Timer</th><th>Ice HP</th><th>Effect</th></tr></thead><tbody>
          ${bz.base_states.map(s => `<tr><th scope="row">${esc(s.name)}</th><td>${s.transition_sec ? fmtTime(s.transition_sec) : '—'}</td><td>${s.ice_durability ? fmt(s.ice_durability) : '—'}</td><td style="text-align:left">${esc(s.description)}</td></tr>`).join('')}
        </tbody></table></div>
      </div>`;
  } else if (tab === 'nuclear') {
    const nf = DATA.nuclear_furnace;
    const p = nf.parameters;
    host.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><small>Attack Interval</small><strong>${fmtTime(p.attack_city_interval)}</strong><span>March time ${fmtTime(p.attack_march_time)}</span></div>
        <div class="kpi-card"><small>Total Tasks</small><strong>${nf.tasks.length}</strong><span>Personal, Alliance &amp; Server-group milestones</span></div>
      </div>
      <div class="table-scroll"><table><thead><tr><th>ID</th><th>Target</th><th>Objective</th><th>Rewards</th></tr></thead><tbody>
        ${nf.tasks.map(t => `<tr><th scope="row">${t.id}</th><td>${fmt(t.target)}</td><td style="text-align:left">${esc(t.description)}</td><td style="text-align:left">${fmtRewards(t.rewards)}</td></tr>`).join('')}
      </tbody></table></div>`;
  } else if (tab === 'camp') {
    const cc = DATA.camp_contest;
    host.innerHTML = `
      <div class="workgrid">
        <div><h3>Camp Contest Scoring Rules (${cc.scores.length})</h3><table><thead><tr><th>ID</th><th>Points</th><th>Source</th></tr></thead><tbody>
          ${cc.scores.map(s => `<tr><th scope="row">${s.id}</th><td>${fmt(s.score)}</td><td style="text-align:left">${esc(s.description)}</td></tr>`).join('')}
        </tbody></table></div>
        <div><h3>Tier Rewards (${cc.rewards.length})</h3><table><thead><tr><th>Tier</th><th>Rewards</th></tr></thead><tbody>
          ${cc.rewards.map(r => `<tr><th scope="row">#${r.id} (Type ${r.type})</th><td style="text-align:left">${fmtRewards(r.rewards)}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
      <h3 style="margin-top:14px">Camp Contest Achievements (${cc.achievements.length})</h3>
      <div class="table-scroll"><table><thead><tr><th>ID</th><th>Achievement</th></tr></thead><tbody>
        ${cc.achievements.map(a => `<tr><th scope="row">${a.id}</th><td style="text-align:left">${esc(a.description)}</td></tr>`).join('')}
      </tbody></table></div>`;
  } else if (tab === 'radar') {
    const rd = DATA.radar_survival;
    host.innerHTML = `
      <div class="kpi-grid">
        ${rd.meters.map(m => `<div class="kpi-card"><small>Start ${m.initial}% · Fail: ${esc(m.fail_title)}</small><strong>${esc(m.name)}</strong><span>${esc(m.description)}</span></div>`).join('')}
      </div>
      <div class="workgrid">
        <div><h3>Survival Supply Chest Tiers</h3><table><thead><tr><th>Tier</th><th>Score Range</th><th>Chest Upgrade</th><th>Duration</th></tr></thead><tbody>
          ${rd.chest_tiers.map(c => `<tr><th scope="row">Tier ${c.tier}</th><td>${c.min_score}–${c.max_score}</td><td>Lv.${c.chest_upgrade}</td><td>${fmtTime(c.duration_min * 60)}</td></tr>`).join('')}
        </tbody></table></div>
        <div><h3>Radar Chapter Groups (${rd.total_events} total events)</h3><table><thead><tr><th>Group</th><th>Events</th><th>Chapter Names</th></tr></thead><tbody>
          ${rd.chapters.map(c => `<tr><th scope="row">#${c.group}</th><td>${fmt(c.event_count)}</td><td style="text-align:left">${c.titles.map(esc).join(' / ')}</td></tr>`).join('')}
        </tbody></table></div>
      </div>`;
  }
}

async function init() {
  const host = $('polar-view');
  if (!host) return;
  try {
    const res = await fetch('../data/season2_polar.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    document.querySelectorAll('#polar-tabs .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => renderTab(btn.dataset.tab));
    });
    renderTab('furnace');
  } catch (err) {
    host.innerHTML = `<p class="subtle">Could not load Season 2 Polar Storm data: ${esc(err.message)}</p>`;
  }
}

init();
