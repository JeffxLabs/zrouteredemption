#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import { calcRustCityProjection } from '../svs/model.mjs';
import { classifyCityPowerStatus, filterMapCities } from '../world/model.mjs';
import { getGiftDropPool, calcAmbushChests } from '../alliance/model.mjs';
import { calcHeroPowerFormula, calcArenaElo, calcDamageSoftCap } from '../codex/model.mjs';
import { analyzeDoomsdayProgress, calcHangupYield } from '../pve/model.mjs';

const root = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, root), 'utf8');
const json = rel => JSON.parse(read(rel));

const tagRx = /<\/?(?:color|link|u|b|i|size)\b/i;
const phRx = /\{\d+\}/;
const romanRx = /[\u2160-\u216f]/;
const cjkRx = /[\u4e00-\u9fff\u3400-\u4dbf]/;
const TRAD_ONLY = new Set([..."體臺繁發現國學車馬門萬與為這樣說話裏後點數據戰龍風長時開關東業無會來從經過對問題書務線愛聲頭號飛單買滿觀廣場圖寶貝報導選擇結業質驗邊進隊員帶據傳轉總讓壓權類觀聽歡樂區處張並變難強職斷還選認負產種術際館顯寫戶條費軍連華陽陰語勝盡遠尋過聯斬"]);

function auditStrings(val, where) {
  if (typeof val === 'string') {
    assert.ok(!tagRx.test(val), `Rich tag leaked in ${where}: ${val}`);
    assert.ok(!phRx.test(val), `Placeholder leaked in ${where}: ${val}`);
    assert.ok(!romanRx.test(val), `Unicode Roman numeral leaked in ${where}: ${val}`);
    assert.ok(!cjkRx.test(val), `CJK leaked in ${where}: ${val}`);
  } else if (Array.isArray(val)) {
    val.forEach((x, i) => auditStrings(x, `${where}[${i}]`));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) auditStrings(v, `${where}.${k}`);
  }
}

const deep = json('data/deep_systems.json');
const wmap = json('data/world_maps.json');
const sidx = json('data/search_index.json');
const svs = json('data/svs_events.json');
const polar = json('data/season2_polar.json');

// 1. Clean-string audits on all new English datasets
auditStrings(deep, 'deep_systems.json');
auditStrings(wmap, 'world_maps.json');
auditStrings(sidx, 'search_index.json');
auditStrings(polar, 'season2_polar.json');

// 2. Dataset completeness checks
assert.equal(deep.alliance_gifts.chests.length, 14);
assert.equal(deep.alliance_gifts.levels.length, 40);
assert.equal(deep.alliance_ambush.levels.length, 12);
assert.equal(deep.formulas_full.length, 63);
assert.equal(deep.hq_roadmap.levels.length, 30);
assert.equal(deep.pve_deep.doomsday_stages.length, 360);
assert.equal(deep.pve_deep.hangup_stages.length, 647);
assert.equal(wmap.cities.length, 654);
assert.equal(wmap.guard_profiles.length, 78);
assert.equal(polar.personal_furnace.levels.length, 30);
assert.equal(polar.titanium_factory.levels.length, 30);
assert.equal(polar.blizzards.waves.length, 26);
assert.equal(polar.nuclear_furnace.tasks.length, 31);
assert.equal(polar.radar_survival.total_events, 467);
assert.equal(wmap.cities.filter(c => c.nerfed_from > 0).length, 8);
assert.ok(sidx.items.length >= 1000, `Expected >= 1000 search items, got ${sidx.items.length}`);

// Validate every Search Index target file & icon resolves cleanly on disk
for (const it of sidx.items) {
  const filePath = it.u.split('#')[0];
  assert.ok(existsSync(new URL(filePath, root)), `Missing search URL target: ${it.u}`);
  if (it.i) assert.ok(existsSync(new URL(it.i, root)), `Missing search icon: ${it.i}`);
}

// 3. Field i18n checks across all 11 non-English dictionaries
const FIELD_LANGS = ['fr', 'ru', 'tr', 'pl', 'es', 'pt', 'de', 'ko', 'ja', 'zh', 'th'];
for (const code of FIELD_LANGS) {
  const dict = json(`data/i18n_field/${code}.json`);
  const keys = Object.keys(dict);
  assert.ok(keys.length >= 50, `Dictionary ${code} too small: ${keys.length}`);
  if (code === 'zh') {
    for (const [k, v] of Object.entries(dict)) {
      const bad = [...String(v)].filter(ch => TRAD_ONLY.has(ch));
      assert.equal(bad.length, 0, `Traditional character in zh.json (${k}): ${bad.join('')}`);
    }
  }
  if (code === 'th') {
    assert.ok(/[\u0e00-\u0e7f]/.test(dict['Commander Profile']), 'th.json missing Thai text for Commander Profile');
  }
}

