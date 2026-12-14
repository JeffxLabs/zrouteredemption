#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import {
  calcMadVeinScore,
  madVeinChestStatus,
  calcPandoraProjection,
  calcChampionOdds,
  filterSecretTasks,
} from '../svs/model.mjs';
import { drawsForConfidence, estimateBlackMarketKeys, calcDailyEscortYield } from '../events/model.mjs';
import { scorePveEfficiency } from '../pve/model.mjs';
import { soldiersForVsPoints } from '../troops/model.mjs';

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

const svs = json('data/svs_events.json');
const itemIcons = json('data/item_icons.json');
const baseSystems = json('data/base_systems.json');
const worldSystems = json('data/world_systems.json');
const eventsShops = json('data/events_shops.json');
const codexSystems = json('data/codex_systems.json');

auditStrings(svs, 'svs_events.json');
auditStrings(itemIcons, 'item_icons.json');

// 1. svs_events.json structure
assert.equal(svs.mad_vein.stages.length, 5);
assert.equal(svs.mad_vein.sources.length, 4);
assert.equal(svs.mad_vein.waves.length, 57);
assert.equal(svs.mad_vein.waves.filter(w => w.is_major_eruption).length, 9);
assert.equal(svs.mad_vein.zones.length, 5);
const mvCfgKeys = Object.keys(svs.mad_vein.activity_chests);
assert.equal(mvCfgKeys.length, 3);
for (const k of mvCfgKeys) {
  assert.equal(svs.mad_vein.activity_chests[k].length, 9);
  assert.equal(svs.mad_vein.ranking_rewards[k].alliance.length + svs.mad_vein.ranking_rewards[k].personal.length, 15);
}
assert.equal(svs.capitol_and_warzone.buildings.length, 10);
assert.equal(svs.capitol_and_warzone.occupation_tiers.length, 7);
assert.equal(svs.capitol_and_warzone.target_rewards.length, 5);
assert.equal(svs.capitol_and_warzone.state_rewards.length, 8);
assert.equal(svs.capitol_and_warzone.leaderboard_rewards.length, 9);
assert.equal(svs.capitol_and_warzone.clash_of_eight_nations.scores.length, 10);
assert.equal(svs.capitol_and_warzone.clash_of_eight_nations.tasks.length, 18);
assert.equal(svs.capitol_and_warzone.clash_of_eight_nations.rewards.length, 48);
assert.equal(svs.capitol_and_warzone.retake_warzone.bosses.length, 18);
assert.equal(svs.capitol_and_warzone.retake_warzone.buffs.length, 6);
assert.equal(svs.pandora.forts.length, 11);
assert.equal(svs.pandora.oil_wells_count, 50);
assert.equal(svs.pandora.player_rewards.length, 8);
assert.equal(svs.pandora.union_rewards.length, 6);
assert.equal(svs.rust_city.forts.length, 15);
assert.equal(svs.rust_city.titles.length, 13);
assert.equal(svs.rust_city.personal_rewards.length, 6);
assert.equal(svs.rust_city.achievements.length, 18);
assert.equal(svs.gold_league.rank_settings.length, 3);
assert.equal(svs.gold_league.tier_rewards.length, 9);
assert.equal(svs.gold_league.server_groups.length, 9);
assert.equal(svs.champion_duel.phases.length, 8);
assert.equal(svs.champion_duel.odds.length, 21);
assert.equal(svs.champion_duel.tasks.length, 53);
assert.equal(svs.recurring_modes.arms_race.stages.length, 5);
assert.equal(svs.recurring_modes.arms_race.daily_chests.length, 3);
assert.equal(svs.recurring_modes.arena.modes.length, 4);
assert.equal(svs.recurring_modes.alliance_boss.levels.length, 12);
assert.equal(svs.recurring_modes.secret_tasks.length, 70);

// 2. Unit tests for new model calculators
const mvScore = calcMadVeinScore({
  darkZoneMin: 10,
  fragments: 2,
  fragmentGatherMin: 1,
  rawOres: 1,
  rawGatherMin: 1,
  rawBaseMin: 100, // capped at 108,000 per ore
  crystals: 1,
  crystalGatherMin: 1,
  crystalBaseMin: 100, // capped at 432,000 per crystal
});
assert.equal(mvScore.darkZonePts, 24000);
assert.equal(mvScore.fragmentPts, 3000);
assert.equal(mvScore.rawGatherPts, 6300);
assert.equal(mvScore.rawBasePts, 108000);
assert.equal(mvScore.crystalGatherPts, 15600);
assert.equal(mvScore.crystalBasePts, 432000);
assert.equal(mvScore.total, 588900);

const mvChest = madVeinChestStatus(svs.mad_vein.activity_chests[mvCfgKeys[0]], 588900);
assert.equal(mvChest.unlockedCount, 8);
assert.equal(mvChest.neededForNext, 11100);

const panProj = calcPandoraProjection(svs.pandora.forts, [1], 10);
assert.equal(panProj.fortCount, 1);
assert.ok(panProj.playerPoints > 0 && panProj.unionTotalPoints > 0);

const cdOdds = calcChampionOdds(svs.champion_duel.odds, 4, 5, 1000);
assert.equal(cdOdds.multiplier, 4);
assert.equal(cdOdds.grossReturn, 4000);
assert.equal(cdOdds.netProfit, 3000);
assert.equal(cdOdds.refundOnLoss, 1000);
assert.ok(filterSecretTasks(svs.recurring_modes.secret_tasks, { quality: 5 }).length > 0);

