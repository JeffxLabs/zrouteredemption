import { exclusiveLevelCost, strengthenCost, honorWallCost } from './exclusive_model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;
let selectedHeroId = null;

function levelOptions(max, selected, zeroLabel = '0') {
  let out = `<option value="0"${selected === 0 ? ' selected' : ''}>${esc(zeroLabel)}</option>`;
  for (let i = 1; i <= max; i++) {
    out += `<option value="${i}"${i === selected ? ' selected' : ''}>Lv.${i}</option>`;
  }
  return out;
}

function renderHeroPicker() {
  $('hero-picker').innerHTML = DATA.exclusive_weapons.map(w => {
    const active = w.hero_id === selectedHeroId;
    return `<button type="button" class="hero-card" data-hero="${w.hero_id}" aria-pressed="${active}">
      <img src="${esc(w.head)}" width="44" height="44" alt="">
      <img src="${esc(w.weapon_art)}" width="40" height="40" alt="">
      <span><strong>${esc(w.hero_name)}</strong><small>${esc(w.faction)} · ${esc(w.role)}</small></span>
    </button>`;
  }).join('');
}

function formatBenefit(def, val) {
  if (!def) return String(val);
  if (def.param_type === 1) return `+${(Math.round(val * 10000) / 100)}%`;
  return `+${Number(val).toLocaleString('en-US')}`;
}

function renderExclusive() {
  const w = DATA.exclusive_weapons.find(x => x.hero_id === selectedHeroId) || DATA.exclusive_weapons[0];
  if (!w) return;
  selectedHeroId = w.hero_id;
  const fromLv = Number($('ex-from').value);
  let toLv = Number($('ex-to').value);
  if (toLv < fromLv) { toLv = fromLv; $('ex-to').value = String(toLv); }
  const res = exclusiveLevelCost(DATA, w, fromLv, toLv);

  $('ex-summary').innerHTML = `
    <div><img src="${esc(w.weapon_art)}" alt=""><span>${esc(w.shard_name)} (unlock)<strong>${res.unlockShards.toLocaleString('en-US')}</strong></span></div>
    <div><img src="../assets/heroes/ui/weapon_frame.webp" alt=""><span>${esc(w.shard_name)} / ${esc(w.universal_shard_name)} (upgrade)<strong>${res.upgradeShards.toLocaleString('en-US')}</strong></span></div>
  `;
  $('ex-total-line').innerHTML = `<strong>Total shards needed:</strong> ${res.totalShards.toLocaleString('en-US')} · Skill cap at target: ${res.toRow ? `Lv.${res.toRow.skill_max_level}` : 'Locked'}`;

  $('ex-stats').innerHTML = res.toRow
    ? res.toRow.benefits.map(b => {
      const def = DATA.benefit_defs[String(b.type)];
      return `<div class="stat"><span>${esc(def?.name || b.type)}</span><b>${esc(formatBenefit(def, b.value))}</b></div>`;
    }).join('')
    : '<p class="subtle">Unlock at Lv.1 with 50 matching shards to activate stats.</p>';

  const skills = w.exclusive_gear?.skills || [];
  const upgraded = w.exclusive_gear?.upgraded_skills || [];
  $('ex-skills').innerHTML = [
    ...skills.map(s => `<div class="stat"><span><strong>${esc(s.name)}</strong> (Lv.${s.unlock_level})</span><small>${esc(s.description)}</small></div>`),
    ...upgraded.map(s => `<div class="stat"><span><strong>${esc(s.name)}</strong> (Lv.${s.unlock_level} upgrade)</span><small>${esc(s.at_max)}</small></div>`),
  ].join('');
}

function renderStrengthen() {
  const trackType = Number($('str-track').value);
  const fromLv = Math.max(0, Math.min(300, Number($('str-from').value) || 0));
  const toLv = Math.max(fromLv, Math.min(300, Number($('str-to').value) || 0));
  $('str-from').value = String(fromLv);
  $('str-to').value = String(toLv);
  const res = strengthenCost(DATA, trackType, fromLv, toLv);
  const reqs = [
    res.reqAtk ? `ATK Lv.${res.reqAtk}` : '',
    res.reqHp ? `HP Lv.${res.reqHp}` : '',
    res.reqDef ? `DEF Lv.${res.reqDef}` : '',
  ].filter(Boolean);
  $('str-out').innerHTML = `
    <div class="stat"><span>Track</span><b>${esc(res.track.benefit_name)} (Lv.${res.fromLv} → Lv.${res.toLv})</b></div>
    <div class="stat"><span>Shards needed</span><b>${res.shards.toLocaleString('en-US')}</b></div>
    <div class="stat"><span>All-heroes gain (target total)</span><b>+${res.allGain.toLocaleString('en-US')} (+${res.allAtTarget.toLocaleString('en-US')})</b></div>
    <div class="stat"><span>Weapon-owner gain (target total)</span><b>+${res.ownerGain.toLocaleString('en-US')} (+${res.ownerAtTarget.toLocaleString('en-US')})</b></div>
    <div class="stat"><span>Target prerequisites</span><b>${reqs.length ? esc(reqs.join(', ')) : 'None'}</b></div>
  `;
}

