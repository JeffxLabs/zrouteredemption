/**
 * Unified ZR:Reference Account Bundle (v1) Store & Adapter.
 * Connects all client calculators via their exact native localStorage schemas,
 * supports portable ZR1 sync codes, legacy single-tool JSON import, diffing,
 * selective section merge/replace, and 1-click undo.
 */

export const BUNDLE_FORMAT = 'zr-account-bundle';
export const BUNDLE_VERSION = 1;
export const MAX_BUNDLE_BYTES = 2 * 1024 * 1024;
export const MAX_SYNC_CODE_CHARS = 128 * 1024;

export const BASE_BUILDING_IDS = Object.freeze([
  1002, 1004, 1006, 1007, 1010, 1020, 5006, 5013, 5031, 5044, 5045, 5046,
]);

export const BASE_RESEARCH_IDS = Object.freeze([1001, 1008, 1015, 1022]);

export const ACCOUNT_SECTIONS = Object.freeze([
  'profile',
  'base',
  'heroes',
  'research',
  'career',
  'fighter',
  'gear',
  'survivors',
  'cosmetics',
]);

export const SECTION_LABELS = Object.freeze({
  profile: 'Commander Profile',
  base: 'Base & Buildings',
  heroes: 'Heroes & Squad',
  research: 'Research (15 Trees)',
  career: 'Career Skills (S1/S2)',
  fighter: 'Sky Fighter & Wingmen',
  gear: 'Hero Gear & Armory',
  survivors: 'Survivors Roster',
  cosmetics: 'Owned Cosmetics',
});

export const STORAGE_KEYS = Object.freeze({
  profile: 'zr_commander_profile_v1',
  base: 'zr_base_config_v1',
  heroRoster: 'zr_hero_roster_v1',
  heroSquad: 'heroes-squad',
  research: 'zr-research-plan',
  career: 'zr_career_skills_v1',
  fighter: 'zr-fighter-plan',
  gearPlanner: 'zr:gear:v1',
  gearAllocation: 'zr:gear-allocation:v1',
  gearExclusive: 'zr_page_exclusive',
  survivors: 'zr_survivor_roster_v1',
  cosmetics: 'zr_owned_cosmetics_v1',
  meta: 'zr_account_meta_v1',
  undo: 'zr_account_undo_v1',
});

