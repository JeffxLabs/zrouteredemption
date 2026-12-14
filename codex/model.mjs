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
