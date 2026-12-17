#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import { filterCityGroups, lookupServerSeasons, lookupGoldLeague } from '../world/model.mjs';
import { multiDrawChance, expectedDraws, filterShopEntries, filterEscortTrucks } from '../events/model.mjs';
import { filterMonsters, filterRallies, filterSiegeByStage } from '../pve/model.mjs';
import {
  sumOwnedCosmeticBenefits,
  calcSpeedupDiamonds,
  calcResourceDiamonds,
  calcFortressBuffTotal,
  calcKingCrossServerBuff,
  calcVipLoginPoints,
  calcAllianceCapacity,
  calcScoutCost,
  calcInstanceDamageMod,
} from '../codex/model.mjs';

const root = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, root), 'utf8');
const json = rel => JSON.parse(read(rel));
const sha256 = rel => createHash('sha256').update(readFileSync(new URL(rel, root))).digest('hex');

const tagRx = /<\/?(?:color|link|u|b|i|size)\b/i;
const phRx = /\{\d+\}/;
const romanRx = /[\u2160-\u216f]/;
const cjkRx = /[\u4e00-\u9fff\u3400-\u4dbf]/;

function auditStrings(val, where) {
  if (typeof val === 'string') {
    assert.ok(!tagRx.test(val), `Rich-text tag leaked in ${where}: ${val}`);
    assert.ok(!phRx.test(val), `Unfilled placeholder leaked in ${where}: ${val}`);
    assert.ok(!romanRx.test(val), `Unicode Roman numeral leaked in ${where}: ${val}`);
    assert.ok(!cjkRx.test(val), `Unlocalized CJK leaked in ${where}: ${val}`);
  } else if (Array.isArray(val)) {
    val.forEach((x, i) => auditStrings(x, `${where}[${i}]`));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) auditStrings(v, `${where}.${k}`);
  }
}

const survivors = json('data/survivors.json');
const worldSystems = json('data/world_systems.json');
const heroOutfits = json('data/hero_outfits.json');
const worldMatchmaking = json('data/world_matchmaking.json');
const eventsShops = json('data/events_shops.json');
const pveSystems = json('data/pve_systems.json');
const codexSystems = json('data/codex_systems.json');

for (const [name, obj] of [
  ['hero_outfits.json', heroOutfits],
  ['world_matchmaking.json', worldMatchmaking],
  ['events_shops.json', eventsShops],
  ['pve_systems.json', pveSystems],
  ['codex_systems.json', codexSystems],
]) {
  auditStrings(obj, name);
}

// 1. Survivors & Mech City upgrades
assert.equal(survivors.survivors.length, 383);
for (const s of survivors.survivors) {
  assert.ok(s.portrait, `Missing portrait on survivor ${s.id}`);
  assert.ok(existsSync(new URL(`assets/survivors/${s.portrait}`, root)), `Missing survivor portrait file: ${s.portrait}`);
}
assert.equal(worldSystems.mech_cities.city_groups.reduce((acc, g) => acc + g.count, 0), 654);
const nerfedGroups = filterCityGroups(worldSystems.mech_cities.city_groups, { nerfedOnly: true });
assert.equal(nerfedGroups.reduce((acc, g) => acc + g.count, 0), 8);

// 2. Hero outfits & matchmaking models
assert.equal(heroOutfits.configured_appearances.length, 14);
assert.equal(heroOutfits.client_art_only_teasers.length, 4);
for (const a of [...heroOutfits.configured_appearances, ...heroOutfits.client_art_only_teasers]) {
  assert.ok(existsSync(new URL(`assets/heroes/outfits/${a.art}`, root)), `Missing outfit art: ${a.art}`);
}
assert.equal(worldMatchmaking.world_seasons.length, 20);
assert.equal(worldMatchmaking.alliance_gold_league.length, 3);
assert.equal(worldMatchmaking.zone_season_rewards.length, 7);
const s150Seasons = lookupServerSeasons(worldMatchmaking, 150);
assert.ok(s150Seasons.some(x => x.seasonRow.id === 10010 && x.seasonRow.is_new_in_live && x.group.includes(150)));
assert.ok(lookupServerSeasons(worldMatchmaking, 117).length >= 1);
assert.ok(lookupGoldLeague(worldMatchmaking, 1).length >= 1);

// 3. Events & Shops models & data
assert.equal(eventsShops.black_market.symbols.length, 9);
assert.equal(eventsShops.black_market.combos.length, 19);
assert.equal(eventsShops.black_market.daily_milestones.length, 15);
assert.equal(eventsShops.replacement_rewards.tiers.length, 30);
assert.equal(eventsShops.shops.length, 47);
assert.equal(eventsShops.escort.trucks.length, 180);
assert.equal(multiDrawChance(10, 0), 0);
assert.ok(Math.abs(multiDrawChance(10, 1) - 10) < 1e-9);
assert.ok(multiDrawChance(10, 50) > 99);
assert.equal(expectedDraws(25), 4);
assert.equal(expectedDraws(0), Infinity);
assert.ok(filterShopEntries(eventsShops.shops, { query: 'Hero Lucky Coin' }).length >= 1);
const hq30Trucks = filterEscortTrucks(eventsShops.escort.trucks, 30, 6);
assert.ok(hq30Trucks.length >= 1 && hq30Trucks.every(t => t.rarity === 6));

