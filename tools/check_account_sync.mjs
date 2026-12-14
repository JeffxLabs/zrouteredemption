#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  BASE_BUILDING_IDS,
  BASE_RESEARCH_IDS,
  STORAGE_KEYS,
  applyAccountBundle,
  createEmptyBundle,
  decodeSyncCode,
  diffAccountBundles,
  encodeSyncCode,
  parseAnyImport,
  readAccountBundle,
  summarizeBundleCompletion,
  undoLastAccountImport,
  validateAccountBundle,
} from '../assets/account-bundle.mjs';
import {
  classifyScreenText,
  mergeFindingsToBundle,
  parseOcrText,
} from '../sync/ocr-parser.mjs';

const root = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, root), 'utf8');
const json = rel => JSON.parse(read(rel));

const catalogs = {
  heroes: json('data/heroes_directory.json'),
  progression: json('data/progression.json'),
  research: json('data/research_layout.json'),
  career: json('data/career_skills.json'),
  fighter: json('data/fighter.json'),
  equipment: json('data/equipment.json'),
  gearGuide: json('data/gear-guide.json'),
  exclusive: json('data/exclusive_honor.json'),
  survivors: json('data/survivors.json'),
  cosmetics: json('data/codex_systems.json'),
};

function createMemStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); },
    dump: () => Object.fromEntries(map.entries()),
  };
}

// 1. Career skills dataset integrity
assert.equal(catalogs.career.skills.length, 53, 'Expected 53 total S1/S2 career skills');
assert.equal(catalogs.career.season_caps.S1, 40);
assert.equal(catalogs.career.season_caps.S2, 70);
for (const sk of catalogs.career.skills) {
  assert.ok(sk.id > 0 && sk.max_rank >= 1, `Invalid career skill ${sk.id}`);
  assert.ok(existsSync(new URL(sk.icon, root)), `Missing career icon: ${sk.icon}`);
  assert.ok(!/[\u4e00-\u9fff]|<\/?(?:color|link|u)\b|\{\d+\}/i.test(sk.name), `Dirty skill name: ${sk.name}`);
}

// 2. Full 12-store account-bundle round-trip, harmonization, diff & undo
const store = createMemStorage();
const empty = createEmptyBundle(catalogs);
assert.equal(empty.format, 'zr-account-bundle');

const rich = createEmptyBundle(catalogs);
rich.profile = {
  hq: 28, troopTier: 9, squadPowerM: 18.4, vip: 11, giftLevel: 19,
  season: 'S2', serverDay: 92, buildSpeed: 135, researchSpeed: 165, trainSpeed: 95,
};
rich.base.currentBase = 28;
for (const bid of BASE_BUILDING_IDS) rich.base.buildingLevels[bid] = bid === 1006 ? 1 : 27;
rich.heroes.squad = [50001, 50002, 50003, 50011, 30006];
rich.heroes.roster['50003'] = { owned: true, level: 145, stars: 5, starStep: 0, skills: [20, 20, 20], exclusiveLevel: 0, power: 2400000 };
rich.heroes.roster['50011'] = { owned: true, level: 140, stars: 5, starStep: 0, skills: [20, 20, 20], exclusiveLevel: 20, power: 2200000 };
rich.research.tree = 3;
rich.research.speed = 165;
rich.research.plan['1022'] = { c: 5, t: 5 };
rich.research.plan['3001'] = { c: 4, t: 5 };
rich.career = { activeClass: 'war-leader', classLevel: 45, season: 'S2', skills: { '2118': 1, '2121': 3 } };
rich.fighter.state.current = { level: 170, components: [110850, 120700, 0, 0, 0, 0], evolution: 120, modules: [{ id: 1001, star: 3 }, { id: 0, star: 0 }, { id: 0, star: 0 }, { id: 0, star: 0 }] };
rich.fighter.state.target = JSON.parse(JSON.stringify(rich.fighter.state.current));
rich.fighter.state.holdings = { chips: 890000, parts: 92 };
rich.gear.armory.inv = [{ gear: 100501, lv: 30, pi: 0, qty: 2 }];
rich.survivors = [{ id: 10001, star: 12 }];
rich.cosmetics = [1001, 1003];

