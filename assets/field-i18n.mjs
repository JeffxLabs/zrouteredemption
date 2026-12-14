/**
 * Lightweight 12-language client-side translator for ZR:Reference field tools.
 * Syncs with localStorage "zroute-lang" used by i18n.js and lazy-loads /data/i18n_field/<lang>.json.
 */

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
const ATTRS = ['placeholder', 'title', 'aria-label'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'KBD']);

const origTextMap = new WeakMap();
const origAttrMap = new WeakMap();
const dictCache = new Map();

let activeLang = 'en';
let activeBasePath = '../';
let activeDict = {};
let observer = null;
let pendingTimer = null;

export function getLang() {
  try {
    const urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang && LANG_CODES.has(urlLang.toLowerCase())) return urlLang.toLowerCase();
  } catch (_) {}
  for (const key of STORAGE_KEYS) {
    try {
      const val = localStorage.getItem(key);
      if (val && LANG_CODES.has(val.toLowerCase())) return val.toLowerCase();
    } catch (_) {}
  }
  return 'en';
}

export async function loadFieldDict(lang, basePath = activeBasePath) {
  if (!lang || lang === 'en' || !LANG_CODES.has(lang)) return {};
  if (dictCache.has(lang)) return dictCache.get(lang);
  try {
    const res = await fetch(`${basePath}data/i18n_field/${lang}.json`);
    if (!res.ok) return {};
    const json = await res.json();
    dictCache.set(lang, json);
    return json;
  } catch (_) {
    return {};
  }
}

export function t(englishText) {
  if (!englishText || activeLang === 'en') return englishText;
  const key = String(englishText).trim();
  if (activeDict[key]) return activeDict[key];
  return englishText;
}

function shouldSkipEl(el) {
  if (!el || el.nodeType !== 1) return false;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.hasAttribute('data-no-i18n')) return true;
  return Boolean(el.closest && el.closest('[data-no-i18n], code, pre, script, style'));
}

function translateNode(node) {
  if (!node) return;
  if (node.nodeType === 3) {
    const parent = node.parentElement;
    if (!parent || shouldSkipEl(parent)) return;
    if (!origTextMap.has(node)) origTextMap.set(node, node.nodeValue);
    const orig = origTextMap.get(node);
    const trimmed = orig.trim();
    if (!trimmed || /^[\d.,+\-×%/:()★~→←·\s]+$/.test(trimmed)) return;
    const translated = activeLang === 'en' ? trimmed : activeDict[trimmed];
    if (translated) {
      const lead = orig.match(/^\s*/)?.[0] || '';
      const trail = orig.match(/\s*$/)?.[0] || '';
      const next = `${lead}${translated}${trail}`;
      if (node.nodeValue !== next) node.nodeValue = next;
    } else if (activeLang === 'en' && node.nodeValue !== orig) {
      node.nodeValue = orig;
    }
    return;
  }
  if (node.nodeType !== 1 || shouldSkipEl(node)) return;
  for (const attr of ATTRS) {
    if (node.hasAttribute(attr)) {
      let store = origAttrMap.get(node);
      if (!store) {
        store = {};
        origAttrMap.set(node, store);
      }
      if (!(attr in store)) store[attr] = node.getAttribute(attr);
      const origAttr = store[attr];
      const nextAttr = activeLang === 'en' ? origAttr : (activeDict[origAttr] || origAttr);
      if (node.getAttribute(attr) !== nextAttr) node.setAttribute(attr, nextAttr);
    }
  }
  for (const child of node.childNodes) translateNode(child);
}

export function applyFieldTranslations(root = document.body) {
  if (!root) return;
  if (observer) observer.disconnect();
  translateNode(root);
  if (observer) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

export async function setLang(lang) {
  const code = LANG_CODES.has(lang) ? lang : 'en';
  activeLang = code;
  for (const k of STORAGE_KEYS) {
    try { localStorage.setItem(k, code); } catch (_) {}
  }
  document.documentElement.lang = code;
  activeDict = await loadFieldDict(code, activeBasePath);
  applyFieldTranslations(document.body);
  try {
    window.dispatchEvent(new CustomEvent('zr:lang-change', { detail: { lang: code } }));
  } catch (_) {}
  return code;
}

export async function initFieldI18n(basePath = '../', { skipAutoTranslate = false } = {}) {
  activeBasePath = basePath;
  activeLang = getLang();
  document.documentElement.lang = activeLang;
  if (skipAutoTranslate) return activeLang;

  activeDict = await loadFieldDict(activeLang, basePath);
  if (!observer && document.body) {
    observer = new MutationObserver(() => {
      if (activeLang === 'en') return;
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => applyFieldTranslations(document.body), 40);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  if (activeLang !== 'en') applyFieldTranslations(document.body);
  return activeLang;
}
