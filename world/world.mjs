import { loadItemIcons, rewardChipsHtml, esc, fmtNum, fmtCompact } from '../assets/tool-kit.mjs';
import { getProfile, onProfileChange, loadPageState, savePageState } from '../assets/profile-store.mjs';
import { digSpeedMultiplier, pullSuccessChance, filterCityGroups, lookupServerSeasons, lookupGoldLeague, classifyCityPowerStatus, filterMapCities } from './model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let MATCHMAKING = null;
let WMAP = null;
let ICONS = {};
let selectedCityId = null;

function fmtDur(sec) {
  return window.ZR?.duration ? window.ZR.duration(sec) : `${Math.round(sec)}s`;
}

function fmtCapBenefit(defs, b) {
  const def = defs[String(b.type)];
  if (def?.param_type === 1) return `${def.name} +${Math.round(b.value * 10000) / 100}%`;
  return `${def?.name || b.type} +${b.value}`;
}

function saveWorldState() {
  savePageState('world', {
    wmTemplate: $('wm-template').value,
    wmLevel: $('wm-level').value,
    wmZoom: $('wm-zoom').value,
    wmNerfed: $('wm-nerfed-only').checked,
    wmShowAdj: $('wm-show-adj').checked,
    wmColorPwr: $('wm-color-pwr').checked,
    mcSeason: $('mc-season').value,
    mcKind: $('mc-kind').value,
    mcNerfed: $('mc-nerfed').checked,
    digPax: $('dig-pax').value,
    poolSelect: $('pool-select').value,
    poolTickets: $('pool-tickets').value,
    serverId: $('server-id').value,
    selectedCityId,
  });
}

