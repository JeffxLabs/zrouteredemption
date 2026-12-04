import { digSpeedMultiplier, pullSuccessChance } from './model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;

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
    const res = await fetch('../data/world_systems.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();

    const capDefs = DATA.capitol.benefit_defs;
    $('cap-titles').innerHTML = DATA.capitol.titles.map(t => `<tr>
      <th scope="row">${esc(t.name)}</th>
      <td>${esc(t.scope)}</td>
      <td>${t.benefits.map(b => esc(fmtCapBenefit(capDefs, b))).join(', ') || esc(t.buff_desc || '—')}</td>
    </tr>`).join('');
    $('cap-decrees').innerHTML = DATA.capitol.decrees.map(d => `<tr>
      <th scope="row">${esc(d.name)}</th>
      <td>${esc(d.desc)}</td>
      <td>${d.duration_sec ? esc(fmtDur(d.duration_sec)) : 'Instant'}</td>
      <td>${d.cooldown_sec ? esc(fmtDur(d.cooldown_sec)) : '—'}</td>
    </tr>`).join('');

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

    $('dig-pax').addEventListener('input', renderRadarCalc);
    $('pool-select').addEventListener('change', renderPool);
    $('pool-tickets').addEventListener('input', renderPool);

    renderRadarCalc();
    renderPool();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load world systems data: ${err.message}`;
  }
}

init();
