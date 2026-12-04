#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import { starLabel, getCurveRow, upgradeCost, rosterTotals, producerRoiHref } from '../survivors/model.mjs';
import { exclusiveLevelCost, strengthenCost, honorWallCost } from '../gear/exclusive_model.mjs';
import { batchSoldierCost, vipDelta, decoUpgradeCost } from '../troops/model.mjs';
import { calcVsDay, selectVsWeeklyRewards } from '../alliance/model.mjs';
import { digSpeedMultiplier, pullSuccessChance } from '../world/model.mjs';

const root = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, root), 'utf8');
const json = rel => JSON.parse(read(rel));

const tagRx = /<\/?(?:color|link|u|b|i|size)\b/i;
const phRx = /\{\d+\}/;
const romanRx = /[\u2160-\u216f]/;
function auditStrings(val, where) {
  if (typeof val === 'string') {
    assert.ok(!tagRx.test(val), `Rich-text tag leaked in ${where}: ${val}`);
    assert.ok(!phRx.test(val), `Unfilled placeholder leaked in ${where}: ${val}`);
    assert.ok(!romanRx.test(val), `Unicode Roman numeral leaked in ${where}: ${val}`);
  } else if (Array.isArray(val)) {
    val.forEach((x, i) => auditStrings(x, `${where}[${i}]`));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) auditStrings(v, `${where}.${k}`);
  }
}

const seasonTables = json('data/season_tables.json');
const survivors = json('data/survivors.json');
const exclusiveHonor = json('data/exclusive_honor.json');
const baseSystems = json('data/base_systems.json');
const allianceSystems = json('data/alliance_systems.json');
const worldSystems = json('data/world_systems.json');

for (const [name, obj] of [
  ['season_tables.json', seasonTables],
  ['survivors.json', survivors],
  ['exclusive_honor.json', exclusiveHonor],
  ['base_systems.json', baseSystems],
  ['alliance_systems.json', allianceSystems],
  ['world_systems.json', worldSystems],
]) {
  auditStrings(obj, name);
}

// 1. Season 1 & 2 exact tables
assert.equal(seasonTables.s2_alliance_furnace.length, 20);
assert.equal(seasonTables.s2_alliance_furnace[0].coal_max, 200000);
assert.equal(seasonTables.s2_alliance_furnace[19].rare_soil, 2000000);
assert.equal(seasonTables.s2_alliance_furnace[19].overload_temp, 25);
assert.equal(seasonTables.s1_virus_resistance.length, 11);
assert.equal(seasonTables.s1_virus_resistance[0].player_damage_pct, -99);
assert.equal(seasonTables.s1_virus_resistance[10].player_damage_pct, 20);
assert.equal(seasonTables.s1_virus_layers.length, 8);

// 2. Survivors
assert.equal(survivors.survivors.length, 383);
assert.equal(survivors.posts.length, 17);
assert.equal(survivors.vip_radar_workers.length, 6);
assert.equal(starLabel(0), '0★');
assert.equal(starLabel(25), '5★');
const emma = survivors.survivors.find(s => s.name === 'Emma' && s.post === 'Farmer');
const lucas = survivors.survivors.find(s => s.name === 'Lucas' && s.post === 'Builder');
assert.ok(emma && lucas);
assert.equal(getCurveRow(survivors, emma, 25).benefits[20001], 1.525);
assert.equal(upgradeCost(survivors, emma, 0, 25).totalCosts.item_worker_token > 0, true);
assert.equal(getCurveRow(survivors, lucas, 25).benefits[20006], 5715);
const roster = rosterTotals(survivors, [{ id: emma.id, star: 25 }, { id: lucas.id, star: 25 }]);
assert.equal(roster.foodPct, 152.5);
assert.equal(roster.freeSeconds, 5715);
assert.equal(roster.freeMinutes, 95.25);
assert.ok(producerRoiHref(roster).includes('sFood=152.5&sMetal=0&sOil=0&sFree=95.25#producer-roi'));

// 3. Exclusive weapons & Honor Wall
assert.equal(exclusiveHonor.exclusive_weapons.length, 3);
assert.equal(exclusiveHonor.exclusive_weapons[0].universal_shard_name, 'Universal Exclusive Weapon Shard');
assert.equal(exclusiveHonor.exclusive_levels.length, 30);
const exMax = exclusiveLevelCost(exclusiveHonor, exclusiveHonor.exclusive_weapons[0], 0, 30);
assert.equal(exMax.unlockShards, 50);
assert.ok(exMax.upgradeShards > 0 && exMax.totalShards === exMax.unlockShards + exMax.upgradeShards);
const strAtk = strengthenCost(exclusiveHonor, 1, 0, 300);
assert.equal(strAtk.allAtTarget, 1800);
assert.equal(strAtk.ownerAtTarget, 10500);
assert.equal(honorWallCost(exclusiveHonor, 5, false, 0, 100).shards, 1000);
assert.equal(honorWallCost(exclusiveHonor, 5, true, 0, 100).shards, 2000);
assert.equal(honorWallCost(exclusiveHonor, 5, false, 0, 600).toHp, 300000);
assert.equal(honorWallCost(exclusiveHonor, 4, false, 0, 600).toHp, 150000);
assert.equal(honorWallCost(exclusiveHonor, 3, false, 0, 600).toHp, 75000);