function renderWorldMap() {
  if (!WMAP) return;
  const template = Number($('wm-template').value || 0);
  const level = Number($('wm-level').value || 0);
  const nerfedOnly = $('wm-nerfed-only').checked;
  const showAdj = $('wm-show-adj').checked;
  const colorByPwr = $('wm-color-pwr').checked;
  const query = $('wm-search').value.trim();
  const zoom = Number($('wm-zoom').value || 1);

  const prof = getProfile();
  const squadPower = (prof.squadPowerM || 12) * 1e6;

  const allTemplateCities = WMAP.cities.filter(c => c.t === template);
  const byId = new Map(allTemplateCities.map(c => [c.id, c]));
  const visible = filterMapCities(WMAP.cities, { template, level, nerfedOnly, query });
  const visibleSet = new Set(visible.map(c => c.id));

  let sel = byId.get(Number(selectedCityId));
  if (!sel || !visibleSet.has(sel.id)) {
    sel = visible.find(c => c.nerfed_from) || visible[0] || allTemplateCities[0];
    selectedCityId = sel ? sel.id : null;
  }

  // ViewBox zooms toward selected city or map center (500,500)
  const vbW = 1000 / zoom;
  const vbH = 1000 / zoom;
  const cx = sel && zoom > 1 ? sel.x : 500;
  const cy = sel && zoom > 1 ? (1000 - sel.y) : 500;
  const vx = Math.max(0, Math.min(1000 - vbW, cx - vbW / 2));
  const vy = Math.max(0, Math.min(1000 - vbH, cy - vbH / 2));

  let adjSvg = '';
  if (showAdj) {
    const drawn = new Set();
    const lines = [];
    for (const c of visible) {
      for (const nid of (c.adj || [])) {
        const nb = byId.get(nid);
        if (!nb) continue;
        const key = c.id < nid ? `${c.id}-${nid}` : `${nid}-${c.id}`;
        if (drawn.has(key)) continue;
        drawn.add(key);
        const hi = sel && (sel.id === c.id || sel.id === nid);
        lines.push(`<line x1="${c.x}" y1="${1000 - c.y}" x2="${nb.x}" y2="${1000 - nb.y}" stroke="${hi ? '#5ab4ff' : '#678da3'}" stroke-opacity="${hi ? '0.85' : '0.22'}" stroke-width="${hi ? 3.5 : 1.4}" />`);
      }
    }
    adjSvg = lines.join('');
  }

  const pwrColor = { ok: '#45c176', near: '#f3a83b', hard: '#f05454' };
  const lvColor = ['#64748b', '#38bdf8', '#22c55e', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444', '#ec4899', '#eab308', '#fb7185', '#f43f5e'];
  const dotsSvg = allTemplateCities.map(c => {
    const isVis = visibleSet.has(c.id);
    const isSel = sel && sel.id === c.id;
    const status = classifyCityPowerStatus(c.rec_power, squadPower);
    const fill = colorByPwr ? pwrColor[status] : (lvColor[c.lv] || '#5ab4ff');
    const r = 7 + c.lv * 1.65;
    const py = 1000 - c.y;
    const ring = c.nerfed_from
      ? `<circle cx="${c.x}" cy="${py}" r="${(r + 6).toFixed(1)}" fill="none" stroke="#f5b301" stroke-width="2.5" stroke-dasharray="4 3" />`
      : '';
    return `<g class="map-node" data-city-id="${c.id}" opacity="${isVis ? (isSel ? '1' : '0.88') : '0.16'}">
      ${ring}
      <circle cx="${c.x}" cy="${py}" r="${r.toFixed(1)}" fill="${fill}" stroke="${isSel ? '#ffffff' : '#0b131d'}" stroke-width="${isSel ? '4.5' : '1.4'}" />
      ${c.lv >= 5 || isSel || c.nerfed_from ? `<text x="${c.x}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="${c.lv >= 6 ? 11 : 9.5}" font-weight="800">${c.lv}</text>` : ''}
    </g>`;
  }).join('');

  let inspectorHtml = '<p class="subtle">No cities match this filter.</p>';
  if (sel) {
    const status = classifyCityPowerStatus(sel.rec_power, squadPower);
    const statusLabel = status === 'ok' ? 'Ready (Your squad meets rec.)' : status === 'near' ? 'Stretch (Within 25%)' : 'High Risk (Needs rally/buffs)';
    const adjChips = (sel.adj || []).map(nid => {
      const nb = byId.get(nid);
      if (!nb) return '';
      return `<button type="button" class="seg-btn" data-jump-city="${nb.id}">Lv.${nb.lv} ${esc(nb.name)}</button>`;
    }).join('');
    const nerfLine = sel.nerfed_from
      ? `<div class="stat"><span>V202612130146 HP Nerf</span><b class="pwr-near"><s>${fmtNum(sel.nerfed_from)}</s> → ${fmtNum(sel.hp)}</b></div>`
      : `<div class="stat"><span>Durability (HP)</span><b>${fmtNum(sel.hp)}</b></div>`;

    inspectorHtml = `
      <h3>${esc(sel.name)} <span class="q-badge q${Math.min(6, sel.lv)}">Lv.${sel.lv}</span></h3>
      <p class="subtle">ID <code>#${sel.id}</code> · Coords <strong>(${sel.x}, ${sel.y})</strong> · Zone ${sel.area} · ${sel.t === 1 ? 'Season 1' : 'Standard'}</p>
      <div class="stat"><span>vs Your Squad (${prof.squadPowerM}M)</span><b class="pwr-${status}">${esc(statusLabel)}</b></div>
      <div class="stat"><span>Recommended Power</span><b>${fmtNum(sel.rec_power)}</b></div>
      ${nerfLine}
      <div class="stat"><span>Territory Buff</span><b>${esc(sel.benefit)}</b></div>
      <div class="stat"><span>Max March / Defense</span><b>${sel.max_march} squads · Def ${fmtNum(sel.def_power || sel.rec_power)}</b></div>
      ${adjChips ? `<div style="margin-top:10px"><small style="display:block;margin-bottom:5px;color:var(--muted)">Connected Adjacent Cities (click to jump):</small><div class="pill-tabs" style="margin:0">${adjChips}</div></div>` : ''}
    `;
  }

  $('wm-map-shell').innerHTML = `
    <div class="map-stage">
      <svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}" aria-label="486 Mech Cities World Map">
        <rect x="0" y="0" width="1000" height="1000" fill="none" stroke="#678da3" stroke-opacity=".3" stroke-width="2" />
        <line x1="500" y1="0" x2="500" y2="1000" stroke="#678da3" stroke-opacity=".16" stroke-dasharray="8 8" />
        <line x1="0" y1="500" x2="1000" y2="500" stroke="#678da3" stroke-opacity=".16" stroke-dasharray="8 8" />
        <circle cx="500" cy="500" r="14" fill="none" stroke="#f5b301" stroke-opacity=".45" stroke-width="2" />
        ${adjSvg}
        ${dotsSvg}
      </svg>
      <div class="map-legend">
        <span><i style="background:#45c176"></i>Squad Ready</span>
        <span><i style="background:#f3a83b"></i>Within 25%</span>
        <span><i style="background:#f05454"></i>Under-Power</span>
        <span><i style="background:transparent;border:2px dashed #f5b301"></i>8 Nerfed Cities</span>
        <span>Showing ${visible.length} / ${allTemplateCities.length}</span>
      </div>
    </div>
    <div class="map-inspector">${inspectorHtml}</div>
  `;

  $('wm-map-shell').querySelectorAll('[data-city-id]').forEach(el => {
    el.addEventListener('click', () => {
      selectedCityId = Number(el.dataset.cityId);
      renderWorldMap();
      saveWorldState();
    });
  });
  $('wm-map-shell').querySelectorAll('[data-jump-city]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedCityId = Number(btn.dataset.jumpCity);
      renderWorldMap();
      saveWorldState();
    });
  });
}

function renderRadarCalc() {
  const pax = Math.max(1, Math.min(100, Math.round(Number($('dig-pax').value) || 1)));
  $('dig-pax').value = String(pax);
  const mult = digSpeedMultiplier(pax);
  $('dig-out').textContent = `${pax} participant${pax === 1 ? '' : 's'} → ${mult.toLocaleString('en-US')}× speed (${(mult / 100).toFixed(2)}× of 10-player baseline)`;
}

function renderCityGroups() {
  const season = $('mc-season').value;
  const kind = $('mc-kind').value;
  const nerfedOnly = $('mc-nerfed').checked;
  const groups = filterCityGroups(DATA.mech_cities.city_groups, { season, kind, nerfedOnly });
  const totalCities = groups.reduce((acc, g) => acc + g.count, 0);
  $('mc-count').textContent = `${groups.length} group(s) · ${totalCities} map city entries`;
  $('mc-groups').innerHTML = groups.map(g => {
    let hpCell = g.hp.toLocaleString('en-US');
    if (g.nerfed_from_hp) {
      const dropPct = Math.round(((g.nerfed_from_hp - g.hp) / g.nerfed_from_hp) * 100);
      hpCell = `<s>${g.nerfed_from_hp.toLocaleString('en-US')}</s> → <strong>${g.hp.toLocaleString('en-US')}</strong> <small>(-${dropPct}% in V202612130146)</small>`;
    }
    return `<tr>
      <th scope="row">${esc(g.season_label)}</th>
      <td>Lv.${g.level}</td>
      <td>${esc(g.name)}</td>
      <td>${g.is_stronghold ? 'Stronghold' : 'City'}</td>
      <td>${g.count}</td>
      <td>${hpCell}</td>
      <td><code>${esc((g.sample_ids || []).join(', '))}</code></td>
    </tr>`;
  }).join('') || '<tr><td colspan="7">No city groups match these filters.</td></tr>';
}

function formatServerList(servers) {
  if (!servers || !servers.length) return '—';
  const sorted = [...servers].sort((a, b) => a - b);
  return sorted.map(n => `S${n}`).join(', ');
}

function renderServerLookup() {
  const sid = Math.max(1, Math.floor(Number($('server-id').value) || 1));
  const seasonMatches = lookupServerSeasons(MATCHMAKING, sid);
  const goldMatches = lookupGoldLeague(MATCHMAKING, sid);

  let html = '';
  if (!seasonMatches.length && !goldMatches.length) {
    html = `<p class="subtle">Server S${sid} was not found in any configured <code>WorldSeason</code> bracket or <code>AllianceGoldLeague</code> pool.</p>`;
  } else {
    html += seasonMatches.map(({ seasonRow: s, group }) => `
      <div class="stat" style="display:block;padding:12px;margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          <strong>World Season #${s.id} · Season ${s.season} (Template ${s.season_template}, Milestone ${s.milestone})</strong>
          ${s.is_new_in_live ? '<span style="color:var(--accent,#5ab4ff);font-weight:700">New in V202612130146</span>' : ''}
        </div>
        <div class="subtle" style="margin-bottom:4px">Matched bracket group (${group.length} servers): <strong>${esc(formatServerList(group))}</strong></div>
        <div class="subtle" style="margin-bottom:4px">Match: ${esc(s.match_time)} · Prepare: ${esc(s.prepare_time)} · Start: ${esc(s.start_time)} · End: ${esc(s.end_time)} · Extra: ${esc(s.extra_time)}</div>
        <div class="subtle">Battle days: ${esc(s.battle_days)} · Capitol attack day: ${esc(s.capitol_attack_day)} · Daily war decl cap: ${s.declare_war_daily_max} · City cap: ${s.city_occupy_total} · Stronghold daily/total: ${s.stronghold_occupy_daily}/${s.stronghold_occupy_total}</div>
      </div>
    `).join('');

    html += goldMatches.map(g => `
      <div class="stat" style="display:block;padding:12px;margin-bottom:10px">
        <strong>Alliance Gold League Group #${g.id} · Season ${g.season}</strong>
        <div class="subtle" style="margin-top:4px">Pool (${g.servers.length} servers): ${esc(formatServerList(g.servers))}</div>
        <div class="subtle" style="margin-top:4px">Silver seeds: [${(g.silver_sorting || []).join(', ')}] · Gold seeds: [${(g.gold_sorting || []).join(', ')}] · Diamond seeds: [${(g.diamond_sorting || []).join(', ')}]</div>
      </div>
    `).join('');
  }
  $('server-lookup-out').innerHTML = html;
}

function renderPool() {
  const poolId = Number($('pool-select').value);
  const tickets = Math.max(1, Math.min(10000, Math.floor(Number($('pool-tickets').value) || 1)));
  $('pool-tickets').value = String(tickets);
  const pool = DATA.recruitment.pools.find(p => p.id === poolId) || DATA.recruitment.pools[0];

  $('pool-meta').innerHTML = `
    <div class="stat"><span>Cost item</span><b>${esc(pool.cost_item)}</b></div>
    <div class="stat"><span>Pity guarantee</span><b>${pool.pity_repeat} pulls (first circle: ${pool.pity_first})</b></div>
    <div class="stat"><span>Free pull cooldown</span><b>${esc(fmtDur(pool.free_cooldown_sec))}</b></div>
    ${pool.featured_heroes.length ? `<div class="stat"><span>Featured heroes</span><b>${pool.featured_heroes.map(h => esc(h.name)).join(', ')}</b></div>` : ''}
  `;

  if (pool.normal_quality_summary) {
    $('pool-summary').hidden = false;
    $('pool-summary').innerHTML = `<p class="subtle">Pool ${pool.normal_pool_no} contains ${pool.normal_entry_count} entries (total weight ${pool.normal_total_weight.toLocaleString('en-US')}). Quality totals: ${pool.normal_quality_summary.map(q => `Q${q.quality}: ${q.entries} entries (${q.pct.toFixed(2)}%)`).join(' · ')}</p>`;
  } else {
    $('pool-summary').hidden = true;
  }

  $('pool-normal-rows').innerHTML = pool.normal_drops.map(d => {
    const chance = pullSuccessChance(d.pct, tickets);
    return `<tr>
      <th scope="row">${esc(d.name)} ×${d.count}${d.is_new ? ' <small>(New)</small>' : ''}</th>
      <td>Q${d.quality}</td>
      <td>${d.pct.toFixed(3)}%</td>
      <td>${chance.toFixed(2)}%</td>
    </tr>`;
  }).join('');

  $('pool-pity-rows').innerHTML = pool.pity_drops.map(d => `<tr>
    <th scope="row">${esc(d.name)} ×${d.count}</th>
    <td>${d.pct.toFixed(2)}%</td>
  </tr>`).join('');
}

function handleHashCity() {
  const m = location.hash.match(/^#city-(\d+)$/);
  if (!m || !WMAP) return;
  const target = WMAP.cities.find(c => c.id === Number(m[1]));
  if (target) {
    $('wm-template').value = String(target.t);
    $('wm-level').value = '0';
    $('wm-nerfed-only').checked = false;
    $('wm-search').value = '';
    selectedCityId = target.id;
    renderWorldMap();
  }
}

async function init() {
  try {
    const [resWorld, resMatch, resMap, icons] = await Promise.all([
      fetch('../data/world_systems.json'),
      fetch('../data/world_matchmaking.json'),
      fetch('../data/world_maps.json'),
      loadItemIcons('../'),
    ]);
    if (!resWorld.ok) throw new Error(`HTTP ${resWorld.status}`);
    if (!resMatch.ok) throw new Error(`HTTP ${resMatch.status}`);
    DATA = await resWorld.json();
    MATCHMAKING = await resMatch.json();
    WMAP = resMap.ok ? await resMap.json() : null;
    ICONS = icons;

    const capDefs = DATA.capitol.benefit_defs;
    $('cap-titles').innerHTML = DATA.capitol.titles.map(t => {
      const ico = t.icon ? `<img class="inline-ico" src="../assets/world/capitol/${esc(t.icon)}" width="28" height="28" alt="" loading="lazy">` : '';
      return `<tr>
        <th scope="row">${ico}${esc(t.name)}</th>
        <td>${esc(t.scope)}</td>
        <td>${t.benefits.map(b => esc(fmtCapBenefit(capDefs, b))).join(', ') || esc(t.buff_desc || '—')}</td>
      </tr>`;
    }).join('');
    $('cap-decrees').innerHTML = DATA.capitol.decrees.map(d => {
      const ico = d.icon ? `<img class="inline-ico" src="../assets/world/capitol/${esc(d.icon)}" width="28" height="28" alt="" loading="lazy">` : '';
      return `<tr>
        <th scope="row">${ico}${esc(d.name)}</th>
        <td>${esc(d.desc)}</td>
        <td>${d.duration_sec ? esc(fmtDur(d.duration_sec)) : 'Instant'}</td>
        <td>${d.cooldown_sec ? esc(fmtDur(d.cooldown_sec)) : '—'}</td>
      </tr>`;
    }).join('');

    $('mech-levels').innerHTML = DATA.mech_cities.levels.map(m => `<tr>
      <th scope="row">${esc(m.season_label)} · Lv.${m.level}</th>
      <td>Day ${m.open_day}</td>
      <td>${m.map_city_count}</td>
      <td>${m.recommend_power.toLocaleString('en-US')}</td>
      <td>${Math.round(m.soldier_death_rate * 100)}%</td>
      <td>${m.rally_limit}</td>
      <td>${m.alliance_reward_count}× ${esc(m.alliance_reward_item || '')} (Cross: ${m.cross_reward_count})</td>
    </tr>`).join('');

    if (WMAP && $('wm-guards')) {
      $('wm-guards').innerHTML = (WMAP.guard_profiles || []).map(g => `<tr>
        <th scope="row">${g.group}</th>
        <td>${esc(g.sample_monster)}</td>
        <td>${g.squads}</td>
        <td>${fmtNum(g.total_hp)}</td>
        <td>${g.virus_num || 0}</td>
        <td>${fmtCompact(g.min_rec_power)}–${fmtCompact(g.max_rec_power)}</td>
      </tr>`).join('');
    }

    $('radar-levels').innerHTML = DATA.radar.levels.map(r => `<tr>
      <th scope="row">Lv.${r.level}</th>
      <td>${r.need_task_count.toLocaleString('en-US')}</td>
      <td>${r.refresh_task_count}</td>
      <td>${r.storage_limit}</td>
      <td>${r.show_task_count}</td>
      <td>+${Math.round((r.basic_resource_eff - 1) * 100)}%</td>
      <td>${r.min_dist}–${r.max_dist}</td>
    </tr>`).join('');
    $('radar-challenge').textContent = `Radar Challenge Lv.1–${DATA.radar.challenge_levels.length} maps 1:1 to Base Lv.1–${DATA.radar.challenge_levels[DATA.radar.challenge_levels.length - 1].base_level}. Client bundles ${DATA.radar.task_summary.total_tasks.toLocaleString('en-US')} task templates (${DATA.radar.task_summary.assistable_tasks} assistable).`;

    $('pool-select').innerHTML = DATA.recruitment.pools.map(p => `<option value="${p.id}">${esc(p.name)} — ${esc(p.stage_note)}</option>`).join('');

    $('ws-all-rows').innerHTML = MATCHMAKING.world_seasons.map(s => `<tr>
      <th scope="row">#${s.id}${s.is_new_in_live ? ' <small>(New)</small>' : ''}</th>
      <td>S${s.season} / T${s.season_template}</td>
      <td>${s.milestone}</td>
      <td>${esc(formatServerList(s.all_servers))}</td>
      <td>${esc(s.match_time.slice(0, 10))}</td>
      <td>${esc(s.start_time.slice(0, 10))} → ${esc(s.end_time.slice(0, 10))}</td>
      <td>${s.declare_war_daily_max} / ${s.city_occupy_total} / ${s.stronghold_occupy_daily}-${s.stronghold_occupy_total}</td>
    </tr>`).join('');

    $('gl-all-rows').innerHTML = MATCHMAKING.alliance_gold_league.map(g => `<tr>
      <th scope="row">#${g.id}</th>
      <td>Season ${g.season}</td>
      <td>${g.servers.length}</td>
      <td>${esc(formatServerList(g.servers))}</td>
      <td>S:[${(g.silver_sorting || []).slice(0, 4).join(',')}…] G:[${(g.gold_sorting || []).slice(0, 4).join(',')}…] D:[${(g.diamond_sorting || []).slice(0, 4).join(',')}…]</td>
    </tr>`).join('');

    $('zsr-rows').innerHTML = MATCHMAKING.zone_season_rewards.map(z => `<tr>
      <th scope="row">${z.min_rank === z.max_rank ? `#${z.min_rank}` : `#${z.min_rank}–${z.max_rank}`}</th>
      <td>${rewardChipsHtml(z.rewards, ICONS, '../', 8)}</td>
    </tr>`).join('');

    // Restore saved state
    const saved = loadPageState('world', {});
    if (saved.wmTemplate !== undefined) $('wm-template').value = saved.wmTemplate;
    if (saved.wmLevel !== undefined) $('wm-level').value = saved.wmLevel;
    if (saved.wmZoom !== undefined) $('wm-zoom').value = saved.wmZoom;
    if (saved.wmNerfed !== undefined) $('wm-nerfed-only').checked = Boolean(saved.wmNerfed);
    if (saved.wmShowAdj !== undefined) $('wm-show-adj').checked = Boolean(saved.wmShowAdj);
    if (saved.wmColorPwr !== undefined) $('wm-color-pwr').checked = Boolean(saved.wmColorPwr);
    if (saved.mcSeason !== undefined) $('mc-season').value = saved.mcSeason;
    if (saved.mcKind !== undefined) $('mc-kind').value = saved.mcKind;
    if (saved.mcNerfed !== undefined) $('mc-nerfed').checked = Boolean(saved.mcNerfed);
    if (saved.digPax !== undefined) $('dig-pax').value = saved.digPax;
    if (saved.poolSelect !== undefined) $('pool-select').value = saved.poolSelect;
    if (saved.poolTickets !== undefined) $('pool-tickets').value = saved.poolTickets;
    if (saved.serverId !== undefined) $('server-id').value = saved.serverId;
    if (saved.selectedCityId) selectedCityId = Number(saved.selectedCityId);

    for (const id of ['wm-template', 'wm-level', 'wm-zoom', 'wm-nerfed-only', 'wm-show-adj', 'wm-color-pwr']) {
      $(id).addEventListener('change', () => { renderWorldMap(); saveWorldState(); });
    }
    $('wm-search').addEventListener('input', renderWorldMap);

    $('mc-season').addEventListener('change', () => { renderCityGroups(); saveWorldState(); });
    $('mc-kind').addEventListener('change', () => { renderCityGroups(); saveWorldState(); });
    $('mc-nerfed').addEventListener('change', () => { renderCityGroups(); saveWorldState(); });
    $('dig-pax').addEventListener('input', () => { renderRadarCalc(); saveWorldState(); });
    $('pool-select').addEventListener('change', () => { renderPool(); saveWorldState(); });
    $('pool-tickets').addEventListener('input', () => { renderPool(); saveWorldState(); });
    $('server-id').addEventListener('input', () => { renderServerLookup(); saveWorldState(); });
    for (const btn of document.querySelectorAll('.server-preset')) {
      btn.addEventListener('click', () => {
        $('server-id').value = btn.dataset.server;
        renderServerLookup();
        saveWorldState();
      });
    }

    onProfileChange(() => renderWorldMap());
    window.addEventListener('hashchange', handleHashCity);

    renderWorldMap();
    handleHashCity();
    renderCityGroups();
    renderRadarCalc();
    renderPool();
    renderServerLookup();

    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load world tables: ${err.message}`;
  }
}

init();
