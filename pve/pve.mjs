import { esc, fmtNum, fmtCompact, loadItemIcons, rewardChipsHtml } from '../assets/tool-kit.mjs';
import { filterMonsters, filterRallies, filterSiegeByStage, scorePveEfficiency } from './model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let ICONS = {};

function sortTargets(list, mode, myPower) {
  const arr = [...list];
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

function renderRallies() {
  const category = $('ral-cat').value;
  const maxHq = Number($('ral-hq').value) || 999;
  const minLevel = Number($('ral-min').value) || 0;
  const maxLevel = Number($('ral-max').value) || 999;
  const query = $('ral-q').value;
  const myPower = Number($('my-power').value) || 0;
  const sortMode = $('pve-sort').value;

  const matches = sortTargets(
    filterRallies(DATA.rallies, { category, maxHq, minLevel, maxLevel, query }),
    sortMode,
    myPower
  );
  $('ral-count').textContent = `${fmtNum(matches.length)} of ${fmtNum(DATA.rallies.length)} rally targets`;
  $('ral-rows').innerHTML = matches.slice(0, 120).map(r => {
    const thumb = r.portrait ? `<img class="mob-thumb" src="../assets/pve/${esc(r.portrait)}" width="36" height="36" alt="" loading="lazy">` : '';
    const eff = scorePveEfficiency(r, myPower);
    const rwHtml = r.rewards?.length ? rewardChipsHtml(r.rewards, ICONS, '../', 6) : '';
    const jwHtml = r.join_rewards?.length ? `<div><small>Joiner:</small>${rewardChipsHtml(r.join_rewards, ICONS, '../', 4)}</div>` : '';
    return `<tr>
      <th scope="row"><span class="mob-cell">${thumb}<span>${esc(r.name)}</span></span></th>
      <td>${esc(r.category)}</td>
      <td>${r.level}</td>
      <td>${r.need_hq ? `HQ ${r.need_hq}` : '—'}</td>
      <td>${r.stamina}</td>
      <td>${powerCellHtml(r.rec_power, eff.powerStatus)}</td>
      <td>${rwHtml || jwHtml ? `${rwHtml}${jwHtml}` : '—'}</td>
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

async function init() {
  try {
    const [res, icons] = await Promise.all([
      fetch('../data/pve_systems.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    ICONS = icons;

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

    for (const id of ['my-power', 'pve-sort']) {
      $(id).addEventListener('input', () => { renderMonsters(); renderRallies(); });
      $(id).addEventListener('change', () => { renderMonsters(); renderRallies(); });
    }
    for (const id of ['mon-cat', 'mon-min', 'mon-max', 'mon-q']) {
      $(id).addEventListener('input', renderMonsters);
      $(id).addEventListener('change', renderMonsters);
    }
    for (const id of ['ral-cat', 'ral-hq', 'ral-min', 'ral-max', 'ral-q']) {
      $(id).addEventListener('input', renderRallies);
      $(id).addEventListener('change', renderRallies);
    }

    $('abyss-grp').addEventListener('change', renderAbyss);
    $('siege-stage').addEventListener('change', renderSiege);
    $('queen-grp').addEventListener('change', renderQueen);

    renderMonsters();
    renderRallies();
    renderAbyss();
    renderSiege();
    renderQueen();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load PvE data: ${err.message}`;
  }
}

init();
