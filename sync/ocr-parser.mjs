/**
 * Deterministic in-game OCR / iOS Live Text / Google Lens parser for Z Route: Redemption.
 * Runs 100% locally in Browser or Node.js with zero external network calls.
 */
import { BASE_BUILDING_IDS, createEmptyBundle } from '../assets/account-bundle.mjs';

const HERO_TYPO_MAP = new Map([
  ['luclan', 'lucian'],
  ['v1ctor', 'victor'],
  ['vlctor', 'victor'],
  ['m0nroe', 'monroe'],
  ['monr0e', 'monroe'],
  ['k1m mina', 'kim mina'],
  ['k1m', 'kim mina'],
  ['kim', 'kim mina'],
  ['t0xina', 'toxina'],
  ['beкka', 'bekka'],
  ['katyа', 'katya'],
  ['arn0ld', 'arnold'],
  ['carter', 'carter'],
  ['virgilio', 'virgilio'],
  ['jacks0n', 'jackson'],
]);

const BUILDING_ALIASES = new Map([
  [1001, ['base', 'hq', 'command center', 'headquarters', 'control center']],
  [1002, ['defense line', 'wall', 'defense wall']],
  [1004, ['hospital', 'medical bay']],
  [1006, ['radar', 'radar station']],
  [1007, ['alpha research division', 'research division', 'institute', 'research lab', 'laboratory']],
  [1010, ['alliance center', 'alliance hall', 'embassy']],
  [1020, ['soldier training camp', 'training camp', 'barracks']],
  [5006, ['drill ground', 'drill grounds', 'parade ground']],
  [5013, ['squad 1', 'squad i', 'first squad', 'march slot 1']],
  [5031, ['engineering department', 'engineering dept', 'tech hub']],
  [5044, ['warrior training center', 'warrior center']],
  [5045, ['assault training center', 'assault center']],
  [5046, ['tactical training center', 'tactical center']],
]);

