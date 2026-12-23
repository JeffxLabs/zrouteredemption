/**
 * Unified Shell for ZR:Reference:
 * - Injects Global Search (Ctrl+K) & Commander Profile drawer pill into header
 * - Adds 12-language switcher to newer field-tool pages & syncs across tools
 * - Respects data-i18n-page-only pages (index.html, heroes/, hero-exp/, research/)
 */
import {
  getProfile,
  hasSavedProfile,
  setProfile,
  resetProfile,
  onProfileChange,
  PROFILE_PRESETS,
  exportProfileJson,
  importProfileJson,
  encodeProfileQuery,
  applyProfileFromUrl,
} from './profile-store.mjs';
import {
  FIELD_LANGUAGES,
  getLang,
  setLang,
  loadTranslator,
  initFieldI18n,
} from './field-i18n.mjs';

function detectBasePath() {
  try {
    const u = new URL(import.meta.url);
    const originDir = u.pathname.replace(/assets\/site-shell\.mjs$/, '');
    const curDir = location.pathname.endsWith('/') ? location.pathname : location.pathname.replace(/[^/]+$/, '');
    if (!curDir.startsWith(originDir)) return '../';
    const rel = curDir.slice(originDir.length).replace(/^\/+|\/+$/g, '');
    if (!rel) return './';
    const depth = rel.split('/').filter(Boolean).length;
    return '../'.repeat(depth);
  } catch (_) {
    return '../';
  }
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

const BASE = detectBasePath();
applyProfileFromUrl();

let searchCache = null;
async function loadSearchIndex() {
  if (searchCache) return searchCache;
  try {
    const res = await fetch(`${BASE}data/search_index.json`);
    if (res.ok) searchCache = await res.json();
  } catch (_) {}
  return searchCache || { categories: [], items: [] };
}

/** The index in the reader's language; English words still match. */
let shownIndex = null;
async function localSearchIndex() {
  const lang = getLang();
  if (shownIndex?.lang === lang) return shownIndex;
  const [idx, find] = await Promise.all([loadSearchIndex(), loadTranslator(lang, BASE).catch(() => null)]);
  const tr = text => (find && text && find(text)) || text;
  const items = idx.items.map(it => {
    const [title, sub, cat] = [tr(it.t), tr(it.s), tr(it.c)];
    return { ...it, title, sub, cat, hay: `${title} ${sub} ${cat} ${it.t} ${it.s} ${it.c} ${it.k || ''}`.toLowerCase() };
  });
  const loaded = { lang, tr, items, categories: idx.categories };
  if (items.length) shownIndex = loaded;
  return loaded;
}

const PERSON_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>';

/** Until a profile is saved the button says so, rather than showing example numbers as the reader's own. */
function formatProfilePillHtml(p) {
  if (!hasSavedProfile()) return `${PERSON_ICON}<span class="zr-prof-extra">My profile</span>`;
  return `<span class="zr-profile-dot" aria-hidden="true"></span><span data-no-i18n="1">HQ ${p.hq}<span class="zr-prof-extra"> · T${p.troopTier} · ${p.squadPowerM}M</span></span>`;
}

function buildSearchModal() {
  const wrap = document.createElement('div');
  wrap.className = 'zr-modal-backdrop';
  wrap.hidden = true;
  wrap.innerHTML = `
    <div class="zr-cmd-dialog" role="dialog" aria-modal="true" aria-label="Search ZR:Reference">
      <div class="zr-cmd-head">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
        <input type="search" id="zr-cmd-input" placeholder="Search tools, heroes, cities, formulas…" autocomplete="off">
        <button type="button" class="zr-cmd-close" id="zr-cmd-close">Esc</button>
      </div>
      <div class="zr-cmd-cats" id="zr-cmd-cats" data-no-i18n="1"></div>
      <div class="zr-cmd-list" id="zr-cmd-list" data-no-i18n="1"></div>
      <div class="zr-cmd-foot">
        <span id="zr-cmd-count" data-no-i18n="1"></span>
        <span>↑/↓ choose · Enter open</span>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  const input = wrap.querySelector('#zr-cmd-input');
  const catsEl = wrap.querySelector('#zr-cmd-cats');
  const listEl = wrap.querySelector('#zr-cmd-list');
  const countEl = wrap.querySelector('#zr-cmd-count');
  let activeCat = 'All';
  let activeIdx = 0;
  let matches = [];

  async function renderList() {
    const idx = await localSearchIndex();
    const cats = ['All', ...(idx.categories || [])];
    catsEl.innerHTML = cats.map(c =>
      `<button type="button" class="zr-cmd-cat" data-cat="${esc(c)}" aria-pressed="${c === activeCat}">${esc(idx.tr(c))}</button>`
    ).join('');
    catsEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat;
        activeIdx = 0;
        renderList();
        input.focus();
      });
    });

    const q = input.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const pool = (idx.items || []).filter(it => activeCat === 'All' || it.c === activeCat);
    if (!terms.length) {
      matches = pool.slice(0, 40);
    } else {
      matches = [];
      for (const it of pool) {
        if (terms.every(term => it.hay.includes(term))) {
          matches.push(it);
          if (matches.length >= 60) break;
        }
      }
    }
    if (activeIdx >= matches.length) activeIdx = 0;
    countEl.textContent = `${matches.length} / ${pool.length}`;
    if (!matches.length) {
      listEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--muted)">${esc(idx.tr('No matches.'))}</div>`;
      return;
    }
    listEl.innerHTML = matches.map((it, i) => {
      const ico = it.i
        ? `<img src="${esc(BASE + it.i)}" alt="" loading="lazy">`
        : `<span class="zr-cmd-ico">${esc((it.c || '?').slice(0, 2).toUpperCase())}</span>`;
      return `<a class="zr-cmd-item${i === activeIdx ? ' active' : ''}" href="${esc(BASE + it.u)}" data-idx="${i}">
        ${ico}
        <div class="zr-cmd-main">
          <div class="zr-cmd-title">${esc(it.title)}</div>
          <div class="zr-cmd-sub">${esc(it.sub)}</div>
        </div>
        <span class="zr-cmd-badge">${esc(it.cat)}</span>
      </a>`;
    }).join('');
    listEl.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => { wrap.hidden = true; });
    });
  }

  function updateActiveClass() {
    listEl.querySelectorAll('.zr-cmd-item').forEach((el, i) => {
      el.classList.toggle('active', i === activeIdx);
      if (i === activeIdx) el.scrollIntoView({ block: 'nearest' });
    });
  }

  input.addEventListener('input', () => { activeIdx = 0; renderList(); });
  wrap.querySelector('#zr-cmd-close').addEventListener('click', () => { wrap.hidden = true; });
  wrap.addEventListener('click', ev => { if (ev.target === wrap) wrap.hidden = true; });
  input.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { wrap.hidden = true; return; }
    if (ev.key === 'ArrowDown' && matches.length) {
      ev.preventDefault();
      activeIdx = (activeIdx + 1) % matches.length;
      updateActiveClass();
    } else if (ev.key === 'ArrowUp' && matches.length) {
      ev.preventDefault();
      activeIdx = (activeIdx - 1 + matches.length) % matches.length;
      updateActiveClass();
    } else if (ev.key === 'Enter' && matches[activeIdx]) {
      ev.preventDefault();
      location.href = BASE + matches[activeIdx].u;
      wrap.hidden = true;
    }
  });

  return {
    el: wrap,
    open() {
      wrap.hidden = false;
      renderList().then(() => input.focus());
    },
    close() { wrap.hidden = true; },
    isOpen() { return !wrap.hidden; },
  };
}

