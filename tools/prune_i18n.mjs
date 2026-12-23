/** Called by build_field_i18n.py: writes data/i18n_field/<lang>.json with only the entries the site's text needs. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { createTranslator, hasWords, squash } from '../assets/i18n-core.mjs';

const root = new URL('../', import.meta.url);
const json = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

/** Every phrase on the pages, with numbers in place of {0}, {1}, … as a reader sees them. */
export const siteText = () => Object.values(json('data/ui_i18n/site_text.json')).flat().map(text => text.replace(/\{(\d+)\}/g, (_, i) => String(+i + 1)));

/** Names and descriptions in the datasets; a page can show any of them once a reader picks another option. */
export function dataText() {
  const out = new Set();
  const skip = /^(post-launch-catalog|build-362|.*-sources|hero_insights|hero_notes|hero_skill_template|model-manifest|lang_)/;
  const walk = value => {
    if (typeof value === 'string') {
      const text = squash(value);
      if (text.length < 600 && hasWords(text) && !/^(assets\/|https?:|UI_|Prefab\/|[a-z0-9]+(_[a-z0-9]+)+$)/i.test(text)) out.add(text);
    } else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  for (const name of readdirSync(new URL('data/', root))) if (name.endsWith('.json') && !skip.test(name)) walk(json(`data/${name}`));
  return [...out];
}

if (process.argv[2]) {
  const file = basename(process.argv[2]);
  const all = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const used = new Set();
  const find = createTranslator(all, used);
  const missing = siteText().filter(text => find(text) === null);
  dataText().forEach(find);
  // Messages that need an action the crawler does not take are only in the hand-written files.
  for (const name of readdirSync(new URL('data/ui_i18n/curated/', root))) {
    const { rows, same = [] } = json(`data/ui_i18n/curated/${name}`);
    for (const key of [...Object.keys(rows), ...same]) if (all[key]) used.add(key); else find(key);
  }
  if (/^(ja|th)\./.test(file)) for (const key of Object.keys(json('data/ui_i18n/ja_th.json').strings)) if (all[key]) used.add(key); else find(key);
  const out = Object.fromEntries([...used].sort().map(key => [key, all[key]]));
  const body = `${JSON.stringify(out)}\n`;
  writeFileSync(new URL(`data/i18n_field/${file}`, root), body);
  console.log(`${file}: ${Object.keys(out).length} entries, ${Math.round(Buffer.byteLength(body) / 1024)} KB, ${missing.length} phrases still English`);
  if (process.env.MISSING) writeFileSync(`${process.env.MISSING}/${file}`, JSON.stringify(missing, null, 0));
}