export function normalizeOcrText(raw) {
  let s = String(raw || '');
  // Normalize Unicode Roman numerals & fullwidth characters
  const roman = {
    '\u2160': 'I', '\u2161': 'II', '\u2162': 'III', '\u2163': 'IV', '\u2164': 'V',
    '\u2165': 'VI', '\u2166': 'VII', '\u2167': 'VIII', '\u2168': 'IX', '\u2169': 'X',
  };
  s = s.replace(/[\u2160-\u2169]/g, ch => roman[ch] || ch);
  s = s.replace(/[\u2018\u2019`´]/g, "'").replace(/[\u201c\u201d]/g, '"');
  s = s.replace(/\u2605|\u2606|\u272f|\u2b50/g, '★');
  s = s.replace(/\r\n?/g, '\n');
  s = s.replace(/[|¦]/g, ' ');
  // Normalize common Lv/Level prefixes
  s = s.replace(/\b(?:Lv|Lv\.|LV|Level|LVL)\s*[:.]?\s*(\d+)/gi, 'Lv.$1');
  // Fix common OCR slips inside numeric X/Y fractions like O/5 or l/5
  s = s.replace(/(^|\s)([OlI])\/(\d{1,2})\b/gm, (_, pre, ch, den) => `${pre}${ch === 'O' ? '0' : '1'}/${den}`);
  return s;
}

function cleanTokenStr(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9\s.+\-★/γ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  const n = a.length, m = b.length;
  if (!n) return m;
  if (!m) return n;
  let prev = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const cur = [i];
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[m];
}

function trailingRomanSuffix(s) {
  const m = String(s || '').trim().match(/(?:^|\s)(i|ii|iii|iv|v|\d+)$/i);
  return m ? m[1].toUpperCase() : '';
}

export function fuzzyMatchName(candidate, entries, { minScore = 0.78 } = {}) {
  const q = cleanTokenStr(candidate);
  if (!q || q.length < 3) return null;
  const qSuffix = trailingRomanSuffix(q);

  let best = null;
  let bestScore = 0;
  for (const entry of entries) {
    const target = cleanTokenStr(entry.matchName ?? entry.name);
    if (!target) continue;
    const tSuffix = trailingRomanSuffix(target);
    // Guard against Quick Construction I vs II vs III vs IV mixups
    if (tSuffix && qSuffix && tSuffix !== qSuffix) continue;
    if (tSuffix && !qSuffix && entries.some(other => other !== entry && cleanTokenStr(other.matchName ?? other.name).startsWith(target.replace(/\s+\S+$/, '')))) {
      continue;
    }
    if (q === target) return { entry, score: 1.0 };
    if (q.includes(target) && target.length >= 5) {
      const sc = 0.94;
      if (sc > bestScore) { bestScore = sc; best = entry; }
      continue;
    }
    const maxLen = Math.max(q.length, target.length);
    const sim = 1 - levenshtein(q, target) / maxLen;
    if (sim > bestScore) {
      bestScore = sim;
      best = entry;
    }
  }
  return best && bestScore >= minScore ? { entry: best, score: bestScore } : null;
}

function parseCompactNumber(str) {
  const raw = String(str || '').trim().replace(/,/g, '');
  const m = raw.match(/^(\d+(?:\.\d+)?)\s*([KMB])?$/i);
  if (!m) return null;
  const base = Number(m[1]);
  if (!Number.isFinite(base)) return null;
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] || '').toLowerCase()] || 1;
  return Math.round(base * mult);
}

function getHeroList(catalogs) {
  return Array.isArray(catalogs?.heroes)
    ? catalogs.heroes
    : (catalogs?.heroes?.playable_heroes || []);
}

export function classifyScreenText(rawText, catalogs = {}) {
  const text = normalizeOcrText(rawText).toLowerCase();
  const scores = {
    profile: 0,
    base: 0,
    heroes: 0,
    research: 0,
    career: 0,
    fighter: 0,
    gear: 0,
    survivors: 0,
  };

  if (/\b(commander|vip\s*\d+|alliance gift|server age|server day|total power|build speed|research speed|troop tier|hq\s*lv)\b/.test(text)) scores.profile += 4;
  if (/\b(defense line|alpha research|soldier training camp|drill ground|engineering department|warrior training center|assault training center|tactical training center|base\s*lv)\b/.test(text)) scores.base += 5;
  if (/\b(exclusive weapon|hero exp|frontline|backline|main squad|squad formation)\b/.test(text)) scores.heroes += 4;
  const heroes = getHeroList(catalogs);
  let heroHits = 0;
  for (const h of heroes) {
    if (text.includes(h.name.toLowerCase())) heroHits++;
  }
  if (heroHits >= 1) scores.heroes += Math.min(8, heroHits * 2);

  if (/\b(quick construction|full development|prosperous economy|super soldiers|offense strategy|defense strategy|alliance competition|research institute|technology|alpha research)\b/.test(text)) scores.research += 4;
  const techHits = (catalogs.research?.trees || [])
    .flatMap(t => t.techs || [])
    .filter(tech => text.includes(tech.name.toLowerCase())).length;
  if (techHits >= 1) scores.research += Math.min(10, techHits * 3);

  if (/\b(engineer|war leader|class level|class lv|career skill|profession|accelerate production|instant recall|demolition specialist|charge banner)\b/.test(text)) scores.career += 5;
  const careerHits = (catalogs.career?.skills || []).filter(s => text.includes(s.name.toLowerCase())).length;
  if (careerHits >= 1) scores.career += Math.min(10, careerHits * 3);

  if (/\b(sky fighter|fighter|navigator|composite armor|infrared detector|battery pack|tactical missile|combat chip|fighter part|wingman|evolution)\b/.test(text)) scores.fighter += 5;
  if (/\b(rifle|helmet|scope|bulletproof vest|refined stone|heat-resistant gold|composite material|conductive crystal|blueprint)\b/.test(text)) scores.gear += 5;
  if ((catalogs.survivors?.survivors || []).some(s => new RegExp(`\\b${s.name.toLowerCase()}\\b`).test(text))) scores.survivors += 3;

  const detected = Object.entries(scores)
    .filter(([, sc]) => sc >= 3)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);

  return {
    primary: detected[0] || 'mixed',
    detected,
    scores,
  };
}

function makeFinding({ section, key, label, value, displayValue, confidence = 'high', evidence = '' }) {
  return {
    id: `${section}:${key}`,
    section,
    key,
    label,
    value,
    displayValue: String(displayValue ?? value),
    confidence,
    evidence: String(evidence || '').trim().slice(0, 110),
    selected: true,
  };
}

function addFinding(map, finding) {
  const rank = { high: 3, medium: 2, low: 1 };
  const prev = map.get(finding.id);
  if (!prev || rank[finding.confidence] > rank[prev.confidence]) {
    map.set(finding.id, finding);
  }
}

export function parseOcrText(rawText, catalogs = {}, { hint = 'auto' } = {}) {
  const normalized = normalizeOcrText(rawText);
  // Split both newlines and middot/bullet separators so stacked or single-line summaries parse cleanly per segment
  const rawLines = normalized.split('\n').map(l => l.trim()).filter(Boolean);
  const lines = rawLines.flatMap(l => l.split(/\s*[·•;]\s*/).map(s => s.trim()).filter(Boolean));
  const screens = classifyScreenText(normalized, catalogs);
  const findings = new Map();
  const warnings = [];

  const allow = name => hint === 'auto' || hint === name || screens.detected.includes(name);

  // Build lookup tables
  const buildingMap = new Map((catalogs.progression?.buildings || []).map(b => [Number(b.id), b]));
  const heroList = getHeroList(catalogs);
  const exclusiveHeroIds = new Set((catalogs.exclusive?.exclusive_weapons || []).map(w => Number(w.hero_id)));
  const allTechs = (catalogs.research?.trees || []).flatMap(tree =>
    (tree.techs || []).map(t => ({ ...t, treeId: tree.id, treeName: tree.name }))
  );
  const allSkills = catalogs.career?.skills || [];
  const allModules = Object.values(catalogs.fighter?.modules || {});
  const slotDefs = catalogs.fighter?.slots || [
    { slot: 0, name: 'Navigator' },
    { slot: 1, name: 'Engine' },
    { slot: 2, name: 'Composite Armor' },
    { slot: 3, name: 'Infrared Detector' },
    { slot: 4, name: 'Battery Pack' },
    { slot: 5, name: 'Tactical Missile' },
  ];

  // Window iterator: 1-line and 2-line joined segments for stacked UI labels
  const windows = [];
  for (let i = 0; i < lines.length; i++) {
    windows.push({ text: lines[i], line: lines[i], next: lines[i + 1] || '', idx: i });
    if (i + 1 < lines.length) {
      windows.push({ text: `${lines[i]} ${lines[i + 1]}`, line: lines[i], next: lines[i + 1], idx: i, paired: true });
    }
  }

  // 1. PROFILE EXTRACTOR
  if (allow('profile') || /\b(vip|hq|base\s*lv|power|troop|season)\b/i.test(normalized)) {
    for (const ln of lines) {
      const hqM = ln.match(/\b(?:HQ|Base|Command Center)\s*(?:Lv\.?|Level)?\s*(\d{1,2})\b/i);
      if (hqM && Number(hqM[1]) >= 1 && Number(hqM[1]) <= 30) {
        addFinding(findings, makeFinding({
          section: 'profile', key: 'hq', label: 'HQ Level', value: Number(hqM[1]), displayValue: `Lv.${hqM[1]}`, confidence: 'high', evidence: ln,
        }));
      }
      const vipM = ln.match(/\bVIP\s*(?:Lv\.?)?\s*(\d{1,2})\b/i);
      if (vipM && Number(vipM[1]) <= 18) {
        addFinding(findings, makeFinding({
          section: 'profile', key: 'vip', label: 'VIP Level', value: Number(vipM[1]), displayValue: `VIP ${vipM[1]}`, confidence: 'high', evidence: ln,
        }));
      }
      const giftM = ln.match(/\bAlliance\s*Gift\s*(?:Lv\.?)?\s*(\d{1,2})\b/i);
      if (giftM && Number(giftM[1]) >= 1 && Number(giftM[1]) <= 40) {
        addFinding(findings, makeFinding({
          section: 'profile', key: 'giftLevel', label: 'Alliance Gift Level', value: Number(giftM[1]), displayValue: `Lv.${giftM[1]}`, confidence: 'high', evidence: ln,
        }));
      }
      const dayM = ln.match(/\bServer\s*(?:Age|Day)\s*[:.]?\s*(\d{1,3})\b/i);
      if (dayM) {
        addFinding(findings, makeFinding({
          section: 'profile', key: 'serverDay', label: 'Server Age (Days)', value: Number(dayM[1]), displayValue: `Day ${dayM[1]}`, confidence: 'high', evidence: ln,
        }));
      }
      const tierM = ln.match(/\b(?:Troop\s*Tier|Soldier\s*Tier|Tier)\s*T?(\d{1,2})\b|\bT(10|[1-9])\s*(?:Troops|Soldiers)\b/i);
      const tVal = Number(tierM?.[1] || tierM?.[2]);
      if (tVal >= 1 && tVal <= 10) {
        addFinding(findings, makeFinding({
          section: 'profile', key: 'troopTier', label: 'Troop Tier', value: tVal, displayValue: `T${tVal}`, confidence: 'high', evidence: ln,
        }));
      }
      const sqPwrM = ln.match(/\b(?:Main\s*Squad|Squad\s*1|First\s*Squad)\s*(?:Power)?\s*[:.]?\s*([\d,.]+\s*[KMB]?)\b/i);
      if (sqPwrM) {
        const rawP = parseCompactNumber(sqPwrM[1]);
        if (rawP) {
          const millions = Math.round((rawP >= 1000 ? rawP / 1e6 : rawP) * 100) / 100;
          if (millions >= 0.05 && millions <= 500) {
            addFinding(findings, makeFinding({
              section: 'profile', key: 'squadPowerM', label: 'Main Squad Power', value: millions, displayValue: `${millions}M`, confidence: 'high', evidence: ln,
            }));
          }
        }
      }
      for (const [rx, k, label] of [
        [/\bBuild(?:ing)?\s*Speed\s*[:+]?\s*(\d+(?:\.\d+)?)\s*%/i, 'buildSpeed', 'Build Speed %'],
        [/\bResearch\s*Speed\s*[:+]?\s*(\d+(?:\.\d+)?)\s*%/i, 'researchSpeed', 'Research Speed %'],
        [/\bTrain(?:ing)?\s*Speed\s*[:+]?\s*(\d+(?:\.\d+)?)\s*%/i, 'trainSpeed', 'Train Speed %'],
      ]) {
        const sm = ln.match(rx);
        if (sm) {
          const pct = Math.round(Number(sm[1]));
          if (pct >= 0 && pct <= 1000) {
            addFinding(findings, makeFinding({
              section: 'profile', key: k, label, value: pct, displayValue: `+${pct}%`, confidence: 'high', evidence: ln,
            }));
          }
        }
      }
      const seasonM = ln.match(/\bSeason\s*(0|1|2|S0|S1|S2)\b/i);
      if (seasonM) {
        const sv = seasonM[1].toUpperCase().startsWith('S') ? seasonM[1].toUpperCase() : `S${seasonM[1]}`;
        if (['S0', 'S1', 'S2'].includes(sv)) {
          addFinding(findings, makeFinding({
            section: 'profile', key: 'season', label: 'Active Season', value: sv, displayValue: sv, confidence: 'high', evidence: ln,
          }));
        }
      }
    }
  }

  // 2. BASE BUILDINGS EXTRACTOR
  for (const w of windows) {
    const lvM = w.text.match(/\bLv\.?\s*(\d{1,2})\b|\b(\d{1,2})\s*\/\s*(?:30|1)\b/i);
    if (!lvM) continue;
    const lv = Number(lvM[1] ?? lvM[2]);
    for (const bid of [1001, ...BASE_BUILDING_IDS]) {
      const bObj = buildingMap.get(bid);
      const aliases = [...(BUILDING_ALIASES.get(bid) || []), bObj?.name?.toLowerCase()].filter(Boolean);
      const low = w.text.toLowerCase();
      // Match longest alias with word boundary
      const hit = aliases.some(a => new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(low));
      if (!hit) continue;
      // Avoid confusing "Base" inside other phrases unless it's "Base Lv.X"
      if (bid === 1001 && !/\b(?:Base|HQ)\s*Lv\.?\s*\d{1,2}\b/i.test(w.text)) continue;
      const maxLv = bid === 1006 ? 1 : 30;
      if (lv < 0 || lv > maxLv) continue;
      if (bid === 1001) {
        addFinding(findings, makeFinding({
          section: 'base', key: 'currentBase', label: 'Base HQ Level', value: lv, displayValue: `Lv.${lv}`, confidence: w.paired ? 'medium' : 'high', evidence: w.text,
        }));
      } else {
        addFinding(findings, makeFinding({
          section: 'base', key: `b_${bid}`, label: bObj?.name || `Building ${bid}`, value: lv, displayValue: `Lv.${lv}`, confidence: w.paired ? 'medium' : 'high', evidence: w.text,
        }));
      }
    }
  }

  // 3. RESEARCH TREE & TECH EXTRACTOR
  if (allow('research') || /\b\d{1,2}\s*\/\s*(?:5|10|20)\b/.test(normalized)) {
    const activeTreeHit = (catalogs.research?.trees || []).find(t =>
      new RegExp(`\\b${t.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(normalized)
    );
    if (activeTreeHit) {
      addFinding(findings, makeFinding({
        section: 'research', key: 'tree', label: 'Research Tree', value: activeTreeHit.id, displayValue: activeTreeHit.name, confidence: 'high', evidence: activeTreeHit.name,
      }));
    }

    const techEntries = allTechs.map(t => ({ ...t, matchName: t.name }));
    for (const w of windows) {
      const frac = w.text.match(/\b(\d{1,2})\s*\/\s*(\d{1,2})\b/);
      const lvOnly = !frac && w.text.match(/\bLv\.?\s*(\d{1,2})\b/i);
      if (!frac && !lvOnly) continue;

      const labelPart = w.line
        .replace(/\b\d{1,2}\s*\/\s*\d{1,2}\b.*$/, '')
        .replace(/\bLv\.?\s*\d{1,2}\b.*$/i, '')
        .trim();
      const hit = fuzzyMatchName(labelPart, techEntries, { minScore: 0.78 });
      if (!hit) continue;
      const tech = hit.entry;
      const cVal = frac ? Number(frac[1]) : Number(lvOnly[1]);
      const denVal = frac ? Number(frac[2]) : null;
      if (cVal < 0 || cVal > tech.max_level) continue;
      if (denVal !== null && denVal !== tech.max_level) continue;

      const conf = (frac && denVal === tech.max_level && hit.score >= 0.9) ? 'high' : 'medium';
      addFinding(findings, makeFinding({
        section: 'research',
        key: `tech_${tech.id}`,
        label: `Research: ${tech.name}`,
        value: { id: tech.id, c: cVal },
        displayValue: `${cVal}/${tech.max_level}`,
        confidence: conf,
        evidence: w.text,
      }));
    }
  }

  // 4. CAREER SKILLS (S1/S2) EXTRACTOR
  if (allow('career') || /\b(engineer|war leader|class\s*lv|profession)\b/i.test(normalized)) {
    const classM = normalized.match(/\b(War Leader|Engineer)\b/i);
    if (classM) {
      const cls = classM[1].toLowerCase().includes('war') ? 'war-leader' : 'engineer';
      addFinding(findings, makeFinding({
        section: 'career', key: 'activeClass', label: 'Active Class', value: cls, displayValue: cls === 'war-leader' ? 'War Leader' : 'Engineer', confidence: 'high', evidence: classM[0],
      }));
    }
    const clvM = normalized.match(/\b(?:Class|Profession)\s*(?:Lv\.?|Level)\s*(\d{1,2})\b/i);
    if (clvM && Number(clvM[1]) >= 1 && Number(clvM[1]) <= 70) {
      const clv = Number(clvM[1]);
      addFinding(findings, makeFinding({
        section: 'career', key: 'classLevel', label: 'Class Level', value: clv, displayValue: `Lv.${clv}`, confidence: 'high', evidence: clvM[0],
      }));
    }
    const skillEntries = allSkills.map(s => ({ ...s, matchName: s.name }));
    for (const w of windows) {
      const frac = w.text.match(/\b(\d)\s*\/\s*(\d)\b/);
      const rankM = !frac && w.text.match(/\b(?:Rank|Lv\.?)\s*(\d)\b/i);
      if (!frac && !rankM) continue;
      const labelPart = w.line
        .replace(/\b\d\s*\/\s*\d\b.*$/, '')
        .replace(/\b(?:Rank|Lv\.?)\s*\d\b.*$/i, '')
        .trim();
      const hit = fuzzyMatchName(labelPart, skillEntries, { minScore: 0.78 });
      if (!hit) continue;
      const sk = hit.entry;
      const rVal = frac ? Number(frac[1]) : Number(rankM[1]);
      const den = frac ? Number(frac[2]) : null;
      if (rVal < 0 || rVal > sk.max_rank) continue;
      if (den !== null && den !== sk.max_rank) continue;
      addFinding(findings, makeFinding({
        section: 'career',
        key: `skill_${sk.id}`,
        label: `Career Skill: ${sk.name}`,
        value: { id: sk.id, rank: rVal },
        displayValue: `${rVal}/${sk.max_rank}`,
        confidence: frac ? 'high' : 'medium',
        evidence: w.text,
      }));
    }
  }

  // 5. HEROES & SQUAD EXTRACTOR
  const heroCandidates = [];
  const uniqueNames = new Map();
  for (const h of heroList) {
    const lowName = h.name.toLowerCase();
    if (!uniqueNames.has(lowName)) uniqueNames.set(lowName, []);
    uniqueNames.get(lowName).push(h);
  }
  const heroSearchList = [];
  for (const [nm, arr] of uniqueNames.entries()) {
    heroSearchList.push({ matchName: nm, heroes: arr });
  }
  for (const [typo, canonical] of HERO_TYPO_MAP.entries()) {
    if (uniqueNames.has(canonical)) heroSearchList.push({ matchName: typo, heroes: uniqueNames.get(canonical) });
  }

  const detectedSquadIds = [];
  for (const w of windows) {
    if (/\b(?:Squad|Formation|Team|Lineup)\s*:/i.test(w.line)) continue;
    const lowLine = w.line.toLowerCase();
    // Direct token or fuzzy line match
    let matchedHero = null;
    for (const item of heroSearchList) {
      if (new RegExp(`\\b${item.matchName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lowLine)) {
        matchedHero = item.heroes;
        break;
      }
    }
    if (!matchedHero && w.line.length <= 28) {
      const fz = fuzzyMatchName(w.line.replace(/\bLv\.?\s*\d+.*$/i, ''), heroSearchList, { minScore: 0.8 });
      if (fz) matchedHero = fz.entry.heroes;
    }
    if (!matchedHero) continue;

    // Pick Aria SSR vs UR if ambiguous
    let heroObj = matchedHero[0];
    if (matchedHero.length > 1) {
      const isUr = /\b(?:UR|31003|Terminator|Mythic|Promoted)\b/i.test(w.text);
      heroObj = matchedHero.find(h => (isUr ? h.quality === 5 : h.quality === 4)) || heroObj;
    }

    const lvM = w.text.match(/\bLv\.?\s*(\d{1,3})\b/i);
    const starM = w.text.match(/(\d)\s*★|\b(\d)\s*stars?\b/i);
    const ewM = w.text.match(/\b(?:Exclusive(?:\s*Weapon)?|EW|Weapon)\s*(?:Lv\.?)?\s*(\d{1,2})\b/i);
    const pwrM = w.text.match(/\b(?:Power|CP)\s*[:.]?\s*([\d,.]+\s*[KMB]?)\b/i);

    if (/\b(?:Squad|Lineup|Formation)\b/i.test(w.text) && !detectedSquadIds.includes(heroObj.id) && detectedSquadIds.length < 5) {
      detectedSquadIds.push(heroObj.id);
    }

    const level = lvM ? Math.max(1, Math.min(175, Number(lvM[1]))) : null;
    const stars = starM ? Math.min(5, Number(starM[1] || starM[2])) : null;
    const exclusiveLevel = (ewM && exclusiveHeroIds.has(heroObj.id)) ? Math.min(30, Number(ewM[1])) : null;
    const power = pwrM ? parseCompactNumber(pwrM[1]) : null;

    if (level !== null || stars !== null || exclusiveLevel !== null) {
      const curPrev = findings.get(`heroes:hero_${heroObj.id}`)?.value || {};
      const val = {
        id: heroObj.id,
        owned: true,
        level: level ?? curPrev.level ?? 1,
        stars: stars ?? curPrev.stars ?? 0,
        exclusiveLevel: exclusiveLevel ?? curPrev.exclusiveLevel ?? 0,
        power: power ?? curPrev.power ?? 0,
      };
      const parts = [`Lv.${val.level}`];
      if (val.stars) parts.push(`${val.stars}★`);
      if (val.exclusiveLevel) parts.push(`EW Lv.${val.exclusiveLevel}`);
      addFinding(findings, makeFinding({
        section: 'heroes',
        key: `hero_${heroObj.id}`,
        label: `Hero: ${heroObj.display_name || heroObj.name}`,
        value: val,
        displayValue: parts.join(' · '),
        confidence: level !== null ? 'high' : 'medium',
        evidence: w.text,
      }));
      heroCandidates.push(heroObj.id);
    }
  }

  // Check explicit "Squad: Dirk, Carter, Lucian, Yana, Monroe" line
  for (const ln of lines) {
    if (!/\b(?:Squad|Formation|Team|Lineup)\b/i.test(ln)) continue;
    const foundInLine = [];
    for (const h of heroList) {
      const pos = ln.toLowerCase().search(new RegExp(`\\b${h.name.toLowerCase()}\\b`));
      if (pos !== -1) foundInLine.push({ pos, h });
    }
    foundInLine.sort((a, b) => a.pos - b.pos);
    const dedupIds = [];
    for (const { h } of foundInLine) {
      if (!dedupIds.includes(h.id)) dedupIds.push(h.id);
    }
    if (dedupIds.length >= 2) {
      const sq = [0, 1, 2, 3, 4].map(i => dedupIds[i] || 0);
      addFinding(findings, makeFinding({
        section: 'heroes',
        key: 'squad',
        label: 'Main Squad Lineup',
        value: sq,
        displayValue: sq.map(id => heroList.find(x => x.id === id)?.name || '—').join(' · '),
        confidence: sq.filter(Boolean).length === 5 ? 'high' : 'medium',
        evidence: ln,
      }));
    }
  }

  // 6. SKY FIGHTER EXTRACTOR
  if (allow('fighter') || /\b(fighter|navigator|composite armor|infrared|battery pack|tactical missile|combat chip|wingman|evolution)\b/i.test(normalized)) {
    for (const w of windows) {
      const fM = w.text.match(/\b(?:Sky\s*)?Fighter\b(?!\s*Parts?\b)[^\d\n]{0,20}\bLv\.?\s*(\d{1,3})\b(?:\s*[·•\-]?\s*Stage\s*(\d)\s*(?:\/\s*5)?)?/i);
      if (fM) {
        const fLv = Number(fM[1]);
        const stage = fM[2] !== undefined ? Number(fM[2]) : null;
        const candidates = (catalogs.fighter?.levels || []).filter(r => r.level === fLv);
        if (candidates.length) {
          let chosen = candidates[0];
          if (stage !== null && candidates.length > 1) {
            chosen = candidates.find(r => r.phase === stage + 1) || candidates[Math.min(stage, candidates.length - 1)];
          }
          addFinding(findings, makeFinding({
            section: 'fighter',
            key: 'level',
            label: 'Sky Fighter Level',
            value: chosen.id,
            displayValue: `Lv.${chosen.level}${chosen.phase ? ` · Stage ${chosen.phase - 1}/5` : ''}`,
            confidence: 'high',
            evidence: w.text,
          }));
        }
      }

      const evoM = w.text.match(/\bEvolution\s*(?:Lv\.?|Level)?\s*(\d{1,3})\b/i);
      if (evoM && Number(evoM[1]) <= 900) {
        addFinding(findings, makeFinding({
          section: 'fighter', key: 'evolution', label: 'Fighter Evolution', value: Number(evoM[1]), displayValue: `Lv.${evoM[1]}`, confidence: 'high', evidence: w.text,
        }));
      }

      const chipHoldM = w.text.match(/\bCombat\s*Chips?\b[^\d\n]{0,16}([\d,.]+\s*[KMB]?)\b/i);
      if (chipHoldM) {
        const n = parseCompactNumber(chipHoldM[1]);
        if (n !== null) {
          addFinding(findings, makeFinding({
            section: 'fighter', key: 'holding_chips', label: 'Combat Chips Owned', value: n, displayValue: n.toLocaleString('en-US'), confidence: 'high', evidence: w.text,
          }));
        }
      }
      const partHoldM = w.text.match(/\bFighter\s*Parts?\b[^\d\n]{0,16}([\d,.]+\s*[KMB]?)\b/i);
      if (partHoldM) {
        const n = parseCompactNumber(partHoldM[1]);
        if (n !== null) {
          addFinding(findings, makeFinding({
            section: 'fighter', key: 'holding_parts', label: 'Fighter Parts Owned', value: n, displayValue: n.toLocaleString('en-US'), confidence: 'high', evidence: w.text,
          }));
        }
      }

      // 6 Components
      for (const sd of slotDefs) {
        const slotRx = new RegExp(`\\b${sd.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^\\d\\n]{0,18}\\bLv\\.?\\s*(\\d{1,2})(?:\\s*\\(?(\\d{1,2})%\\)?)?`, 'i');
        const cm = w.text.match(slotRx);
        if (cm) {
          const clv = Math.max(1, Math.min(12, Number(cm[1])));
          const pct = cm[2] ? Math.max(0, Math.min(99, Number(cm[2]))) : 0;
          const comp = Object.values(catalogs.fighter?.components || {}).find(
            c => c.slot === sd.slot && c.level === clv && c.expPercentage === pct
          ) || Object.values(catalogs.fighter?.components || {}).find(
            c => c.slot === sd.slot && c.level === clv && c.expPercentage === 0
          );
          if (comp) {
            addFinding(findings, makeFinding({
              section: 'fighter',
              key: `comp_${sd.slot}`,
              label: `Component: ${sd.name}`,
              value: { slot: sd.slot, id: comp.id },
              displayValue: `Lv.${clv}${pct ? ` (${pct}%)` : ''}`,
              confidence: 'high',
              evidence: w.text,
            }));
          }
        }
      }

      // 32 Wingman Chips
      for (const mod of allModules) {
        const shortName = mod.name.replace(/^(?:Warrior|Tactical|Assault)\s*-\s*/i, '');
        const namesToTry = mod.name === shortName ? [mod.name] : [mod.name, shortName];
        for (const nm of namesToTry) {
          const mRx = new RegExp(`\\b${nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^\\d\\n]{0,18}(?:(\\d{1,2})\\s*★|\\b(\\d{1,2})\\s*stars?\\b)`, 'i');
          const mm = w.text.match(mRx);
          if (mm) {
            const star = Math.min(10, Number(mm[1] || mm[2]));
            if (mod.stars?.[star]) {
              addFinding(findings, makeFinding({
                section: 'fighter',
                key: `module_${mod.slot}`,
                label: `Wingman Slot ${mod.slot + 1}: ${mod.name}`,
                value: { slot: mod.slot, id: mod.id, star },
                displayValue: `${mod.name} (${star <= 5 ? `${star}★` : `5★+${star - 5}`})`,
                confidence: nm === mod.name ? 'high' : 'medium',
                evidence: w.text,
              }));
            }
            break;
          }
        }
      }
    }
  }

  // 7. SURVIVORS EXTRACTOR
  if (allow('survivors') && catalogs.survivors?.survivors?.length) {
    const survEntries = catalogs.survivors.survivors.map(s => ({ ...s, matchName: s.name }));
    const heroNamesLower = new Set(heroList.map(h => h.name.toLowerCase()));
    for (const w of windows) {
      if (w.paired) continue;
      if ([...heroNamesLower].some(hn => new RegExp(`\\b${hn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(w.line))) continue;
      const sm = w.text.match(/(\d{1,2})\s*★|\b(\d{1,2})\s*stars?\b/i);
      if (!sm) continue;
      const star = Math.min(25, Number(sm[1] || sm[2]));
      const candidate = w.line.replace(/(\d{1,2})\s*★.*$/, '').trim();
      const hit = fuzzyMatchName(candidate, survEntries, { minScore: 0.9 });
      if (hit) {
        addFinding(findings, makeFinding({
          section: 'survivors',
          key: `surv_${hit.entry.id}`,
          label: `Survivor: ${hit.entry.name} (${hit.entry.post})`,
          value: { id: hit.entry.id, star },
          displayValue: `${star}★`,
          confidence: 'medium',
          evidence: w.text,
        }));
      }
    }
  }

  // 8. HERO GEAR ARMORY EXTRACTOR
  if (allow('gear') || /\b(UR|SSR|SR|R)\s*-\s*(Rifle|Helmet|Scope|Bulletproof Vest)\b/i.test(normalized)) {
    const qMap = { r: 2, sr: 3, ssr: 4, ur: 5 };
    const equipList = catalogs.equipment?.equipment || [];
    for (const ln of lines) {
      const gm = ln.match(/\b(UR|SSR|SR|R)\s*[-–]?\s*(Rifle|Helmet|Scope|Bulletproof Vest)\b[^\d\n]{0,16}\bLv\.?\s*(\d{1,2})\b/i);
      if (!gm) continue;
      const q = qMap[gm[1].toLowerCase()];
      const slotNm = gm[2].toLowerCase();
      const eq = equipList.find(e => e.quality === q && e.name.toLowerCase().includes(slotNm));
      if (!eq) continue;
      const lv = Math.min(eq.strengthen_levels.length - 1, Number(gm[3]));
      const qtyM = ln.match(/\b(?:x|×)\s*(\d{1,2})\b/i);
      const qty = qtyM ? Math.min(999, Math.max(1, Number(qtyM[1]))) : 1;
      addFinding(findings, makeFinding({
        section: 'gear',
        key: `lot_${eq.id}_${lv}`,
        label: `Gear: ${eq.name}`,
        value: { gear: eq.id, lv, pi: 0, qty },
        displayValue: `${qty} × Lv.${lv}`,
        confidence: 'medium',
        evidence: ln,
      }));
    }
  }

  const findingList = [...findings.values()];
  if (!findingList.length) {
    warnings.push('No structured Z Route game metrics matched this text. Try pasting zoomed menus (Commander Profile, Base Buildings, Hero Detail, Research Tree, Career Skills, or Sky Fighter) or switch to manual tabs.');
  }

  return {
    screens,
    findings: findingList,
    partialBundle: mergeFindingsToBundle(findingList, catalogs),
    warnings,
  };
}

export function mergeFindingsToBundle(findings = [], catalogs = {}, baseBundle = null) {
  const touched = new Set();
  const patch = baseBundle
    ? JSON.parse(JSON.stringify(baseBundle))
    : createEmptyBundle(catalogs);
  patch.source = 'scanner';
  if (!patch.heroes || typeof patch.heroes !== 'object') patch.heroes = { squad: [0, 0, 0, 0, 0], roster: {} };
  if (!patch.heroes.roster) patch.heroes.roster = {};
  if (!patch.research || typeof patch.research !== 'object') patch.research = { tree: 1, speed: 50, scope: 'tree', plan: {} };
  if (!patch.research.plan) patch.research.plan = {};
  if (!patch.career || typeof patch.career !== 'object') patch.career = { activeClass: 'engineer', classLevel: 1, season: 'S1', skills: {} };
  if (!patch.career.skills) patch.career.skills = {};

  for (const f of findings) {
    if (f?.selected === false) continue;
    touched.add(f.section);
    if (f.section === 'profile') {
      patch.profile[f.key] = f.value;
      if (f.key === 'hq') patch.base.currentBase = f.value;
      if (f.key === 'vip') patch.base.vipLevel = f.value;
      if (f.key === 'buildSpeed') patch.base.otherBuildingSpeedPercent = f.value;
      if (f.key === 'researchSpeed') patch.research.speed = f.value;
    } else if (f.section === 'base') {
      if (f.key === 'currentBase') patch.base.currentBase = f.value;
      else if (f.key.startsWith('b_')) patch.base.buildingLevels[Number(f.key.slice(2))] = f.value;
    } else if (f.section === 'heroes') {
      if (f.key === 'squad' && Array.isArray(f.value)) {
        patch.heroes.squad = f.value;
      } else if (f.key.startsWith('hero_') && f.value?.id) {
        const prev = patch.heroes.roster[String(f.value.id)];
        patch.heroes.roster[String(f.value.id)] = {
          owned: true,
          level: f.value.level ?? prev?.level ?? 1,
          stars: f.value.stars ?? prev?.stars ?? 0,
          starStep: prev?.starStep ?? 0,
          skills: prev?.skills ?? [1, 1, 1],
          exclusiveLevel: f.value.exclusiveLevel ?? prev?.exclusiveLevel ?? 0,
          power: f.value.power || prev?.power || 0,
        };
      }
    } else if (f.section === 'research') {
      if (f.key === 'tree') patch.research.tree = f.value;
      else if (f.key.startsWith('tech_') && f.value?.id) {
        const prev = patch.research.plan[String(f.value.id)];
        patch.research.plan[String(f.value.id)] = {
          c: f.value.c,
          t: Math.max(f.value.c, prev?.t || 0),
        };
      }
    } else if (f.section === 'career') {
      if (f.key === 'activeClass') patch.career.activeClass = f.value;
      else if (f.key === 'classLevel') {
        patch.career.classLevel = f.value;
        if (f.value > 40) patch.career.season = 'S2';
      } else if (f.key.startsWith('skill_') && f.value?.id) {
        patch.career.skills[String(f.value.id)] = f.value.rank;
      }
    } else if (f.section === 'fighter') {
      const cur = patch.fighter.state.current;
      const tgt = patch.fighter.state.target;
      if (f.key === 'level') {
        cur.level = f.value;
        tgt.level = Math.max(tgt.level || 1, f.value);
      } else if (f.key === 'evolution') {
        cur.evolution = f.value;
        tgt.evolution = Math.max(tgt.evolution || 0, f.value);
      } else if (f.key === 'holding_chips') {
        patch.fighter.state.holdings.chips = f.value;
      } else if (f.key === 'holding_parts') {
        patch.fighter.state.holdings.parts = f.value;
      } else if (f.key.startsWith('comp_') && f.value) {
        cur.components[f.value.slot] = f.value.id;
        if (!tgt.components[f.value.slot] || tgt.components[f.value.slot] < f.value.id) {
          tgt.components[f.value.slot] = f.value.id;
        }
      } else if (f.key.startsWith('module_') && f.value) {
        cur.modules[f.value.slot] = { id: f.value.id, star: f.value.star };
        if (!tgt.modules[f.value.slot]?.id || tgt.modules[f.value.slot].id === f.value.id && tgt.modules[f.value.slot].star < f.value.star) {
          tgt.modules[f.value.slot] = { id: f.value.id, star: f.value.star };
        }
      }
    } else if (f.section === 'gear' && f.value?.gear) {
      const lots = patch.gear.armory.inv || [];
      if (!lots.some(l => l.gear === f.value.gear && l.lv === f.value.lv && l.pi === f.value.pi)) {
        lots.push(f.value);
      }
      patch.gear.armory.inv = lots;
    } else if (f.section === 'survivors' && f.value?.id) {
      patch.survivors = (patch.survivors || []).filter(s => s.id !== f.value.id).concat(f.value);
    }
  }

  return { touched: [...touched], patch };
}