const PROFILE_DEFAULTS = Object.freeze({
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

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const clone = v => JSON.parse(JSON.stringify(v));

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampNum(val, min, max, fallback, decimals = 2) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  const f = 10 ** decimals;
  return Math.max(min, Math.min(max, Math.round(n * f) / f));
}

function safeStorage(explicit) {
  if (explicit) return explicit;
  try {
    return globalThis.localStorage || null;
  } catch (_) {
    return null;
  }
}

function readJsonKey(storage, key, fallback = null) {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJsonKey(storage, key, value) {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

function normalizeSectionList(sections) {
  if (!Array.isArray(sections) || !sections.length) return [...ACCOUNT_SECTIONS];
  const out = [];
  for (const s of sections) {
    if (ACCOUNT_SECTIONS.includes(s) && !out.includes(s)) out.push(s);
  }
  return out.length ? out : [...ACCOUNT_SECTIONS];
}

function buildCatalogIndex(catalogs = {}) {
  const buildings = new Map(
    (catalogs.progression?.buildings || []).map(b => [Number(b.id), b])
  );
  const resTrees = catalogs.research?.trees || [];
  const resTreeIds = new Set(resTrees.map(t => Number(t.id)));
  const techs = new Map();
  for (const t of resTrees) {
    for (const tech of t.techs || []) {
      techs.set(String(tech.id), tech);
    }
  }
  const heroList = Array.isArray(catalogs.heroes)
    ? catalogs.heroes
    : (catalogs.heroes?.playable_heroes || []);
  const heroes = new Map(heroList.map(h => [Number(h.id), h]));
  const gearHeroes = new Map(
    (catalogs.gearGuide?.heroes || []).map(h => [Number(h.id), h])
  );
  const careerSkills = new Map(
    (catalogs.career?.skills || []).map(s => [String(s.id), s])
  );
  const fighter = catalogs.fighter || null;
  const fighterLevels = new Map((fighter?.levels || []).map(r => [Number(r.id), r]));
  const equipment = catalogs.equipment?.equipment || catalogs.equipment || [];
  const equipById = new Map(
    (Array.isArray(equipment) ? equipment : []).map(e => [Number(e.id), e])
  );
  const gearMaterials = new Set([
    'Oil',
    ...Object.keys(catalogs.gearGuide?.materials || {}),
  ]);
  const exclusiveWeapons = new Map(
    (catalogs.exclusive?.exclusive_weapons || []).map(w => [Number(w.hero_id), w])
  );
  const survivors = new Map(
    (catalogs.survivors?.survivors || []).map(s => [Number(s.id), s])
  );
  const cosmetics = new Set(
    (catalogs.cosmetics?.cosmetics || []).map(c => Number(c.id))
  );
  return {
    buildings,
    resTreeIds,
    defaultTreeId: resTrees[0]?.id ?? 1,
    techs,
    heroes,
    gearHeroes,
    careerSkills,
    fighter,
    fighterLevels,
    equipById,
    gearMaterials,
    exclusiveWeapons,
    survivors,
    cosmetics,
  };
}

function heroFamily(idx, heroId) {
  return idx.gearHeroes.get(heroId)?.family ?? heroId;
}

export function sanitizeProfileData(raw) {
  const src = isObj(raw) ? raw : {};
  const season = ['S0', 'S1', 'S2'].includes(src.season) ? src.season : PROFILE_DEFAULTS.season;
  return {
    hq: clampInt(src.hq, 1, 30, PROFILE_DEFAULTS.hq),
    troopTier: clampInt(src.troopTier, 1, 10, PROFILE_DEFAULTS.troopTier),
    squadPowerM: clampNum(src.squadPowerM, 0.05, 500, PROFILE_DEFAULTS.squadPowerM, 2),
    vip: clampInt(src.vip, 0, 18, PROFILE_DEFAULTS.vip),
    giftLevel: clampInt(src.giftLevel, 1, 40, PROFILE_DEFAULTS.giftLevel),
    season,
    serverDay: clampInt(src.serverDay, 0, 999, PROFILE_DEFAULTS.serverDay),
    buildSpeed: clampInt(src.buildSpeed, 0, 1000, PROFILE_DEFAULTS.buildSpeed),
    researchSpeed: clampInt(src.researchSpeed, 0, 1000, PROFILE_DEFAULTS.researchSpeed),
    trainSpeed: clampInt(src.trainSpeed, 0, 1000, PROFILE_DEFAULTS.trainSpeed),
  };
}

export function createEmptyBundle(catalogs = {}) {
  const idx = buildCatalogIndex(catalogs);
  const buildingLevels = {};
  for (const id of BASE_BUILDING_IDS) {
    const b = idx.buildings.get(id);
    buildingLevels[id] = b?.initial_level || 0;
  }
  const researchLevels = Object.fromEntries(BASE_RESEARCH_IDS.map(id => [id, 0]));
  return {
    format: BUNDLE_FORMAT,
    version: BUNDLE_VERSION,
    updatedAt: new Date().toISOString(),
    source: 'web',
    profile: { ...PROFILE_DEFAULTS },
    base: {
      schema: 'zroute-base-planner',
      version: 1,
      clientVersion: '1.44.05',
      mode: 'building-levels',
      currentBase: PROFILE_DEFAULTS.hq,
      targetBase: 30,
      builderSlots: 1,
      vipLevel: PROFILE_DEFAULTS.vip,
      researchLevels,
      freeFinishMinutes: 0,
      otherBuildingSpeedPercent: PROFILE_DEFAULTS.buildSpeed,
      buildingLevels,
      buildingOverrides: {},
    },
    heroes: {
      squad: [0, 0, 0, 0, 0],
      roster: {},
    },
    research: {
      tree: idx.defaultTreeId,
      speed: PROFILE_DEFAULTS.researchSpeed,
      scope: 'tree',
      plan: {},
    },
    career: {
      activeClass: 'engineer',
      classLevel: 1,
      season: 'S1',
      skills: {},
    },
    fighter: {
      format: 'zroute-fighter-plan',
      version: 1,
      name: 'Account Sync',
      state: {
        current: {
          level: 1,
          components: [0, 0, 0, 0, 0, 0],
          evolution: 0,
          modules: Array.from({ length: 4 }, () => ({ id: 0, star: 0 })),
        },
        target: {
          level: 1,
          components: [0, 0, 0, 0, 0, 0],
          evolution: 0,
          modules: Array.from({ length: 4 }, () => ({ id: 0, star: 0 })),
        },
        exp: 0,
        other: [0, 0, 0],
        holdings: { chips: 0, parts: 0 },
      },
    },
    gear: {
      planner: { lines: [], owned: {} },
      armory: {
        team: Array.from({ length: 5 }, () => ({ id: 0, focus: 'normal' })),
        settings: { goal: 'balanced', physical: 50, enemy: 'players', faction: 'unknown' },
        inv: [],
      },
      exclusive: {
        selectedHeroId: 50011,
        exFrom: '0',
        exTo: '10',
        strTrack: '10002',
        strFrom: '0',
        strTo: '20',
        hwQuality: '5',
        hwExtra: false,
        hwFrom: '0',
        hwTo: '20',
      },
    },
    survivors: [],
    cosmetics: [],
  };
}

function validateBase(rawBase, emptyBase, idx) {
  const src = isObj(rawBase) ? rawBase : {};
  const currentBase = clampInt(src.currentBase, 0, 30, emptyBase.currentBase);
  const buildingLevels = { ...emptyBase.buildingLevels };
  const inLevels = isObj(src.buildingLevels) ? src.buildingLevels : {};
  for (const id of BASE_BUILDING_IDS) {
    const rawVal = inLevels[id] ?? inLevels[String(id)];
    const maxLv = idx.buildings.get(id)?.max_level ?? (id === 1006 ? 1 : 30);
    if (rawVal !== undefined) buildingLevels[id] = clampInt(rawVal, 0, maxLv, buildingLevels[id]);
  }
  const researchLevels = { ...emptyBase.researchLevels };
  const inRes = isObj(src.researchLevels) ? src.researchLevels : {};
  for (const id of BASE_RESEARCH_IDS) {
    const rawVal = inRes[id] ?? inRes[String(id)];
    const maxLv = idx.techs.get(String(id))?.max_level ?? 5;
    if (rawVal !== undefined) researchLevels[id] = clampInt(rawVal, 0, maxLv, 0);
  }
  const buildingOverrides = {};
  if (isObj(src.buildingOverrides)) {
    for (const [k, v] of Object.entries(src.buildingOverrides)) {
      const bid = Number(k);
      if (!BASE_BUILDING_IDS.includes(bid)) continue;
      const maxLv = idx.buildings.get(bid)?.max_level ?? 30;
      buildingOverrides[bid] = clampInt(v, 0, maxLv, 0);
    }
  }
  return {
    schema: 'zroute-base-planner',
    version: 1,
    clientVersion: '1.44.05',
    mode: ['base-only', 'building-levels'].includes(src.mode) ? src.mode : 'building-levels',
    currentBase,
    targetBase: 30,
    builderSlots: clampInt(src.builderSlots, 1, 4, 1),
    vipLevel: clampInt(src.vipLevel, 0, 18, emptyBase.vipLevel),
    researchLevels,
    freeFinishMinutes: clampNum(src.freeFinishMinutes, 0, 100000, 0, 0),
    otherBuildingSpeedPercent: clampNum(src.otherBuildingSpeedPercent, 0, 1000, emptyBase.otherBuildingSpeedPercent, 1),
    buildingLevels,
    buildingOverrides,
  };
}

function validateHeroes(rawHeroes, idx) {
  const src = isObj(rawHeroes) ? rawHeroes : {};
  const squadRaw = Array.isArray(src.squad) ? src.squad.slice(0, 5) : [0, 0, 0, 0, 0];
  while (squadRaw.length < 5) squadRaw.push(0);
  const seenFamilies = new Set();
  const squad = squadRaw.map(idRaw => {
    const id = Number(idRaw);
    if (!id || (idx.heroes.size && !idx.heroes.has(id))) return 0;
    const fam = heroFamily(idx, id);
    if (seenFamilies.has(fam)) return 0;
    seenFamilies.add(fam);
    return id;
  });

  const roster = {};
  if (isObj(src.roster)) {
    for (const [key, entry] of Object.entries(src.roster)) {
      const hid = Number(key);
      if (!Number.isInteger(hid) || hid <= 0) continue;
      if (idx.heroes.size && !idx.heroes.has(hid)) continue;
      if (!isObj(entry)) continue;
      const h = idx.heroes.get(hid);
      const maxLv = Math.max(150, h?.max_level || 175);
      const hasEx = idx.exclusiveWeapons.size ? idx.exclusiveWeapons.has(hid) : Boolean(h?.exclusive_gear);
      const skills = Array.isArray(entry.skills)
        ? entry.skills.slice(0, 4).map(lv => clampInt(lv, 1, 30, 1))
        : [1, 1, 1];
      roster[String(hid)] = {
        owned: entry.owned !== false,
        level: clampInt(entry.level, 1, Math.min(175, maxLv), 1),
        stars: clampInt(entry.stars, 0, 5, 0),
        starStep: clampInt(entry.starStep, 0, 5, 0),
        skills,
        exclusiveLevel: hasEx ? clampInt(entry.exclusiveLevel, 0, 30, 0) : 0,
        power: clampInt(entry.power, 0, 1000000000, 0),
      };
    }
  }
  // Any hero placed in the main squad is implicitly owned.
  for (const sid of squad) {
    if (sid && !roster[String(sid)]) {
      roster[String(sid)] = {
        owned: true,
        level: 1,
        stars: 0,
        starStep: 0,
        skills: [1, 1, 1],
        exclusiveLevel: 0,
        power: 0,
      };
    } else if (sid) {
      roster[String(sid)].owned = true;
    }
  }
  return { squad, roster };
}

function validateResearch(rawRes, emptyRes, idx) {
  const src = isObj(rawRes) ? rawRes : {};
  const treeNum = Number(src.tree);
  const tree = idx.resTreeIds.size
    ? (idx.resTreeIds.has(treeNum) ? treeNum : idx.defaultTreeId)
    : clampInt(treeNum, 1, 30, 1);
  const speed = clampNum(src.speed, 0, 1000, emptyRes.speed, 1);
  const scope = ['tree', 'all'].includes(src.scope) ? src.scope : 'tree';
  const plan = {};
  if (isObj(src.plan)) {
    for (const [id, lv] of Object.entries(src.plan)) {
      if (!isObj(lv)) continue;
      const tech = idx.techs.get(String(id));
      if (idx.techs.size && !tech) continue;
      const maxLv = tech?.max_level ?? 20;
      const c = clampInt(lv.c, 0, maxLv, 0);
      const t = clampInt(lv.t, c, maxLv, c);
      if (c || t) plan[String(id)] = { c, t };
    }
  }
  return { tree, speed, scope, plan };
}

function validateCareer(rawCareer, idx) {
  const src = isObj(rawCareer) ? rawCareer : {};
  const season = ['S1', 'S2'].includes(src.season) ? src.season : 'S1';
  const maxClassLv = season === 'S2' ? 70 : 40;
  const activeClass = ['engineer', 'war-leader'].includes(src.activeClass) ? src.activeClass : 'engineer';
  const classLevel = clampInt(src.classLevel, 1, maxClassLv, 1);
  const skills = {};
  if (isObj(src.skills)) {
    for (const [sid, rankRaw] of Object.entries(src.skills)) {
      const sk = idx.careerSkills.get(String(sid));
      if (idx.careerSkills.size && !sk) continue;
      const maxR = sk?.max_rank ?? 5;
      const r = clampInt(rankRaw, 0, maxR, 0);
      if (r > 0) skills[String(sid)] = r;
    }
  }
  return { activeClass, classLevel, season, skills };
}

function validateFighterSide(rawSide, fallbackSide, idx) {
  const f = idx.fighter;
  const src = isObj(rawSide) ? rawSide : {};
  const levelId = clampInt(src.level, 1, 9999, fallbackSide.level);
  const level = (!idx.fighterLevels.size || idx.fighterLevels.has(levelId)) ? levelId : fallbackSide.level;

  const components = Array.from({ length: 6 }, (_, slot) => {
    const cid = Number(src.components?.[slot] ?? 0);
    if (!Number.isInteger(cid) || cid <= 0) return 0;
    if (f?.components && f.components[cid]?.slot !== slot) return 0;
    return cid;
  });

  const rawEvo = clampInt(src.evolution, 0, 900, 0);
  const evolution = (f?.evolution && rawEvo && !f.evolution[rawEvo]) ? 0 : rawEvo;

  const modules = Array.from({ length: 4 }, (_, slot) => {
    const m = isObj(src.modules?.[slot]) ? src.modules[slot] : { id: 0, star: 0 };
    const id = Number(m.id || 0);
    if (!Number.isInteger(id) || id <= 0) return { id: 0, star: 0 };
    if (f?.modules && f.modules[id]?.slot !== slot) return { id: 0, star: 0 };
    const rawStar = clampInt(m.star, 0, 10, 0);
    const star = (f?.modules?.[id]?.stars && !f.modules[id].stars[rawStar]) ? 0 : rawStar;
    return { id, star };
  });

  return { level, components, evolution, modules };
}

function validateFighter(rawFighter, emptyFighter, idx) {
  const src = isObj(rawFighter) ? rawFighter : {};
  const name = typeof src.name === 'string' ? src.name.trim().slice(0, 100) : 'Account Sync';
  const rawState = isObj(src.state) ? src.state : {};
  const current = validateFighterSide(rawState.current, emptyFighter.state.current, idx);
  const target = validateFighterSide(rawState.target, current, idx);
  if (target.level < current.level) target.level = current.level;

  const row = idx.fighterLevels.get(current.level);
  const maxExp = row ? (row.phase || !row.progressTotal ? 0 : row.progressTotal - 1) : 1e9;
  const exp = clampInt(rawState.exp, 0, maxExp, 0);

  const other = Array.isArray(rawState.other) && rawState.other.length === 3
    ? rawState.other.map(v => clampNum(v, 0, 1e9, 0, 2))
    : [0, 0, 0];

  const h = isObj(rawState.holdings) ? rawState.holdings : {};
  const holdings = {
    chips: clampInt(h.chips, 0, 1e12, 0),
    parts: clampInt(h.parts, 0, 1e12, 0),
  };

  return {
    format: 'zroute-fighter-plan',
    version: 1,
    name: name || 'Account Sync',
    state: { current, target, exp, other, holdings },
  };
}

function validateGearLine(line, idx) {
  if (!isObj(line)) return null;
  const hero = Number(line.hero);
  const gear = Number(line.gear);
  if (idx.gearHeroes.size && !idx.gearHeroes.has(hero)) return null;
  const e = idx.equipById.get(gear);
  if (idx.equipById.size && !e) return null;
  const maxLv = e ? e.strengthen_levels.length - 1 : 40;
  const maxPi = e ? Math.max(0, e.promotion_levels.length - 1) : 25;
  const craft = Boolean(line.craft) && (!e || e.manufacturable);
  const from = craft ? 0 : clampInt(line.from, 0, maxLv, 0);
  const to = clampInt(line.to, from, maxLv, from);
  const start = (from === maxLv && maxPi > 0) ? clampInt(line.start, 0, maxPi, 0) : 0;
  const end = (to === maxLv && maxPi > 0) ? clampInt(line.end, start, maxPi, start) : 0;
  return { hero, gear, from, to, start, end, craft };
}

function validateGear(rawGear, emptyGear, idx) {
  const src = isObj(rawGear) ? rawGear : {};
  const inPlanner = isObj(src.planner) ? src.planner : {};
  const lineMap = new Map();
  if (Array.isArray(inPlanner.lines)) {
    for (const rawLine of inPlanner.lines) {
      const clean = validateGearLine(rawLine, idx);
      if (!clean) continue;
      const slot = idx.equipById.get(clean.gear)?.slot ?? clean.gear;
      lineMap.set(`${clean.hero}:${slot}`, clean);
    }
  }
  const owned = {};
  if (isObj(inPlanner.owned)) {
    for (const [k, v] of Object.entries(inPlanner.owned)) {
      if (idx.gearMaterials.size > 1 && !idx.gearMaterials.has(k)) continue;
      const n = clampInt(v, 0, 999999999999, 0);
      if (n > 0) owned[k] = n;
    }
  }

  const inArmory = isObj(src.armory) ? src.armory : {};
  const teamIn = Array.isArray(inArmory.team) ? inArmory.team.slice(0, 5) : [];
  while (teamIn.length < 5) teamIn.push({ id: 0, focus: 'normal' });
  const usedFam = new Set();
  const team = teamIn.map(m => {
    const id = Number(m?.id || 0);
    const focus = ['normal', 'carry', 'protect'].includes(m?.focus) ? m.focus : 'normal';
    if (!id || (idx.gearHeroes.size && !idx.gearHeroes.has(id))) return { id: 0, focus: 'normal' };
    const fam = heroFamily(idx, id);
    if (usedFam.has(fam)) return { id: 0, focus: 'normal' };
    usedFam.add(fam);
    return { id, focus };
  });

  const sIn = isObj(inArmory.settings) ? inArmory.settings : {};
  const settings = {
    goal: ['balanced', 'attack', 'hold'].includes(sIn.goal) ? sIn.goal : 'balanced',
    physical: [0, 25, 50, 75, 100].includes(Number(sIn.physical)) ? Number(sIn.physical) : 50,
    enemy: ['players', 'monsters'].includes(sIn.enemy) ? sIn.enemy : 'players',
    faction: ['unknown', 'Assault', 'Tactical', 'Warrior'].includes(sIn.faction) ? sIn.faction : 'unknown',
  };

  const lotMap = new Map();
  if (Array.isArray(inArmory.inv)) {
    for (const lot of inArmory.inv.slice(0, 500)) {
      if (!isObj(lot)) continue;
      const gear = Number(lot.gear);
      const e = idx.equipById.get(gear);
      if (idx.equipById.size && !e) continue;
      const maxLv = e ? e.strengthen_levels.length - 1 : 40;
      const maxPi = e ? Math.max(0, e.promotion_levels.length - 1) : 25;
      const lv = clampInt(lot.lv, 0, maxLv, 0);
      const pi = (lv === maxLv && maxPi > 0) ? clampInt(lot.pi, 0, maxPi, 0) : 0;
      const qty = clampInt(lot.qty, 1, 999, 1);
      const k = `${gear}:${lv}:${pi}`;
      const existing = lotMap.get(k);
      if (existing) existing.qty = Math.min(999, existing.qty + qty);
      else lotMap.set(k, { gear, lv, pi, qty });
    }
  }

  const inEx = isObj(src.exclusive) ? src.exclusive : emptyGear.exclusive;
  const exSel = Number(inEx.selectedHeroId || emptyGear.exclusive.selectedHeroId);
  const exclusive = {
    selectedHeroId: idx.exclusiveWeapons.size
      ? (idx.exclusiveWeapons.has(exSel) ? exSel : emptyGear.exclusive.selectedHeroId)
      : exSel,
    exFrom: String(clampInt(inEx.exFrom, 0, 30, 0)),
    exTo: String(clampInt(inEx.exTo, 0, 30, 10)),
    strTrack: String(inEx.strTrack || '10002'),
    strFrom: String(clampInt(inEx.strFrom, 0, 300, 0)),
    strTo: String(clampInt(inEx.strTo, 0, 300, 20)),
    hwQuality: String(clampInt(inEx.hwQuality, 3, 5, 5)),
    hwExtra: Boolean(inEx.hwExtra),
    hwFrom: String(clampInt(inEx.hwFrom, 0, 600, 0)),
    hwTo: String(clampInt(inEx.hwTo, 0, 600, 20)),
  };

  return {
    planner: { lines: [...lineMap.values()], owned },
    armory: { team, settings, inv: [...lotMap.values()] },
    exclusive,
  };
}

function validateSurvivors(rawList, idx) {
  if (!Array.isArray(rawList)) return [];
  const map = new Map();
  for (const row of rawList) {
    if (!isObj(row)) continue;
    const id = Number(row.id);
    if (!Number.isInteger(id) || id <= 0) continue;
    if (idx.survivors.size && !idx.survivors.has(id)) continue;
    const star = clampInt(row.star, 0, 25, 0);
    map.set(id, { id, star });
  }
  return [...map.values()].sort((a, b) => a.id - b.id);
}

function validateCosmetics(rawList, idx) {
  if (!Array.isArray(rawList)) return [];
  const out = new Set();
  for (const val of rawList) {
    const id = Number(val);
    if (!Number.isInteger(id) || id <= 0) continue;
    if (idx.cosmetics.size && !idx.cosmetics.has(id)) continue;
    out.add(id);
  }
  return [...out].sort((a, b) => a - b);
}

export function validateAccountBundle(doc, catalogs = {}) {
  if (!isObj(doc) || doc.format !== BUNDLE_FORMAT || doc.version !== BUNDLE_VERSION) {
    throw new Error('Invalid ZR Account Bundle format or version.');
  }
  const idx = buildCatalogIndex(catalogs);
  const empty = createEmptyBundle(catalogs);
  const profile = sanitizeProfileData(doc.profile);
  const base = validateBase(doc.base, empty.base, idx);
  const heroes = validateHeroes(doc.heroes, idx);
  const research = validateResearch(doc.research, empty.research, idx);
  const career = validateCareer(doc.career, idx);
  const fighter = validateFighter(doc.fighter, empty.fighter, idx);
  const gear = validateGear(doc.gear, empty.gear, idx);
  const survivors = validateSurvivors(doc.survivors, idx);
  const cosmetics = validateCosmetics(doc.cosmetics, idx);

  return {
    format: BUNDLE_FORMAT,
    version: BUNDLE_VERSION,
    updatedAt: typeof doc.updatedAt === 'string' && doc.updatedAt.length <= 40
      ? doc.updatedAt
      : new Date().toISOString(),
    source: typeof doc.source === 'string' ? doc.source.slice(0, 60) : 'web',
    profile,
    base,
    heroes,
    research,
    career,
    fighter,
    gear,
    survivors,
    cosmetics,
  };
}

export function readAccountBundle(catalogs = {}, explicitStorage = null) {
  const storage = safeStorage(explicitStorage);
  const empty = createEmptyBundle(catalogs);

  const profileRaw = readJsonKey(storage, STORAGE_KEYS.profile, {});
  const baseRaw = readJsonKey(storage, STORAGE_KEYS.base, null);
  const heroRosterRaw = readJsonKey(storage, STORAGE_KEYS.heroRoster, {});
  let squadRaw = [];
  try {
    const sqText = storage?.getItem(STORAGE_KEYS.heroSquad);
    if (sqText) squadRaw = sqText.split(',').map(Number);
  } catch (_) {}

  const researchRaw = readJsonKey(storage, STORAGE_KEYS.research, {});
  const careerRaw = readJsonKey(storage, STORAGE_KEYS.career, {});
  const fighterRaw = readJsonKey(storage, STORAGE_KEYS.fighter, empty.fighter);
  const gearPlannerRaw = readJsonKey(storage, STORAGE_KEYS.gearPlanner, empty.gear.planner);
  const gearAllocRaw = readJsonKey(storage, STORAGE_KEYS.gearAllocation, empty.gear.armory);
  const gearExRaw = readJsonKey(storage, STORAGE_KEYS.gearExclusive, empty.gear.exclusive);
  const survivorsRaw = readJsonKey(storage, STORAGE_KEYS.survivors, []);
  const cosmeticsRaw = readJsonKey(storage, STORAGE_KEYS.cosmetics, []);
  const metaRaw = readJsonKey(storage, STORAGE_KEYS.meta, {});

  const assembled = {
    format: BUNDLE_FORMAT,
    version: BUNDLE_VERSION,
    updatedAt: metaRaw?.updatedAt || new Date().toISOString(),
    source: metaRaw?.source || 'localStorage',
    profile: profileRaw,
    base: baseRaw || {
      ...empty.base,
      currentBase: profileRaw?.hq ?? empty.profile.hq,
      vipLevel: profileRaw?.vip ?? empty.profile.vip,
      otherBuildingSpeedPercent: profileRaw?.buildSpeed ?? empty.profile.buildSpeed,
    },
    heroes: {
      squad: squadRaw.length ? squadRaw : [0, 0, 0, 0, 0],
      roster: isObj(heroRosterRaw) ? heroRosterRaw : {},
    },
    research: {
      ...researchRaw,
      speed: researchRaw?.speed ?? profileRaw?.researchSpeed ?? empty.profile.researchSpeed,
    },
    career: careerRaw,
    fighter: fighterRaw,
    gear: {
      planner: gearPlannerRaw,
      armory: gearAllocRaw,
      exclusive: gearExRaw,
    },
    survivors: survivorsRaw,
    cosmetics: cosmeticsRaw,
  };

  return validateAccountBundle(assembled, catalogs);
}

export function harmonizeBundle(bundle, touchedSections = ACCOUNT_SECTIONS) {
  const b = clone(bundle);
  const touched = new Set(touchedSections);

  if (touched.has('base') && !touched.has('profile')) {
    b.profile.hq = clampInt(b.base.currentBase, 1, 30, b.profile.hq);
    b.profile.vip = clampInt(b.base.vipLevel, 0, 18, b.profile.vip);
    b.profile.buildSpeed = clampInt(b.base.otherBuildingSpeedPercent, 0, 1000, b.profile.buildSpeed);
  } else if (touched.has('profile')) {
    b.base.currentBase = b.profile.hq;
    b.base.vipLevel = b.profile.vip;
    b.base.otherBuildingSpeedPercent = b.profile.buildSpeed;
    if (!touched.has('research')) {
      b.research.speed = b.profile.researchSpeed;
    }
  }

  if (touched.has('research')) {
    b.profile.researchSpeed = clampInt(b.research.speed, 0, 1000, b.profile.researchSpeed);
    for (const rid of BASE_RESEARCH_IDS) {
      const lv = b.research.plan[String(rid)]?.c;
      if (Number.isInteger(lv)) b.base.researchLevels[rid] = Math.min(5, Math.max(0, lv));
    }
  } else if (touched.has('base')) {
    for (const rid of BASE_RESEARCH_IDS) {
      const lv = b.base.researchLevels[rid];
      if (Number.isInteger(lv) && lv > 0) {
        const cur = b.research.plan[String(rid)] || { c: 0, t: lv };
        b.research.plan[String(rid)] = { c: lv, t: Math.max(lv, cur.t) };
      }
    }
  }

  if (touched.has('career') && !touched.has('profile')) {
    if (b.career.classLevel > 40) b.career.season = 'S2';
    b.profile.season = b.career.season;
  }

  if (touched.has('heroes')) {
    const hasSquad = b.heroes.squad.some(id => id > 0);
    const armoryEmpty = b.gear.armory.team.every(m => !m.id);
    if (hasSquad && armoryEmpty) {
      b.gear.armory.team = b.heroes.squad.map(id => ({ id: id || 0, focus: 'normal' }));
    }
  }

  return b;
}

export function mergeAccountBundles(current, incoming, catalogs = {}, { sections = ACCOUNT_SECTIONS, mode = 'merge' } = {}) {
  const cur = validateAccountBundle(current, catalogs);
  const inc = validateAccountBundle(incoming, catalogs);
  const chosen = normalizeSectionList(sections);
  const out = clone(cur);

  for (const sec of chosen) {
    if (mode === 'replace') {
      out[sec] = clone(inc[sec]);
      continue;
    }

    if (sec === 'profile' || sec === 'base' || sec === 'fighter') {
      out[sec] = clone(inc[sec]);
    } else if (sec === 'heroes') {
      const incHasSquad = inc.heroes.squad.some(id => id > 0);
      out.heroes.squad = incHasSquad ? [...inc.heroes.squad] : [...cur.heroes.squad];
      out.heroes.roster = { ...cur.heroes.roster };
      for (const [hid, entry] of Object.entries(inc.heroes.roster)) {
        out.heroes.roster[hid] = clone(entry);
      }
    } else if (sec === 'research') {
      out.research.tree = inc.research.tree || cur.research.tree;
      out.research.speed = inc.research.speed ?? cur.research.speed;
      out.research.scope = inc.research.scope || cur.research.scope;
      out.research.plan = clone(cur.research.plan);
      for (const [tid, lv] of Object.entries(inc.research.plan)) {
        const prev = out.research.plan[tid];
        const nextC = lv.c;
        const nextT = Math.max(nextC, lv.t, prev?.t || 0);
        if (nextC || nextT) out.research.plan[tid] = { c: nextC, t: nextT };
      }
    } else if (sec === 'career') {
      out.career.activeClass = inc.career.activeClass || cur.career.activeClass;
      out.career.classLevel = Math.max(inc.career.classLevel || 1, 1);
      out.career.season = inc.career.season || cur.career.season;
      out.career.skills = { ...cur.career.skills, ...inc.career.skills };
    } else if (sec === 'gear') {
      const hasLines = inc.gear.planner.lines.length > 0;
      const hasOwned = Object.keys(inc.gear.planner.owned).length > 0;
      if (hasLines) {
        const mergedLines = new Map(
          cur.gear.planner.lines.map(l => [`${l.hero}:${l.gear}`, clone(l)])
        );
        for (const l of inc.gear.planner.lines) mergedLines.set(`${l.hero}:${l.gear}`, clone(l));
        out.gear.planner.lines = [...mergedLines.values()];
      }
      if (hasOwned) {
        out.gear.planner.owned = { ...cur.gear.planner.owned, ...inc.gear.planner.owned };
      }
      if (inc.gear.armory.team.some(m => m.id > 0)) {
        out.gear.armory.team = clone(inc.gear.armory.team);
      }
      if (inc.gear.armory.inv.length) {
        const lots = new Map(cur.gear.armory.inv.map(l => [`${l.gear}:${l.lv}:${l.pi}`, clone(l)]));
        for (const l of inc.gear.armory.inv) lots.set(`${l.gear}:${l.lv}:${l.pi}`, clone(l));
        out.gear.armory.inv = [...lots.values()];
      }
      if (inc.gear.exclusive) out.gear.exclusive = clone(inc.gear.exclusive);
    } else if (sec === 'survivors') {
      const map = new Map(cur.survivors.map(s => [s.id, s.star]));
      for (const s of inc.survivors) map.set(s.id, s.star);
      out.survivors = [...map.entries()].map(([id, star]) => ({ id, star })).sort((a, b) => a.id - b.id);
    } else if (sec === 'cosmetics') {
      out.cosmetics = [...new Set([...cur.cosmetics, ...inc.cosmetics])].sort((a, b) => a - b);
    }
  }

  out.updatedAt = new Date().toISOString();
  out.source = inc.source || 'sync';
  return validateAccountBundle(harmonizeBundle(out, chosen), catalogs);
}

export function diffAccountBundles(current, incoming, catalogs = {}, { sections = ACCOUNT_SECTIONS, mode = 'merge' } = {}) {
  const cur = validateAccountBundle(current, catalogs);
  const next = mergeAccountBundles(cur, incoming, catalogs, { sections, mode });
  const chosen = normalizeSectionList(sections);
  const idx = buildCatalogIndex(catalogs);

  const results = [];
  for (const sec of chosen) {
    const items = [];
    if (sec === 'profile') {
      for (const k of Object.keys(PROFILE_DEFAULTS)) {
        if (cur.profile[k] !== next.profile[k]) {
          items.push({ label: k, before: String(cur.profile[k]), after: String(next.profile[k]) });
        }
      }
    } else if (sec === 'base') {
      if (cur.base.currentBase !== next.base.currentBase) {
        items.push({ label: 'Base HQ', before: `Lv.${cur.base.currentBase}`, after: `Lv.${next.base.currentBase}` });
      }
      for (const bid of BASE_BUILDING_IDS) {
        if (cur.base.buildingLevels[bid] !== next.base.buildingLevels[bid]) {
          const name = idx.buildings.get(bid)?.name || `Building ${bid}`;
          items.push({ label: name, before: `Lv.${cur.base.buildingLevels[bid]}`, after: `Lv.${next.base.buildingLevels[bid]}` });
        }
      }
    } else if (sec === 'heroes') {
      if (cur.heroes.squad.join(',') !== next.heroes.squad.join(',')) {
        const fmtSq = arr => arr.map(id => idx.heroes.get(id)?.name || (id ? `#${id}` : '—')).join(' · ');
        items.push({ label: 'Main Squad', before: fmtSq(cur.heroes.squad), after: fmtSq(next.heroes.squad) });
      }
      const allIds = new Set([...Object.keys(cur.heroes.roster), ...Object.keys(next.heroes.roster)]);
      for (const hid of allIds) {
        const a = cur.heroes.roster[hid], b = next.heroes.roster[hid];
        if (JSON.stringify(a) !== JSON.stringify(b)) {
          const name = idx.heroes.get(Number(hid))?.name || `Hero ${hid}`;
          items.push({
            label: name,
            before: a ? `Lv.${a.level} · ${a.stars}★${a.exclusiveLevel ? ` · EW Lv.${a.exclusiveLevel}` : ''}` : 'Not tracked',
            after: b ? `Lv.${b.level} · ${b.stars}★${b.exclusiveLevel ? ` · EW Lv.${b.exclusiveLevel}` : ''}` : 'Removed',
          });
        }
      }
    } else if (sec === 'research') {
      if (cur.research.speed !== next.research.speed) {
        items.push({ label: 'Research Speed %', before: `${cur.research.speed}%`, after: `${next.research.speed}%` });
      }
      const tids = new Set([...Object.keys(cur.research.plan), ...Object.keys(next.research.plan)]);
      for (const tid of tids) {
        const a = cur.research.plan[tid], b = next.research.plan[tid];
        if (a?.c !== b?.c || a?.t !== b?.t) {
          const name = idx.techs.get(tid)?.name || `Tech ${tid}`;
          items.push({
            label: name,
            before: a ? `Lv.${a.c} → ${a.t}` : 'Lv.0',
            after: b ? `Lv.${b.c} → ${b.t}` : 'Lv.0',
          });
        }
      }
    } else if (sec === 'career') {
      if (cur.career.activeClass !== next.career.activeClass || cur.career.classLevel !== next.career.classLevel) {
        items.push({
          label: 'Class & Level',
          before: `${cur.career.activeClass} Lv.${cur.career.classLevel}`,
          after: `${next.career.activeClass} Lv.${next.career.classLevel}`,
        });
      }
      const sids = new Set([...Object.keys(cur.career.skills), ...Object.keys(next.career.skills)]);
      for (const sid of sids) {
        if ((cur.career.skills[sid] || 0) !== (next.career.skills[sid] || 0)) {
          const name = idx.careerSkills.get(sid)?.name || `Skill ${sid}`;
          items.push({
            label: name,
            before: `Rank ${cur.career.skills[sid] || 0}`,
            after: `Rank ${next.career.skills[sid] || 0}`,
          });
        }
      }
    } else if (sec === 'fighter') {
      const a = cur.fighter.state, b = next.fighter.state;
      if (a.current.level !== b.current.level) {
        const la = idx.fighterLevels.get(a.current.level), lb = idx.fighterLevels.get(b.current.level);
        items.push({
          label: 'Fighter Level',
          before: la ? `Lv.${la.level}${la.phase ? ` S${la.phase - 1}` : ''}` : `#${a.current.level}`,
          after: lb ? `Lv.${lb.level}${lb.phase ? ` S${lb.phase - 1}` : ''}` : `#${b.current.level}`,
        });
      }
      if (JSON.stringify(a.current.components) !== JSON.stringify(b.current.components)) {
        items.push({ label: 'Components (6 slots)', before: a.current.components.join('/'), after: b.current.components.join('/') });
      }
      if (JSON.stringify(a.current.modules) !== JSON.stringify(b.current.modules)) {
        items.push({
          label: 'Wingman Chips',
          before: `${a.current.modules.filter(m => m.id > 0).length} equipped`,
          after: `${b.current.modules.filter(m => m.id > 0).length} equipped`,
        });
      }
      if (a.holdings.chips !== b.holdings.chips || a.holdings.parts !== b.holdings.parts) {
        items.push({
          label: 'Fighter Materials',
          before: `${a.holdings.chips} chips / ${a.holdings.parts} parts`,
          after: `${b.holdings.chips} chips / ${b.holdings.parts} parts`,
        });
      }
    } else if (sec === 'gear') {
      if (JSON.stringify(cur.gear) !== JSON.stringify(next.gear)) {
        items.push({
          label: 'Gear Planner & Armory',
          before: `${cur.gear.planner.lines.length} targets · ${cur.gear.armory.inv.reduce((n, l) => n + l.qty, 0)} pieces`,
          after: `${next.gear.planner.lines.length} targets · ${next.gear.armory.inv.reduce((n, l) => n + l.qty, 0)} pieces`,
        });
      }
    } else if (sec === 'survivors') {
      if (JSON.stringify(cur.survivors) !== JSON.stringify(next.survivors)) {
        items.push({
          label: 'Survivor Roster',
          before: `${cur.survivors.length} survivors`,
          after: `${next.survivors.length} survivors`,
        });
      }
    } else if (sec === 'cosmetics') {
      if (JSON.stringify(cur.cosmetics) !== JSON.stringify(next.cosmetics)) {
        items.push({
          label: 'Owned Cosmetics',
          before: `${cur.cosmetics.length} owned`,
          after: `${next.cosmetics.length} owned`,
        });
      }
    }

    results.push({
      section: sec,
      label: SECTION_LABELS[sec],
      changed: items.length > 0,
      changeCount: items.length,
      items: items.slice(0, 24),
      truncated: Math.max(0, items.length - 24),
    });
  }
  return results;
}

export function writeAccountBundleRaw(bundle, explicitStorage = null) {
  const storage = safeStorage(explicitStorage);
  if (!storage) return false;
  writeJsonKey(storage, STORAGE_KEYS.profile, bundle.profile);
  writeJsonKey(storage, STORAGE_KEYS.base, bundle.base);
  writeJsonKey(storage, STORAGE_KEYS.heroRoster, bundle.heroes.roster);
  try {
    storage.setItem(STORAGE_KEYS.heroSquad, bundle.heroes.squad.join(','));
  } catch (_) {}
  writeJsonKey(storage, STORAGE_KEYS.research, bundle.research);
  writeJsonKey(storage, STORAGE_KEYS.career, bundle.career);
  writeJsonKey(storage, STORAGE_KEYS.fighter, bundle.fighter);
  writeJsonKey(storage, STORAGE_KEYS.gearPlanner, bundle.gear.planner);
  writeJsonKey(storage, STORAGE_KEYS.gearAllocation, bundle.gear.armory);
  writeJsonKey(storage, STORAGE_KEYS.gearExclusive, bundle.gear.exclusive);
  writeJsonKey(storage, STORAGE_KEYS.survivors, bundle.survivors);
  writeJsonKey(storage, STORAGE_KEYS.cosmetics, bundle.cosmetics);
  writeJsonKey(storage, STORAGE_KEYS.meta, { updatedAt: bundle.updatedAt, source: bundle.source });

  try {
    if (typeof globalThis.window !== 'undefined') {
      globalThis.window.dispatchEvent(new CustomEvent('zr:profile-change', { detail: bundle.profile }));
      globalThis.window.dispatchEvent(new CustomEvent('zr:account-sync', { detail: bundle }));
    }
  } catch (_) {}
  return true;
}

export function applyAccountBundle(incoming, catalogs = {}, { sections = ACCOUNT_SECTIONS, mode = 'merge', storage: explicitStorage = null, saveUndo = true } = {}) {
  const storage = safeStorage(explicitStorage);
  const current = readAccountBundle(catalogs, storage);
  if (saveUndo && storage) {
    writeJsonKey(storage, STORAGE_KEYS.undo, current);
  }
  const merged = mergeAccountBundles(current, incoming, catalogs, { sections, mode });
  writeAccountBundleRaw(merged, storage);
  return merged;
}

export function hasUndoSnapshot(explicitStorage = null) {
  const storage = safeStorage(explicitStorage);
  return Boolean(readJsonKey(storage, STORAGE_KEYS.undo, null));
}

export function undoLastAccountImport(catalogs = {}, explicitStorage = null) {
  const storage = safeStorage(explicitStorage);
  const snap = readJsonKey(storage, STORAGE_KEYS.undo, null);
  if (!snap) throw new Error('No previous account snapshot is saved to undo.');
  const restored = validateAccountBundle(snap, catalogs);
  writeAccountBundleRaw(restored, storage);
  try {
    storage.removeItem(STORAGE_KEYS.undo);
  } catch (_) {}
  return restored;
}

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64) {
  if (!/^[A-Za-z0-9_-]+$/.test(b64) || b64.length % 4 === 1) {
    throw new Error('Malformed sync code characters.');
  }
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  return Uint8Array.from(bin, ch => ch.charCodeAt(0));
}

export function encodeSyncCode(bundle, catalogs = {}) {
  const clean = validateAccountBundle(bundle, catalogs);
  const json = JSON.stringify(clean);
  const bytes = new TextEncoder().encode(json);
  return 'ZR1U:' + bytesToBase64Url(bytes);
}

export function decodeSyncCode(code, catalogs = {}) {
  if (typeof code !== 'string' || code.length > MAX_SYNC_CODE_CHARS) {
    throw new Error('Sync code is empty or too large.');
  }
  const trimmed = code.trim();
  if (!trimmed.startsWith('ZR1U:')) {
    if (trimmed.startsWith('ZR1:')) {
      throw new Error('Compressed ZR1 code requires async decoder.');
    }
    throw new Error('Unsupported sync code prefix (expected ZR1: or ZR1U:).');
  }
  const bytes = base64UrlToBytes(trimmed.slice(5));
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  return validateAccountBundle(JSON.parse(text), catalogs);
}

export async function encodeSyncCodeAsync(bundle, catalogs = {}) {
  const clean = validateAccountBundle(bundle, catalogs);
  const raw = new TextEncoder().encode(JSON.stringify(clean));
  if (typeof CompressionStream === 'function') {
    const cs = new CompressionStream('deflate-raw');
    const writer = cs.writable.getWriter();
    writer.write(raw);
    writer.close();
    const out = await new Response(cs.readable).arrayBuffer();
    return 'ZR1:' + bytesToBase64Url(new Uint8Array(out));
  }
  return 'ZR1U:' + bytesToBase64Url(raw);
}

export async function decodeSyncCodeAsync(code, catalogs = {}) {
  if (typeof code !== 'string' || code.length > MAX_SYNC_CODE_CHARS) {
    throw new Error('Sync code is empty or too large.');
  }
  const trimmed = code.trim();
  if (trimmed.startsWith('ZR1U:')) return decodeSyncCode(trimmed, catalogs);
  if (!trimmed.startsWith('ZR1:')) throw new Error('Unsupported sync code format.');
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser cannot decompress ZR1 codes; use JSON or ZR1U format.');
  }
  const comp = base64UrlToBytes(trimmed.slice(4));
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(comp);
  writer.close();
  const raw = await new Response(ds.readable).arrayBuffer();
  const text = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(raw));
  return validateAccountBundle(JSON.parse(text), catalogs);
}