function buildProfileDrawer() {
  const wrap = document.createElement('div');
  wrap.className = 'zr-drawer-backdrop';
  wrap.hidden = true;
  wrap.innerHTML = `
    <aside class="zr-drawer" role="dialog" aria-modal="true" aria-label="Commander Profile">
      <div class="zr-drawer-head">
        <h2>Commander Profile</h2>
        <button type="button" class="zr-cmd-close" id="zr-prof-close">Close</button>
      </div>
      <p style="margin:0;color:var(--muted);font-size:13px">Syncs automatically across all calculators on this device.</p><p class="subtle">Fields show example values until you change one.</p>
      <div class="zr-presets" id="zr-prof-presets">
        ${PROFILE_PRESETS.map((pr, idx) => `<button type="button" data-preset="${idx}">${esc(pr.label)}</button>`).join('')}
      </div>
      <div class="zr-prof-grid">
        <label>HQ Level (1–30)<input type="number" id="zrp-hq" min="1" max="30" step="1"></label>
        <label>Troop Tier (1–10)<input type="number" id="zrp-tier" min="1" max="10" step="1"></label>
        <label>Main Squad Power (M)<input type="number" id="zrp-pwr" min="0.1" max="500" step="0.5"></label>
        <label>VIP Level (0–18)<input type="number" id="zrp-vip" min="0" max="18" step="1"></label>
        <label>Alliance Gift Level (1–40)<input type="number" id="zrp-gift" min="1" max="40" step="1"></label>
        <label>Server Age (Days)<input type="number" id="zrp-day" min="0" max="999" step="1"></label>
        <label>Active Season
          <select id="zrp-season">
            <option value="S0">Pre-Season (S0)</option>
            <option value="S1">Season 1: Radiated Land</option>
            <option value="S2">Season 2: Polar Storm</option>
          </select>
        </label>
        <label>Build Speed Bonus %<input type="number" id="zrp-bspd" min="0" max="1000" step="5"></label>
        <label>Research Speed Bonus %<input type="number" id="zrp-rspd" min="0" max="1000" step="5"></label>
        <label>Train Speed Bonus %<input type="number" id="zrp-tspd" min="0" max="1000" step="5"></label>
      </div>
      <div class="zr-drawer-actions">
        <a class="zr-prof-sync-link" href="${esc(BASE)}sync/">Account Sync &amp; Scanner →</a>
        <button type="button" id="zrp-copy-link">Copy Share Link</button>
        <button type="button" id="zrp-export">Export JSON</button>
        <button type="button" id="zrp-import">Import JSON</button>
        <button type="button" id="zrp-reset">Reset</button>
      </div>
      <input type="file" id="zrp-file" accept=".json,application/json" hidden>
      <div class="zr-drawer-note" id="zrp-status"></div>
    </aside>
  `;
  document.body.appendChild(wrap);

  const fields = {
    hq: wrap.querySelector('#zrp-hq'),
    troopTier: wrap.querySelector('#zrp-tier'),
    squadPowerM: wrap.querySelector('#zrp-pwr'),
    vip: wrap.querySelector('#zrp-vip'),
    giftLevel: wrap.querySelector('#zrp-gift'),
    serverDay: wrap.querySelector('#zrp-day'),
    season: wrap.querySelector('#zrp-season'),
    buildSpeed: wrap.querySelector('#zrp-bspd'),
    researchSpeed: wrap.querySelector('#zrp-rspd'),
    trainSpeed: wrap.querySelector('#zrp-tspd'),
  };
  const statusEl = wrap.querySelector('#zrp-status');

  function syncInputs(p = getProfile()) {
    for (const [k, el] of Object.entries(fields)) {
      if (el && String(el.value) !== String(p[k])) el.value = String(p[k]);
    }
  }

  for (const [k, el] of Object.entries(fields)) {
    el.addEventListener('change', () => {
      setProfile({ [k]: el.value });
      statusEl.textContent = 'Profile saved & synced across tools.';
    });
  }

  wrap.querySelectorAll('#zr-prof-presets button').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = PROFILE_PRESETS[Number(btn.dataset.preset)];
      if (preset) {
        syncInputs(setProfile(preset.patch));
        statusEl.textContent = `Applied preset: ${preset.label}`;
      }
    });
  });

  wrap.querySelector('#zrp-copy-link').addEventListener('click', async () => {
    const u = new URL(location.href);
    const qs = encodeProfileQuery();
    u.search = qs ? `?${qs}` : '';
    try {
      await navigator.clipboard.writeText(u.toString());
      statusEl.textContent = 'Share URL copied to clipboard.';
    } catch (_) {
      statusEl.textContent = u.toString();
    }
  });

  wrap.querySelector('#zrp-export').addEventListener('click', () => {
    const blob = new Blob([exportProfileJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'zr-commander-profile.json';
    a.click();
    statusEl.textContent = 'Exported zr-commander-profile.json.';
  });

  const fileIn = wrap.querySelector('#zrp-file');
  wrap.querySelector('#zrp-import').addEventListener('click', () => fileIn.click());
  fileIn.addEventListener('change', async () => {
    const file = fileIn.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      if (parsed?.format === 'zr-account-bundle' && parsed.profile) {
        syncInputs(setProfile(parsed.profile));
        statusEl.textContent = 'Imported profile from Account Bundle. Open Account Sync to apply all tools.';
      } else {
        syncInputs(importProfileJson(txt));
        statusEl.textContent = 'Imported Commander Profile.';
      }
    } catch (_) {
      statusEl.textContent = 'Invalid JSON file.';
    }
  });

  wrap.querySelector('#zrp-reset').addEventListener('click', () => {
    syncInputs(resetProfile());
    statusEl.textContent = 'Profile cleared.';
  });

  wrap.querySelector('#zr-prof-close').addEventListener('click', () => { wrap.hidden = true; });
  wrap.addEventListener('click', ev => { if (ev.target === wrap) wrap.hidden = true; });
  onProfileChange(syncInputs);
  syncInputs();

  return {
    el: wrap,
    open() { syncInputs(); wrap.hidden = false; },
    close() { wrap.hidden = true; },
    isOpen() { return !wrap.hidden; },
  };
}