// 4. Unit tests for all new pure model helpers
const rustSim = calcRustCityProjection(svs.rust_city.forts, [1, 2], 10, 2);
assert.equal(rustSim.fortCount, 2);
assert.ok(rustSim.unionTotalPoints > 0 && rustSim.personalEstimate > 0);

assert.equal(classifyCityPowerStatus(1000000, 1200000), 'ok');
assert.equal(classifyCityPowerStatus(1000000, 800000), 'near');
assert.equal(classifyCityPowerStatus(1000000, 500000), 'hard');
assert.equal(filterMapCities(wmap.cities, { template: 1, nerfedOnly: true }).length, 8);

const pool = getGiftDropPool(deep.alliance_gifts.drop_rates, 1001, 10);
assert.ok(pool.length > 0);
const pctSum = pool.reduce((s, r) => s + r.pct, 0);
assert.ok(pctSum > 98 && pctSum <= 101, `Unexpected drop probability sum: ${pctSum}`);

const amb1 = calcAmbushChests(deep.alliance_ambush.levels[0], 9000000);
assert.equal(amb1.chestsEarned, 10);
assert.equal(amb1.neededForNext, 0);
const amb12 = calcAmbushChests(deep.alliance_ambush.levels[11], 500000000);
assert.equal(amb12.chestsEarned, 2);

assert.ok(calcHeroPowerFormula({ heroLv: 150, starCount: 7, skillTotalLv: 40, tierWeight: 1.2 }) > calcHeroPowerFormula({ heroLv: 150, starCount: 5, skillTotalLv: 40, tierWeight: 1.2 }));
const elo = calcArenaElo(1200, 1330);
assert.equal(elo.winGain, 30);
assert.equal(elo.lossDrop, 14);
assert.equal(calcDamageSoftCap(15000), 15000);
assert.ok(calcDamageSoftCap(100000) < 100000 && calcDamageSoftCap(100000) > 20000);

const ddProg = analyzeDoomsdayProgress(deep.pve_deep.doomsday_stages, 6000000);
assert.ok(ddProg.highestClear > ddProg.highestQuick && ddProg.highestQuick > 0);
const huYield = calcHangupYield(deep.pve_deep.hangup_stages[0], 10, 8);
assert.equal(huYield.hours, 8);
assert.equal(huYield.food, deep.pve_deep.hangup_stages[0][1] * 8);

// 5. All HTML routes wire site-shell.mjs and sw.js caches all new assets with 0 duplicates
const htmlRoutes = [
  'index.html', 'base/index.html', 'heroes/index.html', 'hero-exp/index.html', 'research/index.html',
  'fighter/index.html', 'season-1/index.html', 'season-1/skills/index.html', 'season-2/index.html',
  'gear/index.html', 'gear/squad.html', 'gear/exclusive.html', 'survivors/index.html', 'troops/index.html',
  'alliance/index.html', 'world/index.html', 'svs/index.html', 'events/index.html', 'pve/index.html',
  'codex/index.html', 'promo-codes/index.html', 'sync/index.html', 'updates/index.html',
];
for (const rel of htmlRoutes) {
  const txt = read(rel);
  assert.ok(txt.includes('assets/site-shell.mjs'), `Missing site-shell.mjs on ${rel}`);
  assert.ok(txt.includes('assets/site-shell.css'), `Missing site-shell.css on ${rel}`);
}

const files = runInNewContext(read('sw.js') + ';ASSETS', { self: { addEventListener() {} } });
assert.equal(new Set(files).size, files.length, 'sw.js contains duplicates');
for (const f of files) {
  assert.ok(existsSync(new URL(f.split('?')[0], root)), `Missing sw.js precache entry: ${f}`);
}
for (const req of ['./data/deep_systems.json', './data/world_maps.json', './data/season2_polar.json', './season-2/polar.mjs', './data/search_index.json', './assets/site-shell.mjs', './assets/profile-store.mjs', './assets/field-i18n.mjs', './data/i18n_field/zh.json', './data/career_skills.json', './assets/account-bundle.mjs', './sync/index.html']) {
  assert.ok(files.includes(req), `sw.js missing ${req}`);
}

console.log(`OK: deep_systems (63 formulas, 360 Doomsday, 647 HangUp), world_maps (654 cities, 8 nerfed), season2_polar (${polar.blizzards.waves.length} blizzards), search_index (${sidx.items.length} items), 11 field i18n locales, ${htmlRoutes.length} HTML shells, and sw.js verified.`);