// 4. PvE models & data
assert.equal(pveSystems.monsters.length, 1091);
assert.equal(pveSystems.rallies.length, 1034);
assert.equal(pveSystems.dawn_break.length, 15);
assert.ok(pveSystems.dawn_break.every(d => d.one_time_soldier === 99));
assert.equal(pveSystems.abyss_boss.length, 18);
assert.equal(pveSystems.zombie_siege.waves.length, 180);
assert.equal(pveSystems.zombie_siege.rewards.length, 111);
assert.equal(pveSystems.queen_revenge.length, 75);
for (const m of [...pveSystems.monsters, ...pveSystems.rallies]) {
  if (m.portrait) {
    assert.ok(existsSync(new URL(`assets/pve/${m.portrait}`, root)), `Missing PvE portrait: ${m.portrait}`);
  }
}
assert.ok(filterMonsters(pveSystems.monsters, { minLevel: 1, maxLevel: 5 }).length > 0);
assert.ok(filterRallies(pveSystems.rallies, { maxHq: 30 }).length > 0);
const siegeStage1 = filterSiegeByStage(pveSystems.zombie_siege, 1);
assert.equal(siegeStage1.waves.length, 20);
assert.equal(siegeStage1.rewards.length, 11);

// 5. Codex models & data
assert.equal(codexSystems.faq_guides.length, 20);
for (const g of codexSystems.faq_guides) {
  for (const st of g.steps) {
    if (st.image) {
      assert.ok(existsSync(new URL(`assets/codex/faq/${st.image}`, root)), `Missing FAQ image: ${st.image}`);
    }
  }
}
assert.equal(codexSystems.cosmetics.length, 116);
assert.equal(codexSystems.march_skins.length, 6);
assert.equal(codexSystems.badges.length, 26);
assert.equal(codexSystems.fireworks.length, 3);
assert.equal(codexSystems.formulas.length, 19);
assert.equal(codexSystems.profession_card_pools.length, 2);
const cosSum = sumOwnedCosmeticBenefits(codexSystems.cosmetics, [codexSystems.cosmetics[0].id]);
assert.ok(cosSum.length >= 1);
assert.equal(calcSpeedupDiamonds(0), 0);
assert.equal(calcSpeedupDiamonds(3600), 180);
assert.equal(calcResourceDiamonds('food', 2500), 3);
assert.equal(calcResourceDiamonds('metal', 401), 2);
assert.equal(calcResourceDiamonds('oil', 50), 1);
assert.equal(calcFortressBuffTotal(10, 3), 17.5);
assert.equal(calcKingCrossServerBuff(10, 3), 7.5);
assert.equal(calcVipLoginPoints(30, 10), 600);
assert.equal(calcAllianceCapacity(10), 100);
assert.equal(calcScoutCost(5), 1500);
assert.deepEqual(calcInstanceDamageMod(10), { bonus: 0.2, reduction: 0.1 });

// 6. SHA-256 verification of all 119 exported post-launch WebPs
let artChecked = 0;
for (const folder of ['survivors', 'heroes/outfits', 'world', 'pve', 'codex/faq']) {
  const manifest = json(`assets/${folder}/sources.json`);
  const entries = Object.entries(manifest.sprites || {});
  assert.equal(entries.length, manifest.count, `Sprite count mismatch in assets/${folder}/sources.json`);
  for (const [key, meta] of entries) {
    const rel = `assets/${folder}/${key}.webp`;
    assert.ok(existsSync(new URL(rel, root)), `Missing exported WebP: ${rel}`);
    assert.equal(sha256(rel), meta.webp_sha256, `SHA-256 mismatch for ${rel}`);
    artChecked++;
  }
}
assert.equal(artChecked, 119);

// 7. HTML link integrity & sw.js precache verification
const htmlRoutes = [
  'index.html',
  'survivors/index.html',
  'heroes/index.html',
  'world/index.html',
  'season-2/index.html',
  'events/index.html',
  'pve/index.html',
  'codex/index.html',
];
const rx = /\b(?:href|src)="([^"]+)"/g;
for (const route of htmlRoutes) {
  const baseUrl = new URL(route, root);
  const staticHtml = read(route).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
  for (const [, link] of staticHtml.matchAll(rx)) {
    if (/^(?:https?:|#|mailto:|javascript:|data:)/i.test(link)) continue;
    const target = new URL(link.split('?')[0], baseUrl);
    assert.ok(existsSync(target.pathname), `Broken link in ${route}: ${link}`);
  }
}

const files = runInNewContext(read('sw.js') + ';ASSETS', { self: { addEventListener() {} } });
assert.equal(new Set(files).size, files.length, 'sw.js ASSETS has duplicates');
for (const f of files) {
  assert.ok(existsSync(new URL(f.split('?')[0], root)), `Missing sw.js precache asset: ${f}`);
}
for (const required of [
  './events/', './pve/', './codex/',
  './data/events_shops.json', './data/pve_systems.json', './data/codex_systems.json',
  './data/hero_outfits.json', './data/world_matchmaking.json',
  './assets/world/city-warfare.webp', './assets/world/radar-banner.webp',
  './assets/pve/Pic_zombie_01.webp',
  './assets/survivors/Pic_WorkerHalf_01.webp',
  './assets/heroes/outfits/monroe_skin01.webp',
]) {
  assert.ok(files.includes(required), `sw.js missing required precache entry: ${required}`);
}

console.log('OK: post-launch datasets, calculators, 119 WebP SHA-256 receipts, HTML routes, and sw.js precache verified.');
