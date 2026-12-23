#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { bonusTotals, formatBonus, matches, sourceKinds } from '../cosmetics/model.mjs';

const root = new URL('../', import.meta.url);
const json = rel => JSON.parse(readFileSync(new URL(rel, root), 'utf8'));
const data = json('data/cosmetics.json');
const text = json('data/cosmetics_text/en.json');
const groups = new Set(data.groups.map(g => g.id));

assert.equal(new Set(data.items.map(i => i.id)).size, data.items.length, 'design ids are unique');
for (const item of data.items) {
  assert.ok(groups.has(item.g), `${item.id}: unknown group ${item.g}`);
  assert.ok(text[item.name], `${item.id}: no name`);
  assert.ok(item.src.length, `${item.id}: no source`);
  // Only Capitol office designs belong under "Other"; anything else there is an unhandled source kind.
  if (sourceKinds(item).has('other')) assert.ok(item.src.some(s => s.k === 'office'), `${item.id}: unclassified source`);
  for (const [key, value] of [...item.own, ...item.use]) {
    assert.ok(Number.isFinite(value), `${item.id}: bad bonus ${key}`);
    assert.ok(text[key], `${item.id}: unnamed bonus ${key}`);
  }
}

const sample = [
  { id: 1, own: [['a', 0.015, 1]] },
  { id: 2, own: [['a', 0.02, 1], ['b', 50, 0]] },
  { id: 3, own: [['a', 1, 1]] },
];
const totals = bonusTotals(sample, new Set([1, 2]));
assert.deepEqual(totals.map(t => formatBonus(t.value, t.percent)), ['+3.5%', '+50']);
assert.ok(matches('Harvest Night base', 'night base'));
assert.ok(!matches('Harvest Night', 'march'));

// Every picture the data names is in the repository.
const paths = [...JSON.stringify(data).matchAll(/"(assets\/cosmetics\/[^"]+)"/g)].map(m => m[1]);
for (const path of paths) assert.ok(existsSync(new URL(path, root)), `missing ${path}`);

console.log(`Cosmetics: ${data.items.length} designs, sources and bonuses named`);
