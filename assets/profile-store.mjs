/**
 * Persistent Commander Profile store + per-page UI state helpers.
 * Syncs across all ZR:Reference tools on the same device via localStorage + custom events.
 */

export const PROFILE_STORAGE_KEY = 'zr_commander_profile_v1';

export const DEFAULT_PROFILE = Object.freeze({
  hq: 25,
  troopTier: 8,
  squadPowerM: 12.0,
  vip: 8,
  giftLevel: 15,
  season: 'S1',
  serverDay: 60,
  buildSpeed: 50,
  researchSpeed: 50,
  trainSpeed: 50,
});

export const PROFILE_PRESETS = [
  { label: 'Early (HQ 15)', patch: { hq: 15, troopTier: 5, squadPowerM: 1.5, vip: 4, giftLevel: 5, season: 'S0', serverDay: 10 } },
  { label: 'Mid (HQ 22)', patch: { hq: 22, troopTier: 7, squadPowerM: 5.5, vip: 7, giftLevel: 10, season: 'S0', serverDay: 28 } },
  { label: 'Endgame (HQ 28)', patch: { hq: 28, troopTier: 9, squadPowerM: 18.0, vip: 10, giftLevel: 18, season: 'S1', serverDay: 75 } },
  { label: 'Max (HQ 30)', patch: { hq: 30, troopTier: 10, squadPowerM: 35.0, vip: 14, giftLevel: 28, season: 'S2', serverDay: 140 } },
];

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeProfile(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const season = ['S0', 'S1', 'S2'].includes(src.season) ? src.season : DEFAULT_PROFILE.season;
  return {
    hq: Math.round(clampNum(src.hq, 1, 30, DEFAULT_PROFILE.hq)),
    troopTier: Math.round(clampNum(src.troopTier, 1, 10, DEFAULT_PROFILE.troopTier)),
    squadPowerM: Math.round(clampNum(src.squadPowerM, 0.05, 500, DEFAULT_PROFILE.squadPowerM) * 100) / 100,
    vip: Math.round(clampNum(src.vip, 0, 18, DEFAULT_PROFILE.vip)),
    giftLevel: Math.round(clampNum(src.giftLevel, 1, 40, DEFAULT_PROFILE.giftLevel)),
    season,
    serverDay: Math.round(clampNum(src.serverDay, 0, 999, DEFAULT_PROFILE.serverDay)),
    buildSpeed: Math.round(clampNum(src.buildSpeed, 0, 1000, DEFAULT_PROFILE.buildSpeed)),
    researchSpeed: Math.round(clampNum(src.researchSpeed, 0, 1000, DEFAULT_PROFILE.researchSpeed)),
    trainSpeed: Math.round(clampNum(src.trainSpeed, 0, 1000, DEFAULT_PROFILE.trainSpeed)),
  };
}

/** False until the reader has entered or imported a profile; until then tools show example values. */
export function hasSavedProfile() {
  try { return Boolean(localStorage.getItem(PROFILE_STORAGE_KEY)); } catch (_) { return false; }
}

export function getProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) return sanitizeProfile(JSON.parse(raw));
  } catch (_) {}
  return { ...DEFAULT_PROFILE };
}

export function setProfile(patch) {
  const next = sanitizeProfile({ ...getProfile(), ...(patch || {}) });
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
  } catch (_) {}
  try {
    window.dispatchEvent(new CustomEvent('zr:profile-change', { detail: next }));
  } catch (_) {}
  return next;
}

export function resetProfile() {
  try { localStorage.removeItem(PROFILE_STORAGE_KEY); } catch (_) {}
  const next = { ...DEFAULT_PROFILE };
  try {
    window.dispatchEvent(new CustomEvent('zr:profile-change', { detail: next }));
  } catch (_) {}
  return next;
}

export function onProfileChange(cb) {
  const fn = e => cb(e?.detail || getProfile());
  window.addEventListener('zr:profile-change', fn);
  window.addEventListener('storage', ev => {
    if (ev.key === PROFILE_STORAGE_KEY) cb(getProfile());
  });
  return () => window.removeEventListener('zr:profile-change', fn);
}

export function exportProfileJson() {
  return JSON.stringify({ zr_profile: getProfile() }, null, 2);
}

export function importProfileJson(text) {
  const parsed = JSON.parse(String(text || '{}'));
  const candidate = parsed.zr_profile && typeof parsed.zr_profile === 'object' ? parsed.zr_profile : parsed;
  return setProfile(candidate);
}

export function encodeProfileQuery(profile = getProfile()) {
  const p = sanitizeProfile(profile);
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) q.set(`p_${k}`, String(v));
  return q.toString();
}

export function applyProfileFromUrl(search = window.location.search) {
  try {
    const q = new URLSearchParams(search);
    const patch = {};
    for (const k of Object.keys(DEFAULT_PROFILE)) {
      const v = q.get(`p_${k}`);
      if (v !== null) patch[k] = v;
    }
    if (Object.keys(patch).length) return setProfile(patch);
  } catch (_) {}
  return null;
}

export function loadPageState(pageKey, defaults = {}) {
  try {
    const raw = localStorage.getItem(`zr_page_${pageKey}`);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch (_) {}
  return { ...defaults };
}

export function savePageState(pageKey, state) {
  try {
    localStorage.setItem(`zr_page_${pageKey}`, JSON.stringify(state));
  } catch (_) {}
}
