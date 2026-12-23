#!/usr/bin/env node
// What's New page, Season 2 guide, official covers, joiner drops, and counts quoted in page copy.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import { splitSteps } from '../assets/live-guide.mjs';
import { filterRallies } from '../pve/model.mjs';
import { decoUpgradeCost } from '../troops/model.mjs';

const root = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, root), 'utf8');
const json = rel => JSON.parse(read(rel));
const num = n => n.toLocaleString('en-US');
const guide = json('data/live_guide.json');
const pins = json('data/post-launch-systems-sources.json').source;
assert.equal(guide.source.catalog_version, pins.catalog_version);

// Client text: every key resolves in every language the client ships, with no markup or placeholders left.
const keys = new Set();
(function walk(v, field) {
  if (Array.isArray(v)) v.forEach(x => walk(x, field));
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, k));
  else if (['desc', 'task', 'title', 'rules', 't', 'text_only'].includes(field) || (field === 'name' && /_/.test(v))) keys.add(v);
})({ ...guide, source: null }, '');
assert.ok(keys.size > 140, `Only ${keys.size} text keys`);
for (const lang of ['en', 'fr', 'ru', 'tr', 'pl', 'es', 'pt', 'de', 'ko', 'ja', 'th']) {
  const text = json(`data/live_guide_text/${lang}.json`);
  for (const key of keys) assert.ok(text[key], `${lang}: missing ${key}`);
  for (const [key, value] of Object.entries(text)) assert.ok(!/<\/?(?:color|size|b|i|u|link)\b|\{\d+\}|[\u2160-\u216f]/i.test(value), `${lang}: markup in ${key}`);
}
assert.deepEqual([guide.season2.countdown.length, guide.season2.rules.length, guide.season2.manual.warm.length, guide.season2.manual.cold.length], [7, 7, 10, 9]);
assert.deepEqual(splitSteps('1. One\n2. Two\nmore\n3、Three'), ['One', 'Two more', 'Three']);
assert.deepEqual(splitSteps('No numbers'), ['No numbers']);

// Art: receipts match the files, and every referenced picture exists.
for (const folder of ['assets/covers', 'assets/season-2/polar', 'assets/updates']) {
  const receipt = json(`${folder}/sources.json`);
  assert.equal(receipt.catalog, pins.catalog_version);
  assert.deepEqual(readdirSync(new URL(folder, root)).filter(f => f.endsWith('.webp')).sort(), Object.keys(receipt.sprites).map(k => `${k}.webp`).sort());
  for (const [key, row] of Object.entries(receipt.sprites)) {
    assert.equal(createHash('sha256').update(readFileSync(new URL(`${folder}/${key}.webp`, root))).digest('hex'), row.webp_sha256, `${folder}/${key}`);
  }
}
const art = [
  ...guide.season2.countdown.map(d => `season-2/polar/${d.art}`), ...guide.season2.rules.map(r => `season-2/polar/${r.art}`),
  ...guide.season2.rules.flatMap(r => r.points).filter(p => p.icon).map(p => `season-2/polar/${p.icon}`),
  ...guide.new_year.events.map(e => `updates/${e.art}`), ...guide.new_year.items.map(i => `updates/${i.icon}`),
];
for (const file of art) assert.ok(existsSync(new URL(`assets/${file}.webp`, root)), `Missing ${file}`);

// Joiner drops: pools exist, chances add up, and search reaches them.
const pve = json('data/pve_systems.json');
const withDrops = pve.rallies.filter(r => r.join_drops.length);
const alwaysOn = withDrops.filter(r => r.join_drops.some(id => !pve.join_drop_pools[id].event_only));
for (const r of withDrops) for (const id of r.join_drops) assert.ok(pve.join_drop_pools[id], `Rally ${r.id}: no pool ${id}`);
for (const [id, pool] of Object.entries(pve.join_drop_pools)) {
  assert.ok(Math.abs(pool.entries.reduce((sum, e) => sum + e.chance, 0) - 100) < 0.2, `Pool ${id} does not total 100%`);
}
assert.ok(filterRallies(pve.rallies, { pools: pve.join_drop_pools, query: 'gear material chest' }).length >= alwaysOn.length);