const applied = applyAccountBundle(rich, catalogs, { storage: store, saveUndo: true });
assert.equal(applied.base.researchLevels[1022], 5, 'Quick Construction IV c synced into base.researchLevels');
assert.equal(applied.gear.armory.team[0].id, 50001, 'Main squad copied into empty gear armory team');
assert.equal(store.getItem(STORAGE_KEYS.heroSquad), '50001,50002,50003,50011,30006');
assert.equal(JSON.parse(store.getItem(STORAGE_KEYS.base)).schema, 'zroute-base-planner');
assert.equal(JSON.parse(store.getItem(STORAGE_KEYS.fighter)).format, 'zroute-fighter-plan');

const reloaded = readAccountBundle(catalogs, store);
assert.equal(reloaded.profile.hq, 28);
assert.equal(reloaded.heroes.roster['50011'].exclusiveLevel, 20);
assert.equal(reloaded.career.skills['2121'], 3);
assert.equal(reloaded.fighter.state.holdings.chips, 890000);
assert.equal(reloaded.fighter.state.current.components[0], 110850);
assert.equal(reloaded.fighter.state.current.components[1], 120700);
assert.equal(reloaded.survivors[0].star, 12);
assert.deepEqual(reloaded.cosmetics, [1001, 1003]);

// Summary & Sync code round-trip
const kpi = summarizeBundleCompletion(reloaded, catalogs);
assert.equal(kpi.hq, 28);
assert.equal(kpi.fighterLevel, 95);
const syncCode = encodeSyncCode(reloaded, catalogs);
assert.ok(syncCode.startsWith('ZR1U:'));
const decoded = decodeSyncCode(syncCode, catalogs);
assert.equal(decoded.research.plan['3001'].c, 4);

// Diff & selective update + undo
const mod = JSON.parse(JSON.stringify(reloaded));
mod.profile.hq = 29;
const diffs = diffAccountBundles(reloaded, mod, catalogs);
assert.ok(diffs.find(d => d.section === 'profile').changed);
applyAccountBundle(mod, catalogs, { sections: ['profile'], storage: store, saveUndo: true });
assert.equal(readAccountBundle(catalogs, store).profile.hq, 29);
const undone = undoLastAccountImport(catalogs, store);
assert.equal(undone.profile.hq, 28, 'Undo restores previous HQ 28');

// Legacy single-tool JSON parsing & invalid input rejection
const baseLegacy = parseAnyImport(store.getItem(STORAGE_KEYS.base), catalogs);
assert.equal(baseLegacy.kind, 'base-plan');
const profLegacy = parseAnyImport(JSON.stringify({ zr_profile: { hq: 26, vip: 9 } }), catalogs);
assert.equal(profLegacy.kind, 'profile');
assert.equal(profLegacy.bundle.profile.hq, 26);

assert.throws(() => validateAccountBundle({ format: 'bad', version: 1 }, catalogs));
assert.throws(() => parseAnyImport('{broken json', catalogs));
assert.throws(() => parseAnyImport('x'.repeat(2 * 1024 * 1024 + 5), catalogs));

// 3. OCR Text Parser realistic multi-screen tests
const sampleOcr = `
Commander Profile
Base Lv.28 · VIP 11 · Alliance Gift Lv.19 · Server Day 92 · Season S2
Main Squad Power 18.4M · Troop Tier T9
Build Speed +135% · Research Speed +165% · Train Speed +95%
Alpha Research Division Lv.28
Hospital Lv.27 · Drill Ground Lv.28
Squad: Arnold, Carter, Lucian, Yana, Monroe
Luclan Lv.145 5★
Yana Lv.140 4★ Exclusive Weapon Lv.15
Aria UR Lv.130 5★
Quick Construction I 5/5
Quick Construction IV 4/5
War Leader · Class Lv.45
Charge Banner 1/1
Assault 3/5
Sky Fighter Lv.95 Stage 4/5
Evolution Lv.120 · Combat Chips 890K · Fighter Parts 92
Navigator Lv.8 (50%)
Engine Lv.7
Warrior - Vanguard 3★
UR - Rifle Lv.30 x2
Emma 12★
`;

const cls = classifyScreenText(sampleOcr, catalogs);
assert.ok(cls.detected.includes('profile') && cls.detected.includes('heroes') && cls.detected.includes('fighter'));
const parsed = parseOcrText(sampleOcr, catalogs);
const byKey = new Map(parsed.findings.map(f => [f.id, f]));

