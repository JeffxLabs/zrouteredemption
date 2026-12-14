import {
  ACCOUNT_SECTIONS,
  BASE_BUILDING_IDS,
  BASE_RESEARCH_IDS,
  SECTION_LABELS,
  applyAccountBundle,
  createEmptyBundle,
  decodeSyncCodeAsync,
  diffAccountBundles,
  encodeSyncCodeAsync,
  hasUndoSnapshot,
  mergeAccountBundles,
  parseAnyImport,
  readAccountBundle,
  summarizeBundleCompletion,
  undoLastAccountImport,
  validateAccountBundle,
} from '../assets/account-bundle.mjs';
import {
  mergeFindingsToBundle,
  parseOcrText,
} from './ocr-parser.mjs';
import {
  extractVideoFrames,
  imageFileToItem,
  runOnDeviceOcr,
} from './scanner.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const DATA_URLS = {
  heroes: '../data/heroes_directory.json',
  progression: '../data/progression.json',
  research: '../data/research_layout.json',
  career: '../data/career_skills.json',
  fighter: '../data/fighter.json',
  equipment: '../data/equipment.json',
  gearGuide: '../data/gear-guide.json',
  exclusive: '../data/exclusive_honor.json',
  survivors: '../data/survivors.json',
  cosmetics: '../data/codex_systems.json',
};

let CATALOGS = {};
let savedBundle = null;
let draftBundle = null;
let dirty = false;
let activeTab = 'scan';
let queueItems = [];
let scanFindings = [];
let scanScreens = [];

async function loadCatalogs() {
  const entries = await Promise.all(
    Object.entries(DATA_URLS).map(async ([k, url]) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`Failed loading ${url}`);
      return [k, await r.json()];
    })
  );
  CATALOGS = Object.fromEntries(entries);
}

function setStatus(msg, isError = false) {
  const note = $('last-sync-note');
  if (!note) return;
  note.textContent = msg;
  note.style.color = isError ? '#f05454' : '';
}

function markDirty(flag = true) {
  dirty = flag;
  const pill = $('staged-indicator');
  if (pill) {
    pill.dataset.dirty = flag ? 'true' : 'false';
    pill.textContent = flag ? 'Unapplied staged edits' : 'All changes saved on device';
  }
  renderKpis();
}

function renderKpis() {
  const sum = summarizeBundleCompletion(draftBundle, CATALOGS);
  $('sync-kpis').innerHTML = [
    { label: 'Commander HQ', value: `HQ ${sum.hq}`, sub: `${sum.squadPowerM}M squad · VIP ${draftBundle.profile.vip}` },
    { label: 'Heroes & Squad', value: `${sum.ownedHeroes} / 31`, sub: `${sum.squadCount} / 5 main squad slotted` },
    { label: 'Research Tracked', value: `${sum.trackedTechs} / ${sum.totalTechs}`, sub: `+${draftBundle.research.speed}% speed · ${draftBundle.research.scope}` },
    { label: 'Career Build', value: `${sum.careerClass}`, sub: `Lv.${sum.careerLevel} · ${sum.careerRanks} skill ranks` },
    { label: 'Sky Fighter', value: `Lv.${sum.fighterLevel}`, sub: `${sum.equippedComps}/6 parts · ${sum.equippedChips}/4 chips` },
    { label: 'Gear & Survivors', value: `${sum.armoryCount} gear`, sub: `${sum.survivorCount} survivors · ${sum.cosmeticCount} cosmetics` },
  ].map(k => `<div class="kpi-card"><small>${esc(k.label)}</small><strong>${esc(k.value)}</strong><span>${esc(k.sub)}</span></div>`).join('');

  $('undo-import-btn').disabled = !hasUndoSnapshot();
}

function inferBuildingLevels(hqLevel) {
  const buildings = Object.fromEntries((CATALOGS.progression?.buildings || []).map(b => [b.id, b]));
  const lvMap = Object.fromEntries(
    (CATALOGS.progression?.buildings || []).map(b => [b.id, Object.fromEntries(b.levels.map(l => [l.level, l]))])
  );
  const state = Object.fromEntries((CATALOGS.progression?.buildings || []).map(b => [b.id, b.initial_level || 0]));

  function ensure(bid, targetLv) {
    while ((state[bid] || 0) < targetLv) {
      const nextLv = (state[bid] || 0) + 1;
      const row = lvMap[bid]?.[nextLv];
      if (!row) break;
      for (const cond of row.prerequisites || []) {
        if (cond.kind === 'building_level') {
          for (const dep of cond.building_ids) ensure(dep, cond.minimum_level);
        } else if (cond.kind === 'any_building_in_list_level' && cond.building_ids?.length) {
          const already = cond.building_ids.find(dep => (state[dep] || 0) >= cond.minimum_level);
          if (!already) ensure(cond.building_ids[0], cond.minimum_level);
        }
      }
      state[bid] = nextLv;
    }
  }
  if (hqLevel > 0) ensure(1001, Math.min(30, hqLevel));
  const out = {};
  for (const bid of BASE_BUILDING_IDS) out[bid] = Math.min(buildings[bid]?.max_level ?? 30, state[bid] || 0);
  return out;
}

// ---------- TAB NAVIGATION ----------
function setTab(name) {
  activeTab = name;
  document.querySelectorAll('#sync-tabs [data-tab]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.tab === name));
  });
  document.querySelectorAll('[data-tabpanel]').forEach(sec => {
    sec.hidden = sec.dataset.tabpanel !== name;
  });
  if (location.hash.slice(1) !== name) {
    try { history.replaceState(null, '', `#${name}`); } catch (_) {}
  }
}