// Numbers quoted in page copy must match the data they describe.
const updates = read('updates/index.html');
const decoration = json('data/base_systems.json').decorations.items.find(d => d.id === guide.decoration.id);
const deco = decoUpgradeCost(decoration, 0, decoration.levels.length - 1);
const heroes = json('data/heroes.json').playable_heroes;
const perLevel = id => heroes.find(h => h.id === id).level_benefits[0].value;
assert.deepEqual([perLevel(31003), perLevel(31001)], [0.005, 0.0025]);
for (const text of [`${withDrops.length} rally targets`, `On ${alwaysOn.length} of them`, `Another ${deco.totalCost} copies`, `+${num(deco.toB[10002])} Hero HP`,
  `+${num(deco.toB[10003])} Hero ATK`, `+${deco.toB[10004]} Hero DEF`, `+${deco.toB[10001]} Command`, pins.catalog_version]) assert.ok(updates.includes(text), `updates page: ${text}`);
const covered = new Set(json('data/svs_events.json').capitol_and_warzone.clash_of_eight_nations.reward_groups.flatMap(g => g.servers.split(',').filter(Boolean).flatMap(part => {
  const [a, b = a] = part.split('-').map(Number);
  return Array.from({ length: Math.min(b, 400) - a + 1 }, (_, i) => a + i);
})));
for (let s = 97; s <= 160; s++) assert.ok(!covered.has(s), `Server ${s} is still in a reward group`);
const codex = json('data/codex_systems.json'), shops = json('data/events_shops.json').shops.length;
const decorations = json('data/base_systems.json').decorations.items.length, passes = json('data/deep_systems.json').economy_deep.battle_passes.length;
const home = read('index.html');
const cosmetics = json('data/cosmetics.json').items.length;
for (const [page, texts] of Object.entries({
  'pve/index.html': [`${num(pve.monsters.length)} world monsters`, `${num(pve.rallies.length)} rally targets`],
  'codex/index.html': [`Badges (${codex.badges.length})`, `Field Guides (${codex.faq_guides.length})`],
  'events/index.html': [`${shops} Exchange Shops`, `Battle Passes (${passes})`],
  'troops/index.html': [`all ${decorations} base decorations`],
  'index.html': [`${num(pve.monsters.length)} monsters, ${num(pve.rallies.length)} rallies`, `${shops} shops`, `all ${decorations} base decorations`],
})) for (const text of texts) assert.ok(read(page).includes(text), `${page}: expected “${text}”`);

// Links, covers and offline files.
const cached = runInNewContext(read('sw.js') + ';ASSETS', { self: { addEventListener() {} } });
for (const page of ['updates/index.html', 'season-2/index.html', 'index.html']) {
  for (const [, link] of read(page).matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https?:|#|data:)/.test(link)) continue;
    const url = new URL(link.split('?')[0], new URL(page, root)), [path, hash] = url.href.split('#');
    const file = new URL(path.endsWith('/') ? `${path}index.html` : path);
    assert.ok(existsSync(file), `${page}: broken link ${link}`);
    if (hash && !/^hero-/.test(hash) && hash !== 'producer-roi'
      && !(link.startsWith('../cosmetics/') && json('data/cosmetics.json').groups.some(g => g.id === hash))) assert.ok(readFileSync(file, 'utf8').includes(`id="${hash}"`), `${page}: no #${hash}`);
  }
}
for (const file of ['./updates/', './updates/updates.mjs', './season-2/guide.mjs', './assets/live-guide.mjs', './data/live_guide.json', './data/live_guide_text/en.json']) assert.ok(cached.includes(file), `sw.js missing ${file}`);
for (const page of ['troops', 'pve', 'events', 'survivors', 'world', 'alliance', 'svs', 'codex', 'gear', 'season-2', 'updates']) {
  assert.match(read(`${page}/index.html`), /<header class="cover art-cover"[^>]*><img class="cover-art" src="\.\.\/assets\/covers\/[\w-]+\.webp"/, `${page}: cover`);
}
console.log(`OK: ${keys.size} guide strings in 11 languages, ${art.length} pictures, ${withDrops.length} rallies with joiner drops, page counts match data.`);