async function initShell() {
  const hasPageScript = Boolean(document.querySelector('script[src*="i18n.js"]'));
  await initFieldI18n(BASE, { pageScript: hasPageScript });

  const header = document.querySelector('.zr-end');
  if (!header) return;

  const searchModal = buildSearchModal();
  const profileDrawer = buildProfileDrawer();

  const actions = document.createElement('div');
  actions.className = 'zr-shell-actions';

  const searchBtn = document.createElement('button');
  searchBtn.type = 'button';
  searchBtn.className = 'zr-pill-btn';
  searchBtn.id = 'zr-global-search-btn';
  searchBtn.setAttribute('aria-label', 'Search ZR:Reference');
  searchBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg><span class="zr-pill-label-search">Search</span><kbd data-no-i18n="1">Ctrl K</kbd>`;
  searchBtn.addEventListener('click', () => searchModal.open());
  actions.appendChild(searchBtn);

  const profBtn = document.createElement('button');
  profBtn.type = 'button';
  profBtn.className = 'zr-pill-btn';
  profBtn.id = 'zr-profile-btn';
  profBtn.setAttribute('aria-label', 'Commander Profile');
  const updateProfBtn = p => {
    profBtn.innerHTML = formatProfilePillHtml(p);
  };
  updateProfBtn(getProfile());
  onProfileChange(updateProfBtn);
  window.addEventListener('zr:lang-change', () => updateProfBtn(getProfile()));
  profBtn.addEventListener('click', () => profileDrawer.open());
  actions.appendChild(profBtn);

  const themeBtn = header.querySelector('#theme-toggle');
  if (!hasPageScript && !header.querySelector('#language-select')) {
    const langWrap = document.createElement('label');
    langWrap.className = 'language-control';
    langWrap.setAttribute('data-no-i18n', '1');
    langWrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><select id="language-select" aria-label="Language"></select>`;
    const sel = langWrap.querySelector('select');
    const curLang = getLang();
    sel.innerHTML = FIELD_LANGUAGES.map(l =>
      `<option value="${l.code}"${l.code === curLang ? ' selected' : ''}>${esc(l.label)}</option>`
    ).join('');
    sel.addEventListener('change', () => setLang(sel.value));
    header.insertBefore(langWrap, themeBtn);
  }

  header.prepend(actions);

  document.addEventListener('keydown', ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      if (searchModal.isOpen()) searchModal.close();
      else searchModal.open();
      return;
    }
    if (ev.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      ev.preventDefault();
      searchModal.open();
      return;
    }
    if (ev.key === 'Escape') {
      if (searchModal.isOpen()) searchModal.close();
      if (profileDrawer.isOpen()) profileDrawer.close();
    }
  });
}

/** Drop-down menus sit under their button on wide screens; the section strip shows the current page. */
function initNav() {
  for (const menu of document.querySelectorAll('.zr-menu')) {
    menu.addEventListener('toggle', ev => {
      if (ev.newState !== 'open') return;
      const button = document.querySelector(`.zr-group[data-zr-group="${menu.id.slice('zr-menu-'.length)}"]`);
      if (!button?.offsetParent) return; // bottom-bar layout: the sheet is placed by CSS
      const left = Math.min(button.getBoundingClientRect().left, innerWidth - menu.offsetWidth - 8);
      menu.style.setProperty('--zr-x', `${Math.max(8, left)}px`);
    });
    // Same-page links do not navigate, so the menu has to close itself.
    menu.addEventListener('click', ev => { if (ev.target.closest('a')) menu.hidePopover(); });
  }
  addEventListener('resize', () => document.querySelector('.zr-menu:popover-open')?.hidePopover());
  const strip = document.querySelector('.zr-subnav');
  const current = strip?.querySelector('[aria-current="page"]');
  if (current) strip.scrollLeft = current.offsetLeft - strip.offsetLeft - (strip.clientWidth - current.offsetWidth) / 2;
}

initNav();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShell);
} else {
  initShell();
}