export function parseAnyImport(text, catalogs = {}, currentBundle = null) {
  if (typeof text !== 'string' || text.length > MAX_BUNDLE_BYTES) {
    throw new Error('Import payload is empty or exceeds 2 MB.');
  }
  const trimmed = text.trim();
  if (!trimmed) throw new Error('Import input is empty.');

  if (trimmed.startsWith('ZR1U:')) {
    const bundle = decodeSyncCode(trimmed, catalogs);
    return { kind: 'sync-code', sections: [...ACCOUNT_SECTIONS], bundle };
  }
  if (trimmed.startsWith('ZR1:')) {
    throw new Error('USE_ASYNC_SYNC_CODE');
  }

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch (e) {
    throw new Error(`Invalid JSON: ${e.message}`);
  }
  if (!isObj(parsed)) throw new Error('Imported JSON must be an object.');

  if (parsed.format === BUNDLE_FORMAT) {
    return {
      kind: 'bundle',
      sections: [...ACCOUNT_SECTIONS],
      bundle: validateAccountBundle(parsed, catalogs),
    };
  }

  const baseBundle = currentBundle
    ? validateAccountBundle(currentBundle, catalogs)
    : createEmptyBundle(catalogs);

  if (parsed.schema === 'zroute-base-planner') {
    baseBundle.base = validateBase(parsed, baseBundle.base, buildCatalogIndex(catalogs));
    baseBundle.profile.hq = clampInt(baseBundle.base.currentBase, 1, 30, baseBundle.profile.hq);
    baseBundle.profile.vip = clampInt(baseBundle.base.vipLevel, 0, 18, baseBundle.profile.vip);
    baseBundle.profile.buildSpeed = clampInt(baseBundle.base.otherBuildingSpeedPercent, 0, 1000, baseBundle.profile.buildSpeed);
    return { kind: 'base-plan', sections: ['base', 'profile'], bundle: validateAccountBundle(baseBundle, catalogs) };
  }

  if (parsed.format === 'zroute-research-plan' && isObj(parsed.state)) {
    baseBundle.research = validateResearch(parsed.state, baseBundle.research, buildCatalogIndex(catalogs));
    baseBundle.profile.researchSpeed = clampInt(baseBundle.research.speed, 0, 1000, baseBundle.profile.researchSpeed);
    return { kind: 'research-plan', sections: ['research', 'profile'], bundle: validateAccountBundle(baseBundle, catalogs) };
  }

  if (parsed.format === 'zroute-fighter-plan' && isObj(parsed.state)) {
    baseBundle.fighter = validateFighter(parsed, baseBundle.fighter, buildCatalogIndex(catalogs));
    return { kind: 'fighter-plan', sections: ['fighter'], bundle: validateAccountBundle(baseBundle, catalogs) };
  }

  if (isObj(parsed.zr_profile)) {
    baseBundle.profile = sanitizeProfileData(parsed.zr_profile);
    return { kind: 'profile', sections: ['profile'], bundle: validateAccountBundle(baseBundle, catalogs) };
  }

  throw new Error('Unrecognized file format. Expected ZR Account Bundle, Base/Research/Fighter JSON, Profile JSON, or ZR1 sync code.');
}

