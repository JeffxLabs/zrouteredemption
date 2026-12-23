/**
 * Finds a translation for a piece of page text. No DOM access, so the site, the dictionary audit and the checks share it.
 *
 * A dictionary key is the English text with every number replaced by {0}, {1}, … in reading order, and any inline
 * element inside a sentence replaced by <0/>, <1/>, …. {a}, {b}, … stand for a piece of text that is translated itself.
 */
const WORD = /[A-Za-z\u00c0-\u024f]{2,}/;
const ROMAN = /^(.+) ((?:VI{0,3}|I{1,3}|IV|IX|X)\+?)$/;
const SEPARATORS = [' · ', ' | ', ' / ', '; ', ' → ', ' — ', ' – ', ': ', ', ', ' + ', ' & ', ' vs ', ' - ', '/'];
const EDGE = /^([^\p{L}\p{N}<{]*)([\s\S]*?)([^\p{L}\p{N}>}%]*)$/u;

export const squash = text => String(text ?? '').replace(/\s+/g, ' ').trim();
export const hasWords = text => WORD.test(text);

/** "Lv.5 · 3★" → { key: "Lv.{0} · {1}★", numbers: ["5", "3"] } */
export function toTemplate(text) {
  const numbers = [];
  const key = text.replace(/<\d+\/>|\d+(?:[.,:]\d+)*/g, m => (m[0] === '<' ? m : `{${numbers.push(m) - 1}}`));
  return { key, numbers };
}

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function compileWildcards(dict) {
  const out = [];
  for (const [key, value] of Object.entries(dict)) {
    if (!/\{[a-e]\}/.test(key)) continue;
    const names = [];
    const parts = key.split(/(\{[a-e]\}|\{\d+\})/);
    const source = parts.map(p => {
      if (/^\{[a-e]\}$/.test(p)) { names.push(p); return '(.+?)'; }
      if (/^\{\d+\}$/.test(p)) { names.push(p); return '(\\d+(?:[.,:]\\d+)*)'; }
      return escapeRe(p);
    }).join('');
    out.push({ head: parts[0], tail: parts.at(-1), key, re: new RegExp(`^${source}$`), names, value, weight: key.length });
  }
  return out.sort((a, b) => b.weight - a.weight);
}

/**
 * Returns find(text): the translation, or null when any part of the text has none.
 * The dictionary builder passes used, a Set that collects the keys the text needed.
 */
export function createTranslator(dict, used = null) {
  const own = Object.assign(Object.create(null), dict);
  const folded = new Map(); // "HERO ATK" and "Hero ATK" are one phrase
  for (const key of Object.keys(own)) if (!folded.has(key.toLowerCase())) folded.set(key.toLowerCase(), key);
  const wild = compileWildcards(own);
  const cache = new Map();

  function lookup(text, depth) {
    if (!hasWords(text)) return text;
    const { key, numbers } = toTemplate(text);
    const entry = [text, key].find(k => own[k] !== undefined) ?? folded.get(text.toLowerCase()) ?? folded.get(key.toLowerCase());
    if (entry !== undefined) {
      used?.add(entry);
      return own[entry].replace(/\{(\d+)\}/g, (m, i) => numbers[i] ?? m);
    }
    if (depth > 5) return null;

    const bullet = text.match(/^([•▪✓→] )(.+)$/); // keeps the sentence's own full stop
    if (bullet) {
      const rest = find(bullet[2], depth + 1);
      if (rest !== null) return bullet[1] + rest;
    }

    const [, lead, core, trail] = text.match(EDGE);
    if (core && core !== text) {
      const inner = find(core, depth + 1);
      if (inner !== null) return lead + inner + trail;
    }
    for (const w of wild) {
      if (!text.startsWith(w.head) || !text.endsWith(w.tail)) continue;
      const match = text.match(w.re);
      if (!match) continue;
      const parts = {};
      if (w.names.every((name, i) => (parts[name] = find(match[i + 1], depth + 1)) !== null)) {
        used?.add(w.key);
        return w.value.replace(/\{[a-e]\}|\{\d+\}/g, name => parts[name] ?? name);
      }
    }
    const roman = text.match(ROMAN);
    if (roman) {
      const base = find(roman[1], depth + 1);
      if (base !== null) return `${base} ${roman[2]}`;
    }
    const bracket = text.match(/^(.*?)( ?)([([])([^()[\]]+)([)\]])(.*)$/);
    if (bracket) {
      const [, before, gap, open, inside, close, after] = bracket;
      const parts = [before, inside, after].map(p => (p.trim() ? find(p.trim(), depth + 1) : ''));
      if (parts.every(p => p !== null)) return `${parts[0]}${gap}${open}${parts[1]}${close}${after.startsWith(' ') ? ' ' : ''}${parts[2]}`;
    }
    for (const sep of SEPARATORS) {
      if (!text.includes(sep)) continue;
      const parts = text.split(sep).map(p => (p.trim() ? find(p.trim(), depth + 1) : ''));
      if (parts.every(p => p !== null)) return parts.join(sep);
    }
    // "Lucky Coin x20", "+5% Hero ATK", "Lv.10 Farm": a number beside a phrase that is known on its own.
    const beside = text.match(/^((?:Lv\.? ?|T|Top ?|#)?[+\-−×x]?\d[\d.,:]*(?:–\d[\d.,:]*)?[%KMB×x]? |\d+\. )(.+)$/) || null;
    if (beside && !/\d/.test(beside[1].replace(/\d[\d.,:]*(?:–\d[\d.,:]*)?/, ''))) {
      const rest = find(beside[2], depth + 1);
      const head = hasWords(beside[1]) ? find(beside[1].trim(), depth + 1) : beside[1].trim();
      if (rest !== null && head !== null) return `${head} ${rest}`;
    }
    const after = text.match(/^(.+?)( ?[+\-−×x]? ?\d[\d.,:]*(?:–\d[\d.,:]*)?[%KMB×x★]?)$/);
    if (after) {
      const rest = find(after[1], depth + 1);
      if (rest !== null) return rest + after[2];
    }
    return null;
  }

  function find(text, depth = 0) {
    if (cache.has(text)) return cache.get(text);
    cache.set(text, null); // a phrase never explains itself
    const out = lookup(text, depth);
    if (out === null && depth) cache.delete(text); // may still resolve from a shallower start
    else cache.set(text, out);
    return out;
  }

  return text => {
    const clean = squash(text);
    if (!clean) return clean;
    // Some pages look up a template and fill in its {0} themselves: treat {0} as a number and put it back afterwards.
    if (!/\{\d+\}/.test(clean)) return find(clean);
    const out = find(clean.replace(/\{(\d+)\}/g, '707$1909'));
    return out && out.replace(/707(\d+?)909/g, '{$1}');
  };
}
