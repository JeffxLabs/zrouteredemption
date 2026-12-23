/**
 * 12-language client-side translator for ZR:Reference.
 * Syncs with localStorage "zroute-lang" used by i18n.js and lazy-loads /data/i18n_field/<lang>.json.
 * The wording rules (numbers, sentences with inline markup, combined phrases) are in i18n-core.mjs.
 */
import { createTranslator, hasWords, squash } from './i18n-core.mjs';

export const FIELD_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'ru', label: 'Русский' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'pl', label: 'Polski' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'de', label: 'Deutsch' },
  { code: 'ko', label: '한국어' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '简体中文' },
  { code: 'th', label: 'ภาษาไทย' },
];

const LANG_CODES = new Set(FIELD_LANGUAGES.map(l => l.code));
const STORAGE_KEYS = ['zroute-lang', 'zroute-language', 'zroute-locale', 'language'];
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'CODE', 'PRE', 'TEXTAREA', 'KBD']);
const SKIP = '[data-no-i18n], [data-i18n-ignore], code, pre, script, style, textarea, kbd';
const INLINE = new Set(['A', 'ABBR', 'B', 'BR', 'CODE', 'EM', 'I', 'IMG', 'INPUT', 'KBD', 'MARK', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U']);
const WATCH = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS };

const texts = new WeakMap(); // text node -> { source, shown }
const attrs = new WeakMap(); // element -> { attribute: { source, shown } }
const blocks = new WeakMap(); // element -> { source: [nodes], shown: [nodes] }
const page = {};
const translators = new Map();

let activeLang = 'en';
let activeBasePath = '../';
let find = null;
let observer = null;

export function getLang() {
  const known = value => {
    const code = String(value || '').toLowerCase().split(/[-_]/)[0];
    return LANG_CODES.has(code) ? code : '';
  };
  let found = '';
  try { found = known(new URLSearchParams(location.search).get('lang')); } catch (_) {}
  for (const key of STORAGE_KEYS) {
    if (found) return found;
    try { found = known(localStorage.getItem(key)); } catch (_) {}
  }
  if (found) return found;
  const wanted = globalThis.navigator?.languages?.length ? navigator.languages : [globalThis.navigator?.language];
  return wanted.map(known).find(Boolean) || 'en';
}

export async function loadTranslator(lang, basePath = activeBasePath) {
  if (!lang || lang === 'en' || !LANG_CODES.has(lang)) return null;
  if (translators.has(lang)) return translators.get(lang);
  try {
    const res = await fetch(`${basePath}data/i18n_field/${lang}.json`);
    if (!res.ok) return null;
    const translator = createTranslator(await res.json());
    translators.set(lang, translator);
    return translator;
  } catch (_) {
    return null;
  }
}

/** Translates one phrase; {0}, {1}, … in it are filled from values, which are used as they are. */
export function t(english, ...values) {
  if (!english) return english;
  const text = (find && find(String(english))) ?? String(english);
  return values.length ? text.replace(/\{(\d+)\}/g, (m, i) => values[i] ?? m) : text;
}

function shown(state, value) {
  // The page put new English here since the last pass: take that as the source.
  return !state || (value !== state.shown && value !== state.source) ? { source: value, shown: value } : state;
}

function translated(source) {
  const clean = squash(source);
  const out = find && hasWords(clean) ? find(clean) : null;
  if (find && out === null) globalThis.ZR_MISSED?.add(clean); // read by tools/crawl_text.py
  return out === null ? source : source.match(/^\s*/)[0] + out + source.match(/\s*$/)[0];
}

function translateText(node) {
  const state = shown(texts.get(node), node.nodeValue);
  texts.set(node, state);
  state.shown = translated(state.source);
  if (node.nodeValue !== state.shown) node.nodeValue = state.shown;
}

function translateAttrs(el) {
  for (const name of ATTRS) {
    if (!el.hasAttribute(name)) continue;
    const all = attrs.get(el) || {};
    attrs.set(el, all);
    const state = all[name] = shown(all[name], el.getAttribute(name));
    state.shown = translated(state.source);
    if (el.getAttribute(name) !== state.shown) el.setAttribute(name, state.shown);
  }
}

const sourceOf = node => shown(texts.get(node), node.nodeValue).source;
const same = (a, b) => a.length === b.length && a.every((node, i) => node === b[i]);

/** A sentence with links, bold text or icons in it is translated as one phrase and its elements are put back in place. */
function translateBlock(el) {
  let nodes = [...el.childNodes];
  const state = blocks.get(el);
  if (state) {
    if (same(nodes, state.shown)) nodes = state.source;
    blocks.delete(el);
  }
  const restore = () => {
    if (!same([...el.childNodes], nodes)) el.replaceChildren(...nodes);
    return false;
  };
  if (!find) return restore();
  const kids = [];
  let key = '';
  for (const node of nodes) {
    if (node.nodeType === 3) key += sourceOf(node);
    else if (node.nodeType === 1) {
      if (!INLINE.has(node.tagName)) return restore();
      key += ` <${kids.push(node) - 1}/> `;
    }
  }
  const outer = key.match(/^((?:\s*<\d+\/>)*)([\s\S]*?)((?:<\d+\/>\s*)*)$/);
  const core = outer[2];
  if (!/<\d+\/>/.test(core)) return restore();
  const first = Number(core.match(/<(\d+)\/>/)[1]);
  const phrase = blockPhrase(core, first);
  const out = hasWords(phrase.replace(/<\d+\/>/g, '')) ? find(phrase) : null;
  if (out === null) return restore();
  const next = [];
  const text = value => {
    if (!value) return;
    const node = document.createTextNode(value);
    texts.set(node, { source: value, shown: value });
    next.push(node);
  };
  const put = (value, offset) => value.split(/(<\d+\/>)/).forEach(part => {
    const tag = part.match(/^<(\d+)\/>$/);
    if (tag) { if (kids[Number(tag[1]) + offset]) next.push(kids[Number(tag[1]) + offset]); } else text(part);
  });
  put(outer[1].replace(/\s+/g, ' '), 0);
  put(out, first);
  put(outer[3].replace(/\s+/g, ' '), 0);
  el.replaceChildren(...next);
  blocks.set(el, { source: nodes, shown: next });
  return true;
}

/** Shared with the text crawler: "Donate <3/> to keep" becomes "Donate <0/> to keep" with single spaces. */
export function blockPhrase(core, first = 0) {
  return squash(core.replace(/<(\d+)\/>/g, (m, i) => `<${i - first}/>`))
    .replace(/(<\d+\/>) (?=[,.;:!?)%’])/g, '$1').replace(/([(“]) (?=<\d)/g, '$1');
}

function walk(node) {
  if (node.nodeType === 3) return translateText(node);
  if (node.nodeType !== 1) return;
  translateAttrs(node);
  if (SKIP_TAGS.has(node.tagName) || node.hasAttribute('data-no-i18n') || node.hasAttribute('data-i18n-ignore')) return;
  if (node.firstElementChild && translateBlock(node)) {
    for (const child of node.children) walk(child);
    return;
  }
  for (const child of [...node.childNodes]) walk(child);
}

function translatePage() {
  const meta = document.querySelector('meta[name="description"]');
  page.title = shown(page.title, document.title);
  page.title.shown = translated(page.title.source);
  if (document.title !== page.title.shown) document.title = page.title.shown;
  if (!meta) return;
  page.meta = shown(page.meta, meta.content);
  page.meta.shown = translated(page.meta.source);
  if (meta.content !== page.meta.shown) meta.content = page.meta.shown;
}

export function applyFieldTranslations(root = document.body) {
  if (!root) return;
  translatePage();
  walk(root);
  observer?.takeRecords();
}

export async function setLang(lang) {
  const code = LANG_CODES.has(lang) ? lang : 'en';
  for (const key of STORAGE_KEYS) {
    try { localStorage.setItem(key, code); } catch (_) {}
  }
  try {
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', code);
      history.replaceState(history.state, '', url);
    }
  } catch (_) {}
  const next = await loadTranslator(code);
  activeLang = code;
  find = next;
  document.documentElement.lang = code;
  applyFieldTranslations();
  window.dispatchEvent(new CustomEvent('zr:lang-change', { detail: { lang: code } }));
  return code;
}

