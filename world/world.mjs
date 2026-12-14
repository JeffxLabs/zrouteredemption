import { loadItemIcons, rewardChipsHtml } from '../assets/tool-kit.mjs';
import { digSpeedMultiplier, pullSuccessChance, filterCityGroups, lookupServerSeasons, lookupGoldLeague } from './model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;
let MATCHMAKING = null;
let ICONS = {};

function fmtDur(sec) {
  return window.ZR?.duration ? window.ZR.duration(sec) : `${Math.round(sec)}s`;
}

function fmtCapBenefit(defs, b) {
  const def = defs[String(b.type)];
  if (def?.param_type === 1) return `${def.name} +${Math.round(b.value * 10000) / 100}%`;
  return `${def?.name || b.type} +${b.value}`;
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

async function init() {
  try {
    const [resWorld, resMatch, icons] = await Promise.all([
      fetch('../data/world_systems.json'),
      fetch('../data/world_matchmaking.json'),
      loadItemIcons('../'),
    ]);
    if (!resWorld.ok) throw new Error(`HTTP ${resWorld.status}`);
    if (!resMatch.ok) throw new Error(`HTTP ${resMatch.status}`);
    DATA = await resWorld.json();
    MATCHMAKING = await resMatch.json();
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

    $('mc-season').addEventListener('change', renderCityGroups);
    $('mc-kind').addEventListener('change', renderCityGroups);
    $('mc-nerfed').addEventListener('change', renderCityGroups);
    $('dig-pax').addEventListener('input', renderRadarCalc);
    $('pool-select').addEventListener('change', renderPool);
    $('pool-tickets').addEventListener('input', renderPool);
    $('server-id').addEventListener('input', renderServerLookup);
    for (const btn of document.querySelectorAll('.server-preset')) {
      btn.addEventListener('click', () => {
        $('server-id').value = btn.dataset.server;
        renderServerLookup();
      });
    }

    renderCityGroups();
    renderRadarCalc();
    renderPool();
    renderServerLookup();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load world systems data: ${err.message}`;
  }
}

init();
