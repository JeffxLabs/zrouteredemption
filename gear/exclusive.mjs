import { esc, fmtNum, fmtDur, progressBarHtml } from '../assets/tool-kit.mjs';
import { loadPageState, savePageState } from '../assets/profile-store.mjs';
import { exclusiveLevelCost, strengthenCost, honorWallCost } from './exclusive_model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let DEEP = null;
let selectedHeroId = null;

function levelOptions(max, selected, zeroLabel = '0') {
  let out = `<option value="0"${selected === 0 ? ' selected' : ''}>${esc(zeroLabel)}</option>`;
  for (let i = 1; i <= max; i++) {
    out += `<option value="${i}"${i === selected ? ' selected' : ''}>Lv.${i}</option>`;
  }
  return out;
}

function saveExState() {
  savePageState('exclusive', {
    selectedHeroId,
    exFrom: $('ex-from').value,
    exTo: $('ex-to').value,
    strTrack: $('str-track').value,
    strFrom: $('str-from').value,
    strTo: $('str-to').value,
    hwQuality: $('hw-quality').value,
    hwExtra: $('hw-extra').checked,
    hwFrom: $('hw-from').value,
    hwTo: $('hw-to').value,
  });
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
  const cumTarget = exclusiveLevelCost(DATA, w, 0, toLv);
  const full30 = exclusiveLevelCost(DATA, w, 0, 30);

  if ($('ex-progress')) {
    $('ex-progress').innerHTML = progressBarHtml(
      cumTarget.totalShards,
      full30.totalShards || 2880,
      `Target Lv.${toLv} cumulative shards`
    );
  }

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

function renderUnreleasedIntel() {
  const box = $('unrel-content');
  if (!box || !DEEP?.unreleased_and_previews) return;
  const u = DEEP.unreleased_and_previews;
  const aria = u.ur_aria_promotion;
  const toxina = u.ur_toxina_promotion;
  const dinki = u.pet_dog_dinki;
  const nora = u.nora_awakening;
  const upcomingEw = u.upcoming_exclusive_weapons || [];

  box.innerHTML = `
    ${upcomingEw.length ? `<h3>Upcoming Exclusive Weapons (Stubbed in Live Client)</h3>
    <div class="intel-grid">
      ${upcomingEw.map(w => `
        <div class="intel-card">
          <img src="../${esc(w.head_icon)}" alt="${esc(w.hero_name)}" loading="lazy">
          <div>
            <strong>${esc(w.hero_name)} (${esc(w.army_type)})</strong>
            <div class="subtle">${esc(w.item_name)}</div>
            <small><code>${esc(w.item_id)}</code></small>
          </div>
        </div>
      `).join('')}
    </div>` : ''}
    <div class="workgrid" style="margin-top:14px">
      <div class="formula-card">
        <h3>SSR → UR Promotions</h3>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
          <img src="../${esc(aria.ssr_head)}" width="44" height="44" alt="SSR Aria" style="border-radius:8px">
          <span>→</span>
          <img src="../${esc(aria.ur_head)}" width="48" height="48" alt="UR Aria" style="border-radius:8px;border:2px solid #f5b301">
          <div class="subtle"><strong>${esc(aria.name)}</strong> · <code>#${aria.ur_id}</code> · Honor Lv.${aria.max_honor_level}</div>
        </div>
        <p class="subtle">${esc(aria.note)}</p>
        <div class="stat"><span>UR Aria Stats</span><b>HP ${fmtNum(aria.base_stats.hp)} · ATK ${fmtNum(aria.base_stats.atk)} · DEF ${fmtNum(aria.base_stats.def)}</b></div>
        ${toxina ? `<hr style="border-color:var(--line);margin:12px 0">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
          <img src="../${esc(toxina.ssr_head)}" width="44" height="44" alt="SSR Toxina" style="border-radius:8px">
          <span>→</span>
          <img src="../${esc(toxina.ur_head)}" width="48" height="48" alt="UR Toxina" style="border-radius:8px;border:2px solid #f5b301">
          <div class="subtle"><strong>${esc(toxina.name)}</strong> · <code>#${toxina.ur_id}</code> · Honor Lv.${toxina.max_honor_level}</div>
        </div>
        <p class="subtle">${esc(toxina.note)}</p>
        <div class="stat"><span>UR Toxina Stats</span><b>HP ${fmtNum(toxina.base_stats.hp)} · ATK ${fmtNum(toxina.base_stats.atk)} · DEF ${fmtNum(toxina.base_stats.def)}</b></div>` : ''}
      </div>
      <div class="formula-card">
        <h3>Camp Pet Dog: ${esc(dinki.name)} &amp; Nora Awakening</h3>
        <p class="subtle"><strong>${esc(dinki.name)}</strong> (${esc(dinki.source_event)}): alternates <strong>${fmtDur(dinki.rest_duration_sec)}</strong> rest and <strong>${fmtDur(dinki.search_duration_sec)}</strong> supply search. Petting cuts rest by <strong>30m</strong> (${dinki.interactions.length} triggers).</p>
        <p class="subtle"><strong>Nora Awakening (Hero #${nora.hero_id}):</strong> Collect ${(nora.items || []).map(x => esc(x.name)).join(', ')} to heal and recruit Nora.</p>
      </div>
    </div>
    <h3 style="margin-top:14px">Unreleased UR Hero Stubs (<code>HeroInfo.lua</code>)</h3>
    <div style="overflow-x:auto"><table><thead><tr><th>ID</th><th>Name</th><th>Quality</th><th>Class</th><th>Base Stats</th><th>Status</th></tr></thead><tbody>
      ${(u.unreleased_heroes || []).map(h => `<tr>
        <th scope="row"><code>#${h.id}</code></th>
        <td><strong>${esc(h.name)}</strong></td>
        <td><span class="q-badge q${h.quality}">UR Q${h.quality}</span></td>
        <td>${esc(h.army_type)}</td>
        <td>HP ${fmtNum(h.base_hp)} / ATK ${fmtNum(h.base_atk)}</td>
        <td>${h.is_named ? 'Named placeholder stub' : 'Unnamed Q5 stub'}</td>
      </tr>`).join('')}
    </tbody></table></div>
  `;
}

async function init() {
  try {
    const [res, resDeep] = await Promise.all([
      fetch('../data/exclusive_honor.json'),
      fetch('../data/deep_systems.json'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    DEEP = resDeep.ok ? await resDeep.json() : null;

    selectedHeroId = DATA.exclusive_weapons[0]?.hero_id || 30006;
    $('ex-from').innerHTML = levelOptions(30, 0, 'Locked (0)');
    $('ex-to').innerHTML = levelOptions(30, 30, 'Locked (0)');
    $('str-track').innerHTML = DATA.exclusive_strengthen.tracks.map(t => `<option value="${t.type}">${esc(t.benefit_name)}</option>`).join('');

    const saved = loadPageState('exclusive', {});
    if (saved.selectedHeroId && DATA.exclusive_weapons.some(w => w.hero_id === Number(saved.selectedHeroId))) {
      selectedHeroId = Number(saved.selectedHeroId);
    }
    if (saved.exFrom !== undefined) $('ex-from').value = saved.exFrom;
    if (saved.exTo !== undefined) $('ex-to').value = saved.exTo;
    if (saved.strTrack !== undefined) $('str-track').value = saved.strTrack;
    if (saved.strFrom !== undefined) $('str-from').value = saved.strFrom;
    if (saved.strTo !== undefined) $('str-to').value = saved.strTo;
    if (saved.hwQuality !== undefined) $('hw-quality').value = saved.hwQuality;
    if (saved.hwExtra !== undefined) $('hw-extra').checked = Boolean(saved.hwExtra);
    if (saved.hwFrom !== undefined) $('hw-from').value = saved.hwFrom;
    if (saved.hwTo !== undefined) $('hw-to').value = saved.hwTo;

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
      saveExState();
    });
    document.querySelectorAll('[data-ex-preset]').forEach(btn => btn.addEventListener('click', () => {
      $('ex-to').value = btn.dataset.exPreset;
      renderExclusive();
      saveExState();
    }));
    $('ex-from').addEventListener('change', () => { renderExclusive(); saveExState(); });
    $('ex-to').addEventListener('change', () => { renderExclusive(); saveExState(); });
    for (const id of ['str-track', 'str-from', 'str-to']) $(id).addEventListener('input', () => { renderStrengthen(); saveExState(); });
    for (const id of ['hw-quality', 'hw-extra', 'hw-from', 'hw-to']) $(id).addEventListener('input', () => { renderHonor(); saveExState(); });
    document.querySelectorAll('[data-hw-preset]').forEach(btn => btn.addEventListener('click', () => {
      $('hw-to').value = btn.dataset.hwPreset;
      renderHonor();
      saveExState();
    }));

    renderHeroPicker();
    renderExclusive();
    renderStrengthen();
    renderHonor();
    renderUnreleasedIntel();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load exclusive gear data: ${err.message}`;
  }
}

init();