function renderHonor() {
  const q = Number($('hw-quality').value);
  const extra = $('hw-extra').checked && q === 5;
  $('hw-extra').disabled = q !== 5;
  const fromLv = Math.max(0, Math.min(600, Number($('hw-from').value) || 0));
  const toLv = Math.max(fromLv, Math.min(600, Number($('hw-to').value) || 0));
  $('hw-from').value = String(fromLv);
  $('hw-to').value = String(toLv);
  const res = honorWallCost(DATA, q, extra, fromLv, toLv);
  $('hw-out').innerHTML = `
    <div class="stat"><span>Hero HP bonus</span><b>+${res.fromHp.toLocaleString('en-US')} → +${res.toHp.toLocaleString('en-US')} (+${res.hpGain.toLocaleString('en-US')})</b></div>
    <div class="stat"><span>Shards needed</span><b>${res.shards.toLocaleString('en-US')}</b></div>
    <div class="stat"><span>HP gained per shard</span><b>${res.hpPerShard.toLocaleString('en-US')}</b></div>
  `;
}

async function init() {
  try {
    const res = await fetch('../data/exclusive_honor.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    selectedHeroId = DATA.exclusive_weapons[0]?.hero_id || 30006;

    $('ex-from').innerHTML = levelOptions(30, 0, 'Locked (0)');
    $('ex-to').innerHTML = levelOptions(30, 30, 'Locked (0)');
    $('str-track').innerHTML = DATA.exclusive_strengthen.tracks.map(t => `<option value="${t.type}">${esc(t.benefit_name)}</option>`).join('');

    // Honor wall bracket summary
    const brackets = [[1, 100], [101, 200], [201, 300], [301, 600]];
    $('hw-brackets').innerHTML = brackets.map(([a, b]) => {
      const r0 = DATA.honor_wall.rows[a - 1];
      const r1 = DATA.honor_wall.rows[b - 1];
      const cStd = honorWallCost(DATA, 5, false, a - 1, b).shards;
      const cExt = honorWallCost(DATA, 5, true, a - 1, b).shards;
      return `<tr>
        <th scope="row">Lv.${a}–${b}</th>
        <td>${r0[1]} (${r0[2]})</td>
        <td>${cStd.toLocaleString('en-US')} (${cExt.toLocaleString('en-US')})</td>
        <td>+${(r1[3] - (a > 1 ? DATA.honor_wall.rows[a - 2][3] : 0)).toLocaleString('en-US')}</td>
        <td>+${(r1[4] - (a > 1 ? DATA.honor_wall.rows[a - 2][4] : 0)).toLocaleString('en-US')}</td>
        <td>+${(r1[5] - (a > 1 ? DATA.honor_wall.rows[a - 2][5] : 0)).toLocaleString('en-US')}</td>
      </tr>`;
    }).join('');

    $('hero-picker').addEventListener('click', e => {
      const btn = e.target.closest('[data-hero]');
      if (!btn) return;
      selectedHeroId = Number(btn.dataset.hero);
      renderHeroPicker();
      renderExclusive();
    });
    $('ex-from').addEventListener('change', renderExclusive);
    $('ex-to').addEventListener('change', renderExclusive);
    for (const id of ['str-track', 'str-from', 'str-to']) $(id).addEventListener('input', renderStrengthen);
    for (const id of ['hw-quality', 'hw-extra', 'hw-from', 'hw-to']) $(id).addEventListener('input', renderHonor);
    document.querySelectorAll('[data-hw-preset]').forEach(btn => btn.addEventListener('click', () => {
      $('hw-to').value = btn.dataset.hwPreset;
      renderHonor();
    }));

    renderHeroPicker();
    renderExclusive();
    renderStrengthen();
    renderHonor();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load exclusive gear data: ${err.message}`;
  }
}

init();