/** With pageScript, i18n.js writes the page and asks this module for the phrases its own dictionary lacks. */
export async function initFieldI18n(basePath = '../', { pageScript = false } = {}) {
  activeBasePath = basePath;
  if (pageScript) {
    const sync = async () => {
      const code = globalThis.I18N?.lang || getLang();
      const next = await loadTranslator(code);
      if ((globalThis.I18N?.lang || code) !== code) return;
      activeLang = code;
      find = next;
      globalThis.I18N?.apply();
      window.dispatchEvent(new CustomEvent('zr:lang-change', { detail: { lang: code } }));
    };
    globalThis.ZR_TRANSLATE = (text, lang) => {
      if (!find || lang !== activeLang) return null;
      const out = find(text);
      if (out === null) globalThis.ZR_MISSED?.add(squash(text));
      return out;
    };
    document.addEventListener('languagechange', sync);
    await sync();
    return activeLang;
  }
  activeLang = getLang();
  document.documentElement.lang = activeLang;
  find = await loadTranslator(activeLang);
  if (!observer && document.body) {
    observer = new MutationObserver(records => {
      if (!find) return;
      const targets = new Set();
      for (const { type, target } of records) {
        const el = target.nodeType === 1 ? target : target.parentElement;
        if (el?.isConnected && !el.closest(SKIP)) targets.add(el);
        else if (type === 'attributes' && el?.tagName === 'TEXTAREA') translateAttrs(el);
      }
      for (const el of targets) if (![...targets].some(other => other !== el && other.contains(el))) walk(el);
      observer.takeRecords();
    });
    observer.observe(document.body, WATCH);
  }
  if (find) applyFieldTranslations();
  return activeLang;
}
