import { filterMonsters, filterRallies, filterSiegeByStage } from './model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;

function fmtRewards(list) {
  return (list || []).map(r => `${esc(r.name)} ×${Number(r.count || 0).toLocaleString('en-US')}`).join(', ');
}

function renderMonsters() {
  const category = $('mon-cat').value;
  const minLevel = Number($('mon-min').value) || 0;
  const maxLevel = Number($('mon-max').value) || 999;
  const query = $('mon-q').value;
  const matches = filterMonsters(DATA.monsters, { category, minLevel, maxLevel, query });
  $('mon-count').textContent = `${matches.length.toLocaleString('en-US')} of ${DATA.monsters.length.toLocaleString('en-US')} monsters`;
  $('mon-rows').innerHTML = matches.slice(0, 120).map(m => {
    const thumb = m.portrait ? `<img class="mob-thumb" src="../assets/pve/${esc(m.portrait)}" width="36" height="36" alt="" loading="lazy">` : '';
    const rw = fmtRewards(m.rewards);
    const fr = fmtRewards(m.first_rewards);
    const rewardHtml = [rw ? `Drop: ${rw}` : '', fr ? `First kill: ${fr}` : ''].filter(Boolean).join('<br>') || '—';
    return `<tr>
      <th scope="row"><span class="mob-cell">${thumb}<span>${esc(m.name)}</span></span></th>
      <td>${esc(m.category)}</td>
      <td>${m.level}</td>
      <td>${m.stamina}</td>
      <td>${Number(m.rec_power || 0).toLocaleString('en-US')}</td>
      <td>${rewardHtml}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="6">No monsters match these filters.</td></tr>';
  $('mon-cap').hidden = matches.length <= 120;
}

function renderRallies() {
  const category = $('ral-cat').value;
  const maxHq = Number($('ral-hq').value) || 999;
  const minLevel = Number($('ral-min').value) || 0;
  const maxLevel = Number($('ral-max').value) || 999;
  const query = $('ral-q').value;
  const matches = filterRallies(DATA.rallies, { category, maxHq, minLevel, maxLevel, query });
  $('ral-count').textContent = `${matches.length.toLocaleString('en-US')} of ${DATA.rallies.length.toLocaleString('en-US')} rally targets`;
  $('ral-rows').innerHTML = matches.slice(0, 120).map(r => {
    const thumb = r.portrait ? `<img class="mob-thumb" src="../assets/pve/${esc(r.portrait)}" width="36" height="36" alt="" loading="lazy">` : '';
    const rw = fmtRewards(r.rewards);
    const jw = fmtRewards(r.join_rewards);
    const rewardHtml = [rw ? `Rally: ${rw}` : '', jw ? `Joiner: ${jw}` : ''].filter(Boolean).join('<br>') || '—';
    return `<tr>
      <th scope="row"><span class="mob-cell">${thumb}<span>${esc(r.name)}</span></span></th>
      <td>${esc(r.category)}</td>
      <td>${r.level}</td>
      <td>${r.need_hq ? `HQ ${r.need_hq}` : '—'}</td>
      <td>${r.stamina}</td>
      <td>${Number(r.rec_power || 0).toLocaleString('en-US')}</td>
      <td>${rewardHtml}</td>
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
    <td>${fmtRewards(a.rewards) || '—'}</td>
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
    <td>${fmtRewards(r.rewards) || '—'}</td>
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
    const res = await fetch('../data/pve_systems.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();

    const monCats = [...new Set(DATA.monsters.map(m => m.category))].sort();
    $('mon-cat').innerHTML = `<option value="all">All categories (${DATA.monsters.length})</option>`
      + monCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    const ralCats = [...new Set(DATA.rallies.map(r => r.category))].sort();
    $('ral-cat').innerHTML = `<option value="all">All categories (${DATA.rallies.length})</option>`
      + ralCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    $('dawn-rows').innerHTML = DATA.dawn_break.map(d => `<tr>
      <th scope="row">${d.id}</th>
      <td>${d.min_time}–${d.max_time} min</td>
      <td>${d.max_soldier.toLocaleString('en-US')}</td>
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

    $('mon-cat').addEventListener('change', renderMonsters);
    $('mon-min').addEventListener('input', renderMonsters);
    $('mon-max').addEventListener('input', renderMonsters);
    $('mon-q').addEventListener('input', renderMonsters);

    $('ral-cat').addEventListener('change', renderRallies);
    $('ral-hq').addEventListener('input', renderRallies);
    $('ral-min').addEventListener('input', renderRallies);
    $('ral-max').addEventListener('input', renderRallies);
    $('ral-q').addEventListener('input', renderRallies);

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