// Events, PvE & Troops new helpers
assert.equal(drawsForConfidence(50, 0.75), 2);
assert.equal(drawsForConfidence(0, 0.9), Infinity);
const bmEst = estimateBlackMarketKeys(eventsShops.black_market, 100);
assert.equal(bmEst.sweepUnlocked, true);
assert.equal(bmEst.skipUnlocked, true);
assert.equal(bmEst.expectedBySymbol.length, 9);
const dailyEscort = calcDailyEscortYield(eventsShops.escort.trucks[0], 4);
assert.equal(dailyEscort[0].count, eventsShops.escort.trucks[0].rewards[0].count * 4);

const effOk = scorePveEfficiency({ stamina: 10, rec_power: 1000, rewards: [{ id: 'res_5', count: 5000 }] }, 2000);
assert.equal(effOk.expPerStam, 500);
assert.equal(effOk.powerStatus, 'ok');
assert.equal(scorePveEfficiency({ stamina: 10, rec_power: 1200, rewards: [] }, 1000).powerStatus, 'near');
assert.equal(scorePveEfficiency({ stamina: 10, rec_power: 1500, rewards: [] }, 1000).powerStatus, 'hard');

const t10 = baseSystems.soldiers.tiers[9];
const solve = soldiersForVsPoints(t10, 120000, 100, 100);
assert.equal(solve.count, 500);

// 3. Verify all 7 new WebP asset folders against SHA-256 receipts
let totalNewSprites = 0;
for (const folder of ['svs', 'troops', 'world/capitol', 'events', 'codex/cosmetics', 'codex/badges', 'items']) {
  const manifest = json(`assets/${folder}/sources.json`);
  const entries = Object.entries(manifest.sprites || {});
  assert.equal(entries.length, manifest.count, `Count mismatch in assets/${folder}/sources.json`);
  for (const [key, meta] of entries) {
    const rel = `assets/${folder}/${key}.webp`;
    assert.ok(existsSync(new URL(rel, root)), `Missing sprite: ${rel}`);
    assert.equal(sha256(rel), meta.webp_sha256, `SHA-256 mismatch: ${rel}`);
    totalNewSprites++;
  }
}
assert.equal(totalNewSprites, 469);

// 4. Verify all icon references in data/item_icons.json & datasets resolve on disk
for (const [iid, rel] of Object.entries(itemIcons)) {
  assert.ok(existsSync(new URL(rel, root)), `Missing mapped item icon ${iid} -> ${rel}`);
}
for (const t of baseSystems.soldiers.tiers) {
  assert.ok(t.icon && existsSync(new URL(`assets/troops/${t.icon}`, root)), `Missing soldier icon ${t.level}`);
}
for (const d of baseSystems.decorations.items) {
  assert.ok(d.icon && existsSync(new URL(`assets/troops/${d.icon}`, root)), `Missing deco icon ${d.id}`);
}
for (const ct of worldSystems.capitol.titles) {
  assert.ok(ct.icon && existsSync(new URL(`assets/world/capitol/${ct.icon}`, root)), `Missing capitol title icon ${ct.id}`);
}
for (const cd of worldSystems.capitol.decrees) {
  assert.ok(cd.icon && existsSync(new URL(`assets/world/capitol/${cd.icon}`, root)), `Missing capitol decree icon ${cd.id}`);
}
for (const sym of eventsShops.black_market.symbols) {
  assert.ok(sym.image && existsSync(new URL(`assets/events/${sym.image}`, root)), `Missing BM symbol ${sym.id}`);
}
for (const b of codexSystems.badges) {
  assert.ok(b.icon && existsSync(new URL(`assets/codex/badges/${b.icon}`, root)), `Missing badge icon ${b.id}`);
}
for (const c of codexSystems.cosmetics) {
  if (c.icon) assert.ok(existsSync(new URL(`assets/codex/cosmetics/${c.icon}`, root)), `Missing cosmetic icon ${c.id}`);
}

// 5. HTML links & sw.js checks
const routes = ['svs/index.html', 'index.html', 'events/index.html', 'pve/index.html', 'codex/index.html', 'troops/index.html', 'world/index.html', 'alliance/index.html'];
const rx = /\b(?:href|src)="([^"]+)"/g;
for (const route of routes) {
  const baseUrl = new URL(route, root);
  const staticHtml = read(route).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
  for (const [, link] of staticHtml.matchAll(rx)) {
    if (/^(?:https?:|#|mailto:|javascript:|data:)/i.test(link)) continue;
    const target = new URL(link.split('?')[0], baseUrl);
    assert.ok(existsSync(target.pathname), `Broken link in ${route}: ${link}`);
  }
}

const files = runInNewContext(read('sw.js') + ';ASSETS', { self: { addEventListener() {} } });
assert.equal(new Set(files).size, files.length, 'sw.js ASSETS contains duplicates');
for (const f of files) {
  assert.ok(existsSync(new URL(f.split('?')[0], root)), `Missing sw.js precache entry: ${f}`);
}
for (const req of ['./svs/', './data/svs_events.json', './data/item_icons.json', './assets/tool-kit.mjs', './assets/svs/volcano-explosion.webp']) {
  assert.ok(files.includes(req), `sw.js missing ${req}`);
}

console.log('OK: SvS events dataset, 4 new/updated calculators, 469 WebP SHA-256 receipts, 321 item icon mappings, HTML links, and sw.js precache verified.');