// ---------- TAB 1: SCAN & IMPORT ----------
function renderQueue() {
  $('run-ocr-btn').disabled = queueItems.length === 0;
  $('clear-queue-btn').disabled = queueItems.length === 0;
  if (!queueItems.length) {
    $('scan-queue').innerHTML = '';
    $('ocr-progress-label').textContent = 'No files queued yet. (OCR WASM loads only when clicked.)';
    return;
  }
  const doneCount = queueItems.filter(q => q.status === 'done').length;
  $('ocr-progress-label').textContent = `${queueItems.length} screen(s) queued · ${doneCount} scanned`;
  $('scan-queue').innerHTML = queueItems.map(item => `
    <article class="sync-qcard">
      <img src="${esc(item.thumbUrl)}" alt="">
      <div class="sync-qcard-body">
        <strong title="${esc(item.name)}">${esc(item.name)}</strong>
        <span class="subtle">${esc(item.screenTag)}${item.findingsCount ? ` · ${item.findingsCount} hits` : ''}</span>
      </div>
    </article>
  `).join('');
}

function renderFindings() {
  const wrap = $('findings-wrap');
  if (!scanFindings.length) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  $('findings-count').textContent = String(scanFindings.filter(f => f.selected !== false).length);
  $('findings-screens').textContent = scanScreens.length
    ? `Detected menus: ${scanScreens.join(', ')}`
    : 'Review detected metrics below and stage into your workspace.';

  $('findings-list').innerHTML = scanFindings.map((f, idx) => `
    <label class="sync-finding-item">
      <input type="checkbox" data-finding-idx="${idx}" ${f.selected !== false ? 'checked' : ''}>
      <div class="sync-finding-meta">
        <b>${esc(f.label)}: ${esc(f.displayValue)}</b>
        <small><span class="conf-pill conf-${esc(f.confidence)}">${esc(f.confidence)}</span> ${esc(f.evidence)}</small>
      </div>
    </label>
  `).join('');
}

function mergeIntoFindings(newResult) {
  const byId = new Map(scanFindings.map(f => [f.id, f]));
  for (const f of newResult.findings) {
    byId.set(f.id, f);
  }
  scanFindings = [...byId.values()];
  for (const s of newResult.screens.detected) {
    if (!scanScreens.includes(s)) scanScreens.push(s);
  }
  renderFindings();
}

async function handleDroppedFiles(fileList) {
  const files = [...(fileList || [])];
  if (!files.length) return;

  for (const file of files) {
    const low = file.name.toLowerCase();
    if (low.endsWith('.json') || file.type === 'application/json') {
      try {
        await importTextPayload(await file.text(), file.name);
      } catch (e) {
        setStatus(`JSON import error (${file.name}): ${e.message}`, true);
      }
      continue;
    }
    if (file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(low)) {
      $('ocr-progress-wrap').hidden = false;
      $('ocr-step-text').textContent = `Extracting unique frames from ${file.name}…`;
      try {
        const frames = await extractVideoFrames(file, {
          onProgress: frac => {
            const pct = Math.round(frac * 100);
            $('ocr-pct-text').textContent = `${pct}%`;
            $('ocr-progress-fill').style.width = `${pct}%`;
          },
        });
        queueItems.push(...frames);
        setStatus(`Extracted ${frames.length} unique keyframes from ${file.name}. Click "Run On-Device OCR" to parse.`);
      } catch (e) {
        setStatus(e.message, true);
      } finally {
        $('ocr-progress-wrap').hidden = true;
      }
      continue;
    }
    if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(low)) {
      try {
        const item = await imageFileToItem(file, queueItems.length);
        queueItems.push(item);
      } catch (e) {
        setStatus(e.message, true);
      }
    }
  }
  renderQueue();
}

async function runBatchOcr() {
  if (!queueItems.length) return;
  $('run-ocr-btn').disabled = true;
  $('ocr-progress-wrap').hidden = false;
  let totalHits = 0;

  try {
    for (let i = 0; i < queueItems.length; i++) {
      const item = queueItems[i];
      if (item.status === 'done') continue;
      $('ocr-step-text').textContent = `Scanning screen ${i + 1} of ${queueItems.length} (${item.name})…`;
      const text = await runOnDeviceOcr(item.canvas, {
        onProgress: m => {
          const pct = Math.round(((i + (m.progress || 0)) / queueItems.length) * 100);
          $('ocr-pct-text').textContent = `${pct}%`;
          $('ocr-progress-fill').style.width = `${pct}%`;
        },
      });
      item.ocrText = text;
      const parsed = parseOcrText(text, CATALOGS);
      item.status = 'done';
      item.findingsCount = parsed.findings.length;
      item.screenTag = parsed.screens.primary;
      totalHits += parsed.findings.length;
      mergeIntoFindings(parsed);
      renderQueue();
    }
    $('ocr-pct-text').textContent = '100%';
    $('ocr-progress-fill').style.width = '100%';
    setStatus(`On-device OCR complete: ${totalHits} metrics extracted across ${queueItems.length} screen(s).`);
  } catch (e) {
    setStatus(e.message, true);
  } finally {
    $('run-ocr-btn').disabled = queueItems.length === 0;
  }
}

async function importTextPayload(rawText, label = 'input') {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) throw new Error('Input is empty.');
  let res;
  if (trimmed.startsWith('ZR1:')) {
    const bundle = await decodeSyncCodeAsync(trimmed, CATALOGS);
    res = { kind: 'sync-code', sections: ACCOUNT_SECTIONS, bundle };
  } else {
    res = parseAnyImport(trimmed, CATALOGS, draftBundle);
  }
  draftBundle = mergeAccountBundles(draftBundle, res.bundle, CATALOGS, { sections: res.sections, mode: 'merge' });
  renderAllEditors();
  markDirty(true);
  setStatus(`Loaded ${res.kind} from ${label}. Review Diff & Apply when ready.`);
  openDiffModal(res.sections);
}