assert.equal(byKey.get('profile:hq')?.value, 28);
assert.equal(byKey.get('profile:vip')?.value, 11);
assert.equal(byKey.get('profile:researchSpeed')?.value, 165);
assert.equal(byKey.get('base:b_1007')?.value, 28);
assert.equal(byKey.get('heroes:hero_50003')?.value.level, 145, 'Lucian typo fixed to 50003');
assert.equal(byKey.get('heroes:hero_10007'), undefined, 'Squad header Arnold does not steal next line Lucian level');
assert.equal(byKey.get('heroes:hero_50011')?.value.exclusiveLevel, 15, 'Yana exclusive weapon extracted');
assert.ok(byKey.has('heroes:hero_31003'), 'UR Aria mapped to 31003 instead of 30003');
assert.equal(byKey.get('research:tech_1001')?.value.c, 5);
assert.equal(byKey.get('research:tech_1022')?.value.c, 4);
assert.equal(byKey.get('career:classLevel')?.value, 45);
assert.equal(byKey.get('career:skill_2121')?.value.rank, 3);
assert.equal(byKey.get('fighter:level')?.value, 171, 'Lv.95 Stage 4/5 maps to exact level ID 171');
assert.equal(byKey.get('fighter:comp_0')?.value.id, 110850, 'Navigator Lv.8 (50%) maps to 110850');
assert.equal(byKey.get('fighter:comp_1')?.value.id, 120700, 'Engine Lv.7 maps to 120700');
assert.equal(byKey.get('fighter:module_0')?.value.id, 1001);
assert.equal(byKey.get('fighter:holding_chips')?.value, 890000);
assert.equal(byKey.get('survivors:surv_10001')?.value.star, 12);

const mergedScan = mergeFindingsToBundle(parsed.findings, catalogs);
assert.ok(mergedScan.touched.includes('fighter') && mergedScan.touched.includes('career'));
const validatedScan = validateAccountBundle(mergedScan.patch, catalogs);
assert.equal(validatedScan.fighter.state.current.level, 171);

// Sequential multi-screen scan preservation check
const scan1 = parseOcrText('Commander Profile · VIP 12 · Navigator Lv.8 (50%)', catalogs);
const draft1 = validateAccountBundle(mergeFindingsToBundle(scan1.findings, catalogs, createEmptyBundle(catalogs)).patch, catalogs);
const scan2 = parseOcrText('Engine Lv.7', catalogs);
const draft2 = validateAccountBundle(mergeFindingsToBundle(scan2.findings, catalogs, draft1).patch, catalogs);
assert.equal(draft2.profile.vip, 12, 'Earlier profile VIP preserved on subsequent partial scan');
assert.equal(draft2.fighter.state.current.components[0], 110850, 'Earlier Navigator preserved when scanning Engine');
assert.equal(draft2.fighter.state.current.components[1], 120700, 'Newly scanned Engine applied cleanly');

// 4. Standalone Python companion CLI (`sync/zr_capture.py`) end-to-end check
const tmpDir = mkdtempSync(join(tmpdir(), 'zr-sync-test-'));
try {
  const txtPath = join(tmpDir, 'screens.txt');
  const outPath = join(tmpDir, 'bundle.json');
  writeFileSync(txtPath, sampleOcr, 'utf8');
  execFileSync('python3', [
    'sync/zr_capture.py',
    '--text', txtPath,
    '--catalog-dir', 'data',
    '--out', outPath,
  ], { cwd: root });
  const cliBundle = validateAccountBundle(JSON.parse(readFileSync(outPath, 'utf8')), catalogs);
  assert.equal(cliBundle.profile.hq, 28);
  assert.equal(cliBundle.research.plan['1022'].c, 4);
  assert.equal(cliBundle.career.skills['2121'], 3);
  assert.equal(cliBundle.fighter.state.current.level, 171);
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}

// 5. Public repo hygiene: verify no personal account IDs or secret keys exist in new files
const forbidden = ['1293263025', '157173571701', 'Apparatchik', 'ZR_TABLE_KEY'];
for (const rel of ['sync/index.html', 'sync/sync.css', 'sync/sync.mjs', 'sync/ocr-parser.mjs', 'sync/scanner.mjs', 'sync/zr_capture.py', 'assets/account-bundle.mjs', 'data/career_skills.json']) {
  const txt = read(rel);
  for (const needle of forbidden) {
    assert.ok(!txt.includes(needle), `Sensitive identifier ${needle} found in ${rel}`);
  }
}

console.log('OK: Account Sync 12-store round-trip, diff/undo, ZR1 codes, OCR parser, zr_capture.py CLI, and 53 career skills verified.');
