#!/usr/bin/env node
/** Every hand-written sentence, hero write-up and skill effect must exist in all 11 languages. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createTranslator } from '../assets/i18n-core.mjs';

const root = new URL('../', import.meta.url);
const json = rel => JSON.parse(readFileSync(new URL(rel, root), 'utf8'));
const LANGS = ['fr', 'ru', 'tr', 'pl', 'es', 'pt', 'de', 'ko', 'ja', 'zh', 'th'];
const translators = Object.fromEntries(LANGS.map(l => [l, createTranslator(json(`data/i18n_field/${l}.json`))]));
const missing = [];
const check = (lang, text, where) => {
  if (translators[lang](text) === null) missing.push(`${lang} ${where}: ${text.slice(0, 80)}`);
};

const curated = readdirSync(new URL('data/ui_i18n/curated/', root)).filter(f => f.endsWith('.json'));
for (const file of curated) {
  for (const english of Object.keys(json(`data/ui_i18n/curated/${file}`).rows || {})) {
    for (const lang of LANGS) check(lang, english, file);
  }
}

for (const skill of json('data/career_skills.json').skills) {
  for (const rank of skill.ranks) for (const lang of LANGS) check(lang, rank.effect, `career skill ${skill.name}`);
}
for (const note of json('data/svs_events.json').mad_vein.key_notes) for (const lang of LANGS) check(lang, note, 'Mad Vein note');

const insights = json('data/hero_insights.json');
const notes = json('data/hero_notes_i18n.json').strings;
for (const lang of LANGS) {
  const own = json(`data/hero_insights_i18n/${lang}.json`);
  assert.equal(own.global.length, insights.global.length, `${lang}: hero tips`);
  for (const [id, hero] of Object.entries(insights.heroes)) {
    assert.equal(own.heroes[id]?.tips.length, hero.tips.length, `${lang}: hero ${id}`);
    assert.equal(own.heroes[id].tags.length, hero.tags.length, `${lang}: hero ${id} tags`);
  }
  for (const [english, byLang] of Object.entries(notes)) assert.ok(byLang[lang], `${lang}: hero note ${english}`);

  const cosmetics = json(`data/cosmetics_text/${lang}.json`);
  for (const key of Object.keys(json('data/cosmetics_text/en.json'))) assert.ok(cosmetics[key], `${lang}: cosmetics ${key}`);
}

assert.deepEqual(missing, [], `${missing.length} phrases without a translation`);
console.log(`Translations: ${LANGS.length} languages complete for hand-written text, hero write-ups, skill effects and cosmetics`);