// ---------- TAB 2: PROFILE & BASE ----------
function renderProfileAndBase() {
  const p = draftBundle.profile;
  const profDefs = [
    ['hq', 'HQ Level (1–30)', 'number', 1, 30, 1],
    ['troopTier', 'Troop Tier (1–10)', 'number', 1, 10, 1],
    ['squadPowerM', 'Main Squad Power (M)', 'number', 0.1, 500, 0.5],
    ['vip', 'VIP Level (0–18)', 'number', 0, 18, 1],
    ['giftLevel', 'Alliance Gift Lv (1–40)', 'number', 1, 40, 1],
    ['serverDay', 'Server Age (Days)', 'number', 0, 999, 1],
    ['buildSpeed', 'Build Speed Bonus %', 'number', 0, 1000, 5],
    ['researchSpeed', 'Research Speed Bonus %', 'number', 0, 1000, 5],
    ['trainSpeed', 'Train Speed Bonus %', 'number', 0, 1000, 5],
  ];
  $('profile-inputs').innerHTML = profDefs.map(([k, lbl, type, min, max, step]) => `
    <label>${esc(lbl)}
      <input type="${type}" data-prof="${k}" min="${min}" max="${max}" step="${step}" value="${esc(p[k])}">
    </label>
  `).join('') + `
    <label>Active Season
      <select data-prof="season">
        <option value="S0"${p.season === 'S0' ? ' selected' : ''}>Pre-Season (S0)</option>
        <option value="S1"${p.season === 'S1' ? ' selected' : ''}>Season 1: Radiated Land</option>
        <option value="S2"${p.season === 'S2' ? ' selected' : ''}>Season 2: Polar Storm</option>
      </select>
    </label>
    <label>Builder Slots (1–4)
      <input type="number" id="base-builder-slots" min="1" max="4" step="1" value="${draftBundle.base.builderSlots}">
    </label>
    <label>Survivor Free Finish (min)
      <input type="number" id="base-free-min" min="0" max="100000" step="1" value="${draftBundle.base.freeFinishMinutes}">
    </label>
  `;

  const bMap = new Map((CATALOGS.progression?.buildings || []).map(b => [b.id, b]));
  $('base-building-inputs').innerHTML = BASE_BUILDING_IDS.map(id => {
    const b = bMap.get(id);
    const maxLv = b?.max_level || (id === 1006 ? 1 : 30);
    return `
      <div class="sync-bcard">
        <img src="../assets/buildings/${id}.webp" width="44" height="44" alt="">
        <label>${esc(b?.name || `Building ${id}`)} (0–${maxLv})
          <input type="number" data-bld="${id}" min="0" max="${maxLv}" step="1" value="${draftBundle.base.buildingLevels[id] ?? 0}">
        </label>
      </div>
    `;
  }).join('');

  const allTechs = (CATALOGS.research?.trees || []).flatMap(t => t.techs || []);
  $('base-research-inputs').innerHTML = BASE_RESEARCH_IDS.map(rid => {
    const tech = allTechs.find(t => t.id === rid);
    const cur = draftBundle.base.researchLevels[rid] ?? 0;
    return `
      <label>${esc(tech?.name || `Tech ${rid}`)}
        <select data-base-res="${rid}">
          ${Array.from({ length: (tech?.max_level || 5) + 1 }, (_, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>Lv.${i}</option>`).join('')}
        </select>
      </label>
    `;
  }).join('');
}

// ---------- TAB 3: HEROES & SQUAD ----------
function renderHeroes() {
  const heroes = CATALOGS.heroes || [];
  const byId = new Map(heroes.map(h => [h.id, h]));
  const exSet = new Set((CATALOGS.exclusive?.exclusive_weapons || []).map(w => w.hero_id));
  const sq = draftBundle.heroes.squad;

  $('hero-squad-bar').innerHTML = sq.map((hid, slotIdx) => {
    const h = byId.get(hid);
    const posLabel = slotIdx < 2 ? `Front ${slotIdx + 1}` : `Back ${slotIdx - 1}`;
    const opts = '<option value="0">Empty</option>' + heroes.map(x =>
      `<option value="${x.id}"${x.id === hid ? ' selected' : ''}>${esc(x.display_name || x.name)}</option>`
    ).join('');
    return `
      <div class="sync-sq-slot">
        <strong>${posLabel}</strong>
        <img src="${h ? esc(h.head) : '../assets/ui/chips.webp'}" alt="">
        <select data-sq-slot="${slotIdx}" aria-label="${posLabel} hero">${opts}</select>
      </div>
    `;
  }).join('');

  const q = ($('hero-search-input').value || '').trim().toLowerCase();
  const filt = $('hero-filter-select').value;
  const filtered = heroes.filter(h => {
    const entry = draftBundle.heroes.roster[String(h.id)];
    const owned = Boolean(entry?.owned);
    if (filt === 'owned' && !owned) return false;
    if (filt === 'ur' && h.quality !== 5) return false;
    if (filt === 'ssr' && h.quality === 5) return false;
    if (q && !`${h.display_name || h.name} ${h.camp_name || ''} ${h.role_short || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  $('hero-roster-grid').innerHTML = filtered.map(h => {
    const entry = draftBundle.heroes.roster[String(h.id)] || { owned: false, level: 1, stars: 0, exclusiveLevel: 0 };
    const hasEx = exSet.has(h.id);
    const maxLv = Math.min(175, h.max_level || 175);
    return `
      <article class="sync-hcard${entry.owned ? ' owned' : ''}" data-hid="${h.id}">
        <div class="sync-hcard-top">
          <img src="${esc(h.head)}" alt="">
          <div style="flex:1;min-width:0">
            <strong>${esc(h.display_name || h.name)}</strong>
            <div class="subtle" style="font-size:.76rem">${esc(h.quality_name || '')} · ${esc(h.camp_name || '')} · ${esc(h.role_short || '')}</div>
          </div>
          <label style="margin:0;display:flex;align-items:center;gap:4px;font-size:.78rem">
            <input type="checkbox" data-hfield="owned" data-hid="${h.id}" ${entry.owned ? 'checked' : ''}> Owned
          </label>
        </div>
        <div class="sync-hcard-inputs">
          <label>Level (1–${maxLv})<input type="number" data-hfield="level" data-hid="${h.id}" min="1" max="${maxLv}" value="${entry.level || 1}"></label>
          <label>Stars (0–5)
            <select data-hfield="stars" data-hid="${h.id}">
              ${Array.from({ length: 6 }, (_, s) => `<option value="${s}"${s === (entry.stars || 0) ? ' selected' : ''}>${s}★</option>`).join('')}
            </select>
          </label>
          <label>${hasEx ? 'Ex Weapon' : 'No Ex Weapon'}
            <input type="number" data-hfield="exclusiveLevel" data-hid="${h.id}" min="0" max="30" value="${entry.exclusiveLevel || 0}" ${hasEx ? '' : 'disabled'}>
          </label>
        </div>
      </article>
    `;
  }).join('');
}

// ---------- TAB 4: RESEARCH ----------
function renderResearch() {
  const trees = CATALOGS.research?.trees || [];
  if (!trees.length) return;
  const activeTreeId = Number(draftBundle.research.tree || trees[0].id);

  $('res-tree-select').innerHTML = trees.map(t =>
    `<option value="${t.id}"${t.id === activeTreeId ? ' selected' : ''}>${esc(t.name)} (${t.techs.length})</option>`
  ).join('');
  $('res-scope-select').value = draftBundle.research.scope || 'tree';

  const treeObj = trees.find(t => t.id === activeTreeId) || trees[0];
  $('res-tech-list').innerHTML = treeObj.techs.map(tech => {
    const row = draftBundle.research.plan[String(tech.id)] || { c: 0, t: 0 };
    const cOpts = Array.from({ length: tech.max_level + 1 }, (_, i) =>
      `<option value="${i}"${i === row.c ? ' selected' : ''}>${i}/${tech.max_level}</option>`
    ).join('');
    const tOpts = Array.from({ length: tech.max_level + 1 }, (_, i) =>
      `<option value="${i}"${i === row.t ? ' selected' : ''}>${i}/${tech.max_level}</option>`
    ).join('');
    return `
      <div class="sync-tech-row">
        <span><strong>${esc(tech.name)}</strong><br><small class="subtle">Max Lv.${tech.max_level}</small></span>
        <div class="sync-tech-controls">
          <select aria-label="${esc(tech.name)} current" data-tech-c="${tech.id}">${cOpts}</select>
          <span>→</span>
          <select aria-label="${esc(tech.name)} target" data-tech-t="${tech.id}">${tOpts}</select>
        </div>
      </div>
    `;
  }).join('');
}

// ---------- TAB 5: CAREER SKILLS ----------
function renderCareerSkills() {
  const c = draftBundle.career;
  const maxLv = c.season === 'S2' ? 70 : 40;
  $('career-class-select').value = c.activeClass;
  $('career-season-select').value = c.season;
  $('career-level-input').max = String(maxLv);
  $('career-level-input').value = String(Math.min(maxLv, c.classLevel));

  const totalPts = Object.values(c.skills).reduce((n, r) => n + Number(r || 0), 0);
  $('career-points-total').textContent = `${totalPts} ranks`;

  const skills = (CATALOGS.career?.skills || []).filter(sk =>
    sk.tree === c.activeClass || sk.tree === 'shared'
  );
  $('career-skills-grid').innerHTML = skills.map(sk => {
    const rank = c.skills[String(sk.id)] || 0;
    const pills = Array.from({ length: sk.max_rank + 1 }, (_, r) =>
      `<button type="button" data-cskill="${sk.id}" data-rank="${r}" aria-pressed="${r === rank}">${r}</button>`
    ).join('');
    const curEffect = rank > 0 ? sk.ranks.find(r => r.rank === rank)?.effect : sk.ranks[0]?.effect;
    return `
      <article class="sync-skcard">
        <div class="sync-skcard-head">
          <img src="../${esc(sk.icon)}" alt="">
          <div>
            <strong>${esc(sk.name)}</strong>
            <div class="subtle" style="font-size:.76rem">Req Lv.${sk.require_level} · ${sk.tree === 'shared' ? 'Shared S1' : (sk.active ? 'Active' : 'Passive')}</div>
          </div>
        </div>
        <div class="sync-rank-pills">${pills}</div>
        <small class="subtle">${esc(curEffect || '')}</small>
      </article>
    `;
  }).join('');
}

// ---------- TAB 6: SKY FIGHTER ----------
function renderFighter() {
  const fData = CATALOGS.fighter;
  if (!fData) return;
  const cur = draftBundle.fighter.state.current;
  const curRow = fData.levels.find(r => r.id === cur.level) || fData.levels[0];
  const sameLvRows = fData.levels.filter(r => r.level === curRow.level);

  $('fighter-top-inputs').innerHTML = `
    <label>Current Level (1–250)
      <select id="f-level-num">
        ${Array.from({ length: 250 }, (_, i) => `<option value="${i + 1}"${i + 1 === curRow.level ? ' selected' : ''}>Lv.${i + 1}</option>`).join('')}
      </select>
    </label>
    <label>Key Upgrade Stage
      <select id="f-stage-id">
        ${sameLvRows.map(r => `<option value="${r.id}"${r.id === curRow.id ? ' selected' : ''}>${r.phase ? `Stage ${r.phase - 1}/5` : 'Normal Level'}</option>`).join('')}
      </select>
    </label>
    <label>Evolution Level (0–900)
      <input type="number" id="f-evo-num" min="0" max="900" step="1" value="${cur.evolution}">
    </label>
    <label>Combat Chips Owned
      <input type="number" id="f-chips-num" min="0" max="1000000000000" step="1" value="${draftBundle.fighter.state.holdings.chips}">
    </label>
    <label>Fighter Parts Owned
      <input type="number" id="f-parts-num" min="0" max="1000000000000" step="1" value="${draftBundle.fighter.state.holdings.parts}">
    </label>
  `;

  $('fighter-comp-grid').innerHTML = (fData.slots || []).map(({ slot, name }) => {
    const cid = cur.components[slot] || 0;
    const comp = fData.components[cid];
    const lv = comp?.level || 0;
    const pct = comp?.expPercentage || 0;
    const icon = comp?.icon || Object.values(fData.components).find(c => c.slot === slot && c.level === 1)?.icon || '';
    const pcts = lv ? Object.values(fData.components).filter(c => c.slot === slot && c.level === lv) : [];
    return `
      <article class="sync-fcard">
        <div class="sync-fcard-head">
          <img src="${esc(icon)}" alt="">
          <strong>${esc(name)}</strong>
        </div>
        <div class="fields">
          <label style="margin:0">Level
            <select data-fcomp-lv="${slot}">
              <option value="0"${lv === 0 ? ' selected' : ''}>Empty</option>
              ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i + 1 === lv ? ' selected' : ''}>Lv.${i + 1}</option>`).join('')}
            </select>
          </label>
          <label style="margin:0">Progress %
            <select data-fcomp-pct="${slot}" ${pcts.length > 1 ? '' : 'disabled'}>
              ${pcts.length > 1
                ? pcts.map(c => `<option value="${c.expPercentage}"${c.expPercentage === pct ? ' selected' : ''}>${c.expPercentage}%</option>`).join('')
                : '<option value="0">0%</option>'}
            </select>
          </label>
        </div>
      </article>
    `;
  }).join('');

  $('fighter-mod-grid').innerHTML = Array.from({ length: 4 }, (_, slot) => {
    const m = cur.modules[slot] || { id: 0, star: 0 };
    const slotMods = Object.values(fData.modules).filter(x => x.slot === slot);
    const picked = fData.modules[m.id];
    const icon = picked?.icon || slotMods[0]?.icon || '';
    const stars = picked ? Object.keys(picked.stars) : ['0'];
    return `
      <article class="sync-fcard">
        <div class="sync-fcard-head">
          <img src="${esc(icon)}" alt="">
          <strong>Slot ${slot + 1} · ${esc(slotMods[0]?.type || 'Wingman')}</strong>
        </div>
        <div class="fields">
          <label style="margin:0">Chip
            <select data-fmod-id="${slot}">
              <option value="0">Empty</option>
              ${slotMods.map(x => `<option value="${x.id}"${x.id === m.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}
            </select>
          </label>
          <label style="margin:0">Stars
            <select data-fmod-star="${slot}" ${picked ? '' : 'disabled'}>
              ${picked
                ? stars.map(s => `<option value="${s}"${Number(s) === m.star ? ' selected' : ''}>${Number(s) <= 5 ? `${s}★` : `5★ + ${Number(s) - 5} red`}</option>`).join('')
                : '<option value="0">—</option>'}
            </select>
          </label>
        </div>
      </article>
    `;
  }).join('');
}

// ---------- TAB 7: GEAR & SURVIVORS ----------
function renderGearAndSurvivors() {
  const equipMap = new Map((CATALOGS.equipment?.equipment || []).map(e => [e.id, e]));
  const heroMap = new Map((CATALOGS.heroes || []).map(h => [h.id, h]));

  const gearRows = [
    ...draftBundle.gear.armory.inv.map(lot => {
      const e = equipMap.get(lot.gear);
      return `<div class="sync-box-row"><span><strong>${lot.qty} × ${esc(e?.name || `Gear ${lot.gear}`)}</strong> (Lv.${lot.lv})</span><span class="subtle">Armory</span></div>`;
    }),
    ...draftBundle.gear.planner.lines.map(l => {
      const e = equipMap.get(l.gear);
      const h = heroMap.get(l.hero);
      return `<div class="sync-box-row"><span><strong>${esc(h?.name || l.hero)}</strong> · ${esc(e?.name || l.gear)}</span><span class="subtle">Lv.${l.from} → ${l.to}</span></div>`;
    }),
  ];
  $('gear-summary-box').innerHTML = gearRows.length
    ? gearRows.join('')
    : '<p class="subtle">No saved gear pieces or upgrade targets yet. Add gear in the Gear Planner or Armory, or scan them in Tab 1.</p>';

  $('cosmetics-count').textContent = String(draftBundle.cosmetics.length);

  const allSurv = CATALOGS.survivors?.survivors || [];
  const survMap = new Map(allSurv.map(s => [s.id, s]));
  $('surv-add-select').innerHTML = allSurv.map(s =>
    `<option value="${s.id}">${esc(s.name)} · ${esc(s.post)}</option>`
  ).join('');
  if (!$('surv-add-star').options.length) {
    $('surv-add-star').innerHTML = Array.from({ length: 26 }, (_, s) => `<option value="${s}">${s}★</option>`).join('');
  }
  $('survivor-count').textContent = String(draftBundle.survivors.length);
  $('survivor-roster-list').innerHTML = draftBundle.survivors.length
    ? draftBundle.survivors.map(row => {
      const s = survMap.get(row.id);
      return `<div class="sync-box-row">
        <span><strong>${esc(s?.name || `Survivor ${row.id}`)}</strong> <small class="subtle">${esc(s?.post || '')}</small></span>
        <span><b>${row.star}★</b> <button type="button" data-del-surv="${row.id}" style="padding:2px 8px;height:26px">Remove</button></span>
      </div>`;
    }).join('')
    : '<p class="subtle">No survivors added yet. Select a survivor above and click Add / Set.</p>';
}

function renderAllEditors() {
  renderKpis();
  renderProfileAndBase();
  renderHeroes();
  renderResearch();
  renderCareerSkills();
  renderFighter();
  renderGearAndSurvivors();
}

// ---------- DIFF MODAL ----------
function openDiffModal(preselectSections = null) {
  const diffs = diffAccountBundles(savedBundle, draftBundle, CATALOGS);
  const body = $('diff-modal-body');
  const pre = preselectSections ? new Set(preselectSections) : null;

  body.innerHTML = diffs.map(d => {
    const checked = pre ? pre.has(d.section) : d.changed;
    return `
      <div class="sync-diff-section">
        <label>
          <span><input type="checkbox" data-diff-sec="${d.section}" ${checked ? 'checked' : ''}> <strong>${esc(d.label)}</strong></span>
          <span class="subtle">${d.changed ? `${d.changeCount} change(s)` : 'No changes'}</span>
        </label>
        ${d.items.length ? `<ul class="sync-diff-items">${d.items.map(it =>
          `<li><strong>${esc(it.label)}:</strong> ${esc(it.before)} → <b>${esc(it.after)}</b></li>`
        ).join('')}${d.truncated ? `<li>… and ${d.truncated} more</li>` : ''}</ul>` : ''}
      </div>
    `;
  }).join('');

  $('sync-diff-modal').hidden = false;
}

function closeDiffModal() {
  $('sync-diff-modal').hidden = true;
}

function confirmApplyDiff() {
  const chosen = [...$('diff-modal-body').querySelectorAll('input[data-diff-sec]:checked')].map(el => el.dataset.diffSec);
  const mode = document.querySelector('input[name="sync-apply-mode"]:checked')?.value || 'merge';
  if (!chosen.length) {
    setStatus('Select at least one section to apply.', true);
    return;
  }
  savedBundle = applyAccountBundle(draftBundle, CATALOGS, { sections: chosen, mode, saveUndo: true });
  draftBundle = validateAccountBundle(savedBundle, CATALOGS);
  closeDiffModal();
  renderAllEditors();
  markDirty(false);
  setStatus(`Synced ${chosen.length} section(s) cleanly across all ZR:Reference tools.`);
}

// ---------- EVENT WIRING ----------
function wireEvents() {
  $('sync-tabs').addEventListener('click', ev => {
    const btn = ev.target.closest('[data-tab]');
    if (btn) setTab(btn.dataset.tab);
  });

  // Hero & Bar quick actions
  $('hero-upload-btn').addEventListener('click', () => {
    setTab('scan');
    $('scan-file-input').click();
  });
  $('hero-export-btn').addEventListener('click', exportBackupJson);
  $('export-bundle-btn').addEventListener('click', exportBackupJson);
  $('hero-code-btn').addEventListener('click', copySyncCode);

  $('open-diff-btn').addEventListener('click', () => openDiffModal());
  $('diff-close-btn').addEventListener('click', closeDiffModal);
  $('diff-cancel-btn').addEventListener('click', closeDiffModal);
  $('sync-diff-modal').addEventListener('click', ev => {
    if (ev.target === $('sync-diff-modal')) closeDiffModal();
  });
  $('diff-confirm-btn').addEventListener('click', confirmApplyDiff);

  $('undo-import-btn').addEventListener('click', () => {
    try {
      savedBundle = undoLastAccountImport(CATALOGS);
      draftBundle = validateAccountBundle(savedBundle, CATALOGS);
      renderAllEditors();
      markDirty(false);
      setStatus('Restored previous account snapshot.');
    } catch (e) {
      setStatus(e.message, true);
    }
  });

  $('import-json-btn').addEventListener('click', () => $('import-json-input').click());
  $('import-json-input').addEventListener('change', async ev => {
    const f = ev.target.files?.[0];
    if (!f) return;
    try {
      await importTextPayload(await f.text(), f.name);
    } catch (e) {
      setStatus(e.message, true);
    } finally {
      ev.target.value = '';
    }
  });

  // Dropzone & OCR
  const dz = $('scan-dropzone');
  dz.addEventListener('click', () => $('scan-file-input').click());
  dz.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); $('scan-file-input').click(); }
  });
  dz.addEventListener('dragover', ev => { ev.preventDefault(); dz.classList.add('dragover'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
  dz.addEventListener('drop', ev => {
    ev.preventDefault();
    dz.classList.remove('dragover');
    handleDroppedFiles(ev.dataTransfer?.files);
  });
  $('scan-file-input').addEventListener('change', ev => {
    handleDroppedFiles(ev.target.files);
    ev.target.value = '';
  });

  $('run-ocr-btn').addEventListener('click', runBatchOcr);
  $('clear-queue-btn').addEventListener('click', () => {
    queueItems = [];
    renderQueue();
  });

  $('parse-text-btn').addEventListener('click', () => {
    const txt = $('ocr-text-input').value;
    const hint = $('text-hint-select').value;
    const res = parseOcrText(txt, CATALOGS, { hint });
    scanFindings = res.findings;
    scanScreens = res.screens.detected;
    renderFindings();
    if (res.findings.length) {
      setStatus(`Extracted ${res.findings.length} game metrics from pasted text. Click "Stage Selected" to apply.`);
    } else {
      setStatus(res.warnings[0] || 'No metrics found in pasted text.', true);
    }
  });

  $('load-sample-btn').addEventListener('click', () => {
    $('ocr-text-input').value = [
      'Commander Profile · HQ Lv.28 · VIP 11 · Alliance Gift Lv.19 · Server Day 92 · Season S2',
      'Main Squad Power 18.4M · Troop Tier T9 · Build Speed +135% · Research Speed +165% · Train Speed +95%',
      'Alpha Research Division Lv.28 · Hospital Lv.27 · Drill Ground Lv.28 · Defense Line Lv.27',
      'Squad: Arnold, Carter, Lucian, Yana, Monroe',
      'Lucian Lv.145 5★ Exclusive Weapon Lv.20',
      'Yana Lv.140 5★ Exclusive Weapon Lv.15',
      'Monroe Lv.140 4★ Exclusive Weapon Lv.10',
      'Carter Lv.135 4★ · Arnold Lv.135 4★',
      'Quick Construction IV 5/5 · Research Enhancement I 5/5',
      'War Leader · Class Lv.45 · Charge Banner 1/1 · Assault 3/5',
      'Sky Fighter Lv.95 Stage 4/5 · Evolution Lv.120 · Combat Chips 890K · Fighter Parts 92',
      'Navigator Lv.8 (50%) · Engine Lv.7 · Warrior - Vanguard 3★',
    ].join('\n');
    $('parse-text-btn').click();
  });

  $('import-code-btn').addEventListener('click', async () => {
    try {
      await importTextPayload($('sync-code-input').value, 'sync code');
    } catch (e) {
      setStatus(e.message, true);
    }
  });

  $('findings-list').addEventListener('change', ev => {
    const idx = ev.target.dataset.findingIdx;
    if (idx !== undefined && scanFindings[idx]) {
      scanFindings[idx].selected = ev.target.checked;
      $('findings-count').textContent = String(scanFindings.filter(f => f.selected !== false).length);
    }
  });
  $('findings-all-btn').addEventListener('click', () => {
    scanFindings.forEach(f => { f.selected = true; });
    renderFindings();
  });
  $('findings-none-btn').addEventListener('click', () => {
    scanFindings.forEach(f => { f.selected = false; });
    renderFindings();
  });
  $('stage-findings-btn').addEventListener('click', () => {
    const selected = scanFindings.filter(f => f.selected !== false);
    if (!selected.length) { setStatus('Select at least one detected finding first.', true); return; }
    const { touched, patch } = mergeFindingsToBundle(selected, CATALOGS, draftBundle);
    draftBundle = mergeAccountBundles(draftBundle, patch, CATALOGS, { sections: touched, mode: 'merge' });
    renderAllEditors();
    markDirty(true);
    setStatus(`Staged ${selected.length} findings across ${touched.length} section(s). Preview Diff & Apply to save.`);
    openDiffModal(touched);
  });

  // Tab 2: Profile & Base listeners
  $('profile-inputs').addEventListener('change', ev => {
    const el = ev.target;
    if (el.dataset.prof) {
      draftBundle.profile[el.dataset.prof] = el.dataset.prof === 'season' ? el.value : Number(el.value);
      if (el.dataset.prof === 'hq') draftBundle.base.currentBase = Number(el.value);
      if (el.dataset.prof === 'vip') draftBundle.base.vipLevel = Number(el.value);
      if (el.dataset.prof === 'buildSpeed') draftBundle.base.otherBuildingSpeedPercent = Number(el.value);
      if (el.dataset.prof === 'researchSpeed') draftBundle.research.speed = Number(el.value);
    } else if (el.id === 'base-builder-slots') {
      draftBundle.base.builderSlots = Number(el.value);
    } else if (el.id === 'base-free-min') {
      draftBundle.base.freeFinishMinutes = Number(el.value);
    }
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    markDirty(true);
  });
  $('base-building-inputs').addEventListener('change', ev => {
    const bid = ev.target.dataset.bld;
    if (!bid) return;
    draftBundle.base.buildingLevels[Number(bid)] = Number(ev.target.value);
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    markDirty(true);
  });
  $('base-research-inputs').addEventListener('change', ev => {
    const rid = ev.target.dataset.baseRes;
    if (!rid) return;
    const lv = Number(ev.target.value);
    draftBundle.base.researchLevels[Number(rid)] = lv;
    const cur = draftBundle.research.plan[String(rid)] || { c: 0, t: lv };
    draftBundle.research.plan[String(rid)] = { c: lv, t: Math.max(lv, cur.t) };
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderResearch();
    markDirty(true);
  });
  $('infer-prereqs-btn').addEventListener('click', () => {
    draftBundle.base.buildingLevels = inferBuildingLevels(draftBundle.profile.hq);
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderProfileAndBase();
    markDirty(true);
    setStatus(`Auto-filled minimum Base building levels for HQ ${draftBundle.profile.hq}.`);
  });

  // Tab 3: Heroes
  $('hero-squad-bar').addEventListener('change', ev => {
    const sIdx = ev.target.dataset.sqSlot;
    if (sIdx === undefined) return;
    draftBundle.heroes.squad[Number(sIdx)] = Number(ev.target.value) || 0;
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderHeroes();
    markDirty(true);
  });
  $('hero-search-input').addEventListener('input', renderHeroes);
  $('hero-filter-select').addEventListener('change', renderHeroes);
  $('heroes-mark-all-btn').addEventListener('click', () => {
    $('hero-roster-grid').querySelectorAll('[data-hfield="owned"]').forEach(cb => {
      const hid = String(cb.dataset.hid);
      const cur = draftBundle.heroes.roster[hid] || { owned: true, level: 1, stars: 0, exclusiveLevel: 0 };
      cur.owned = true;
      draftBundle.heroes.roster[hid] = cur;
    });
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderHeroes();
    markDirty(true);
  });
  $('hero-roster-grid').addEventListener('change', ev => {
    const el = ev.target;
    const field = el.dataset.hfield;
    const hid = el.dataset.hid;
    if (!field || !hid) return;
    const cur = draftBundle.heroes.roster[hid] || { owned: false, level: 1, stars: 0, starStep: 0, skills: [1, 1, 1], exclusiveLevel: 0, power: 0 };
    if (field === 'owned') {
      if (el.checked) {
        cur.owned = true;
        draftBundle.heroes.roster[hid] = cur;
      } else {
        delete draftBundle.heroes.roster[hid];
      }
    } else {
      cur.owned = true;
      cur[field] = Number(el.value);
      draftBundle.heroes.roster[hid] = cur;
    }
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderHeroes();
    markDirty(true);
  });

  // Tab 4: Research
  $('res-tree-select').addEventListener('change', ev => {
    draftBundle.research.tree = Number(ev.target.value);
    renderResearch();
    markDirty(true);
  });
  $('res-scope-select').addEventListener('change', ev => {
    draftBundle.research.scope = ev.target.value;
    markDirty(true);
  });
  $('res-max-tree-btn').addEventListener('click', () => {
    const t = (CATALOGS.research?.trees || []).find(x => x.id === Number(draftBundle.research.tree));
    if (!t) return;
    for (const tech of t.techs) draftBundle.research.plan[String(tech.id)] = { c: tech.max_level, t: tech.max_level };
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderResearch();
    markDirty(true);
  });
  $('res-clear-tree-btn').addEventListener('click', () => {
    const t = (CATALOGS.research?.trees || []).find(x => x.id === Number(draftBundle.research.tree));
    if (!t) return;
    for (const tech of t.techs) delete draftBundle.research.plan[String(tech.id)];
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderResearch();
    markDirty(true);
  });
  $('res-tech-list').addEventListener('change', ev => {
    const cId = ev.target.dataset.techC;
    const tId = ev.target.dataset.techT;
    const id = cId || tId;
    if (!id) return;
    const cur = draftBundle.research.plan[id] || { c: 0, t: 0 };
    if (cId) {
      cur.c = Number(ev.target.value);
      if (cur.t < cur.c) cur.t = cur.c;
    } else {
      cur.t = Number(ev.target.value);
      if (cur.t < cur.c) cur.c = cur.t;
    }
    if (cur.c || cur.t) draftBundle.research.plan[id] = cur;
    else delete draftBundle.research.plan[id];
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderResearch();
    markDirty(true);
  });

  // Tab 5: Career Skills
  $('career-class-select').addEventListener('change', ev => {
    draftBundle.career.activeClass = ev.target.value;
    renderCareerSkills();
    markDirty(true);
  });
  $('career-season-select').addEventListener('change', ev => {
    draftBundle.career.season = ev.target.value;
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderCareerSkills();
    markDirty(true);
  });
  $('career-level-input').addEventListener('change', ev => {
    draftBundle.career.classLevel = Number(ev.target.value);
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderCareerSkills();
    markDirty(true);
  });
  $('career-skills-grid').addEventListener('click', ev => {
    const btn = ev.target.closest('[data-cskill]');
    if (!btn) return;
    const sid = btn.dataset.cskill;
    const rank = Number(btn.dataset.rank);
    if (rank > 0) draftBundle.career.skills[sid] = rank;
    else delete draftBundle.career.skills[sid];
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderCareerSkills();
    markDirty(true);
  });

  // Tab 6: Sky Fighter
  $('fighter-top-inputs').addEventListener('change', ev => {
    const el = ev.target;
    const cur = draftBundle.fighter.state.current;
    if (el.id === 'f-level-num') {
      const row = CATALOGS.fighter.levels.find(r => r.level === Number(el.value));
      if (row) cur.level = row.id;
    } else if (el.id === 'f-stage-id') {
      cur.level = Number(el.value);
    } else if (el.id === 'f-evo-num') {
      cur.evolution = Number(el.value);
    } else if (el.id === 'f-chips-num') {
      draftBundle.fighter.state.holdings.chips = Number(el.value);
    } else if (el.id === 'f-parts-num') {
      draftBundle.fighter.state.holdings.parts = Number(el.value);
    }
    if (draftBundle.fighter.state.target.level < cur.level) draftBundle.fighter.state.target.level = cur.level;
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderFighter();
    markDirty(true);
  });
  $('fighter-comp-grid').addEventListener('change', ev => {
    const el = ev.target;
    const comps = Object.values(CATALOGS.fighter.components);
    if (el.dataset.fcompLv !== undefined) {
      const slot = Number(el.dataset.fcompLv);
      const lv = Number(el.value);
      const found = lv ? comps.find(c => c.slot === slot && c.level === lv && c.expPercentage === 0) : null;
      draftBundle.fighter.state.current.components[slot] = found?.id || 0;
    } else if (el.dataset.fcompPct !== undefined) {
      const slot = Number(el.dataset.fcompPct);
      const pct = Number(el.value);
      const curId = draftBundle.fighter.state.current.components[slot];
      const curLv = CATALOGS.fighter.components[curId]?.level || 0;
      const found = curLv ? comps.find(c => c.slot === slot && c.level === curLv && c.expPercentage === pct) : null;
      if (found) draftBundle.fighter.state.current.components[slot] = found.id;
    }
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderFighter();
    markDirty(true);
  });
  $('fighter-mod-grid').addEventListener('change', ev => {
    const el = ev.target;
    if (el.dataset.fmodId !== undefined) {
      const slot = Number(el.dataset.fmodId);
      const id = Number(el.value);
      draftBundle.fighter.state.current.modules[slot] = { id, star: id ? 0 : 0 };
    } else if (el.dataset.fmodStar !== undefined) {
      const slot = Number(el.dataset.fmodStar);
      draftBundle.fighter.state.current.modules[slot].star = Number(el.value);
    }
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderFighter();
    markDirty(true);
  });

  // Tab 7: Survivors
  $('surv-add-btn').addEventListener('click', () => {
    const id = Number($('surv-add-select').value);
    const star = Number($('surv-add-star').value);
    if (!id) return;
    draftBundle.survivors = draftBundle.survivors.filter(s => s.id !== id).concat({ id, star });
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderGearAndSurvivors();
    markDirty(true);
  });
  $('survivor-roster-list').addEventListener('click', ev => {
    const btn = ev.target.closest('[data-del-surv]');
    if (!btn) return;
    const id = Number(btn.dataset.delSurv);
    draftBundle.survivors = draftBundle.survivors.filter(s => s.id !== id);
    draftBundle = validateAccountBundle(draftBundle, CATALOGS);
    renderGearAndSurvivors();
    markDirty(true);
  });
}

function exportBackupJson() {
  const clean = validateAccountBundle(draftBundle, CATALOGS);
  const blob = new Blob([JSON.stringify(clean, null, 2) + '\n'], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `zr-account-hq${clean.profile.hq}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  setStatus(`Exported ${a.download} (${Object.keys(clean.heroes.roster).length} heroes, ${Object.keys(clean.research.plan).length} techs).`);
}

async function copySyncCode() {
  try {
    const code = await encodeSyncCodeAsync(draftBundle, CATALOGS);
    await navigator.clipboard.writeText(code);
    setStatus(`Copied portable sync code (${code.length.toLocaleString('en-US')} chars) to clipboard.`);
  } catch (e) {
    setStatus(`Sync code generated; copy failed (${e.message}).`, true);
  }
}

async function init() {
  try {
    await loadCatalogs();
    savedBundle = readAccountBundle(CATALOGS);
    draftBundle = validateAccountBundle(savedBundle, CATALOGS);
  } catch (e) {
    savedBundle = createEmptyBundle(CATALOGS);
    draftBundle = createEmptyBundle(CATALOGS);
    setStatus(`Failed loading catalogs: ${e.message}`, true);
  }

  wireEvents();
  renderAllEditors();
  renderQueue();
  markDirty(false);

  const hashTab = location.hash.slice(1);
  if (document.querySelector(`[data-tabpanel="${hashTab}"]`)) {
    setTab(hashTab);
  }
}

init();
