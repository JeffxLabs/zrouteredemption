export function sumOwnedCosmeticBenefits(cosmetics, ownedIds) {
  const owned = new Set((ownedIds || []).map(Number));
  const map = new Map();
  for (const item of (cosmetics || [])) {
    if (!owned.has(Number(item.id))) continue;
    for (const b of (item.owned_benefits || [])) {
      const key = Number(b.type);
      const prev = map.get(key);
      if (prev) {
        prev.value += Number(b.value) || 0;
      } else {
        map.set(key, {
          type: key,
          name: b.name || String(b.type),
          param_type: Number(b.param_type) || 1,
          value: Number(b.value) || 0,
        });
      }
    }
  }
  return [...map.values()].sort((a, b) => a.type - b.type);
}

export function calcSpeedupDiamonds(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  if (s <= 0) return 0;
  return Math.ceil(s / (20 * Math.pow(s / 3600, 0.1)));
}

export function calcResourceDiamonds(kind, amount) {
  const n = Math.max(0, Number(amount) || 0);
  if (n <= 0) return 0;
  const divisors = { food: 1000, wood: 1000, metal: 400, oil: 50 };
  const div = divisors[String(kind || '').toLowerCase()];
  return div ? Math.ceil(n / div) : 0;
}

export function calcFortressBuffTotal(basePct, count) {
  const base = Number(basePct) || 0;
  const n = Math.max(0, Math.floor(Number(count) || 0));
  if (n <= 0 || base <= 0) return 0;
  return base * (1 - Math.pow(0.5, n)) / 0.5;
}

export function calcKingCrossServerBuff(basePct, count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  if (n <= 0) return 0;
  return calcFortressBuffTotal(basePct, n) - (Number(basePct) || 0);
}

export function calcVipLoginPoints(days, streakBonus) {
  const d = Math.max(0, Number(days) || 0);
  const k = Math.max(0, Number(streakBonus) || 0);
  return Math.min(d * (8 + 2 * k), 600);
}

export function calcAllianceCapacity(techLevel) {
  const lv = Math.max(0, Number(techLevel) || 0);
  return Math.floor(50 + lv * 5);
}

export function calcScoutCost(targetLevel) {
  const lv = Math.max(0, Number(targetLevel) || 0);
  return 1000 + 100 * lv;
}

export function calcInstanceDamageMod(diff) {
  const d = Number(diff) || 0;
  return {
    bonus: Math.min(Math.max(0, d * 0.02), 0.5),
    reduction: Math.min(Math.max(0, d * 0.01), 0.5),
  };
}

export function calcHeroPowerFormula({ heroLv = 120, starCount = 5, skillTotalLv = 20, tierWeight = 1, baseStatSum = 0 } = {}) {
  const lv = Math.max(1, Number(heroLv) || 1);
  const stars = Math.max(0, Number(starCount) || 0);
  const skills = Math.max(0, Number(skillTotalLv) || 0);
  const mult = Math.max(1, Number(tierWeight) || 1);
  const base = Math.max(0, Number(baseStatSum) || 0);
  const core = Math.floor(base + (lv * 3500 + skills * 35000 + stars * 26000) * mult);
  return Math.floor(core * Math.pow(1.25, Math.max(0, stars - 5)));
}

export function calcArenaElo(selfPts = 1000, oppPts = 1100) {
  const me = Number(selfPts) || 0;
  const opp = Number(oppPts) || 0;
  return {
    winGain: Math.ceil(20 + (opp - me) / 13.0),
    lossDrop: Math.ceil(20 - (opp - me) / 19.5),
  };
}

export function calcDamageSoftCap(rawDamage = 50000) {
  const dmg = Math.max(0, Number(rawDamage) || 0);
  return Math.round(Math.min(dmg, 20000 + Math.pow(Math.max(0, dmg - 20000), 0.8)));
}