// 4. Troops, VIP & Decorations
assert.equal(baseSystems.soldiers.tiers.length, 10);
assert.equal(baseSystems.soldiers.restraints.length, 6);
const t10 = baseSystems.soldiers.tiers[9];
const t10Batch = batchSoldierCost(t10, 1000, 100, 'train');
assert.equal(t10Batch.food, 7000000);
assert.equal(t10Batch.metal, 7000000);
assert.equal(t10Batch.baseSec, 220000);
assert.equal(t10Batch.boostedSec, 110000);
assert.equal(t10Batch.vsTrainPoints, 120000);
assert.equal(baseSystems.vip.levels.length, 18);
assert.equal(vipDelta(baseSystems.vip, 1, 18).expNeeded, 50000000);
assert.equal(baseSystems.decorations.items.length, 46);
const tesla = baseSystems.decorations.items.find(d => d.id === 10001);
const teslaMax = decoUpgradeCost(tesla, 0, tesla.levels.length - 1);
assert.ok(teslaMax.totalCost > 0 && teslaMax.toB[20005] === 0.45);

// 5. VS Duel & Alliance Tech & Gifts
assert.equal(allianceSystems.vs_duel.days.length, 6);
assert.match(read('alliance/index.html'), /<input\b[^>]*id="vs-season"[^>]*\bchecked\b/);
const day4 = allianceSystems.vs_duel.days[3];
assert.equal(day4.chests.length, 9);
assert.equal(day4.chests[8].goal, 7190000);
assert.equal(day4.season_chests.length, 9);
const vsDefault = calcVsDay(day4);
assert.equal(vsDefault.rows.length, 8);
assert.ok(vsDefault.rows.some(r => r.id === 13028));
assert.ok(vsDefault.chests[8].rewards.some(r => r.name === 'Universal Exclusive Weapon Shard'));
assert.ok(vsDefault.chests[8].rewards.some(r => r.name === 'Advanced Wingman Component'));
const urShardSrc = day4.sources.find(s => s.id === 1378);
const diamondSrc = day4.sources.find(s => s.id === 1366);
const vsRes = calcVsDay(day4, { [urShardSrc.id]: 100, [diamondSrc.id]: 1000 }, { globalPct: 100, byBenefitId: {} }, false);
assert.equal(vsRes.totalPoints, 100 * 10500 * 2 + 1000 * 35);
assert.equal(vsRes.rows.length, 7);
assert.equal(vsRes.chests[8].rewards.some(r => r.name === 'Universal Exclusive Weapon Shard'), false);
const s1Weekly = selectVsWeeklyRewards(allianceSystems.vs_duel.weekly_rewards);
assert.equal(s1Weekly.length, 3);
assert.ok(s1Weekly.every(w => w.stage_id === 580010001));
assert.ok(s1Weekly.some(w => w.score === 1000000));
const stdWeekly = selectVsWeeklyRewards(allianceSystems.vs_duel.weekly_rewards, false);
assert.equal(stdWeekly.length, 3);
assert.ok(stdWeekly.every(w => w.stage_id === 570010001));
assert.ok(stdWeekly.some(w => w.score === 200000));
const allTechNames = allianceSystems.alliance_tech.trees.flatMap(t => t.techs.map(x => x.name));
assert.ok(allTechNames.includes('Food Output I'));
assert.ok(allTechNames.includes('Food Output II'));
assert.equal(allianceSystems.alliance_tech.trees.reduce((s, t) => s + t.techs.length, 0), 58);
assert.equal(allianceSystems.alliance_gifts.levels.length, 40);

// 6. Capitol, Mech Cities, Radar, Recruitment
assert.equal(worldSystems.capitol.titles.length, 10);
assert.equal(worldSystems.capitol.decrees.length, 6);
assert.equal(worldSystems.mech_cities.levels.length, 12);
assert.equal(worldSystems.mech_cities.map_summary.reduce((s, r) => s + r.count, 0), 486);
assert.equal(worldSystems.radar.levels.length, 15);
assert.equal(digSpeedMultiplier(10), 100);
assert.equal(worldSystems.recruitment.pools.length, 5);
assert.ok(Math.abs(pullSuccessChance(10, 1) - 10) < 1e-9);
assert.ok(pullSuccessChance(10, 50) > 99);

// 7. Routes, HTML links & sw.js precache checks
const routes = ['season-2/index.html', 'gear/exclusive.html', 'survivors/index.html', 'troops/index.html', 'alliance/index.html', 'world/index.html'];
const files = runInNewContext(read('sw.js') + ';ASSETS', { self: { addEventListener() {} } });
assert.equal(new Set(files).size, files.length, 'sw.js ASSETS contains duplicate entries');
for (const f of files) {
  assert.ok(existsSync(new URL(f.split('?')[0], root)), `Missing sw.js precache target: ${f}`);
}
for (const rel of [
  './data/season_tables.json', './data/survivors.json', './data/exclusive_honor.json',
  './data/base_systems.json', './data/alliance_systems.json', './data/world_systems.json',
  './gear/exclusive.html', './survivors/', './troops/', './alliance/', './world/',
]) {
  assert.ok(files.includes(rel), `sw.js missing new precache entry: ${rel}`);
}
const rx = /\b(?:href|src)="([^"]+)"/g;
for (const route of routes) {
  const baseUrl = new URL(route, root);
  for (const [, link] of read(route).matchAll(rx)) {
    const target = new URL(link, baseUrl);
    assert.ok(existsSync(target.pathname), `Broken link in ${route}: ${link}`);
  }
}

console.log('OK: expanded build-362 datasets, 5 model calculators, HTML links, and sw.js precache verified.');