export function summarizeBundleCompletion(bundle, catalogs = {}) {
  const b = validateAccountBundle(bundle, catalogs);
  const ownedHeroes = Object.values(b.heroes.roster).filter(h => h.owned !== false).length;
  const squadCount = b.heroes.squad.filter(id => id > 0).length;
  const totalTechs = (catalogs.research?.trees || []).reduce((n, t) => n + (t.techs?.length || 0), 0) || 332;
  const trackedTechs = Object.values(b.research.plan).filter(lv => lv.c > 0 || lv.t > 0).length;
  const careerRanks = Object.values(b.career.skills).reduce((n, r) => n + Number(r || 0), 0);
  const fighterRow = (catalogs.fighter?.levels || []).find(l => l.id === b.fighter.state.current.level);
  const equippedComps = b.fighter.state.current.components.filter(Boolean).length;
  const equippedChips = b.fighter.state.current.modules.filter(m => m.id > 0).length;
  const armoryCount = b.gear.armory.inv.reduce((n, l) => n + (l.qty || 0), 0);

  return {
    hq: b.profile.hq,
    squadPowerM: b.profile.squadPowerM,
    ownedHeroes,
    squadCount,
    trackedTechs,
    totalTechs,
    careerClass: b.career.activeClass === 'war-leader' ? 'War Leader' : 'Engineer',
    careerLevel: b.career.classLevel,
    careerRanks,
    fighterLevel: fighterRow?.level || 1,
    equippedComps,
    equippedChips,
    armoryCount,
    gearTargets: b.gear.planner.lines.length,
    survivorCount: b.survivors.length,
    cosmeticCount: b.cosmetics.length,
  };
}
