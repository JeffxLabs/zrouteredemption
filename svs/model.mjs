export function calcMadVeinScore({
  darkZoneMin = 0,
  fragments = 0,
  fragmentGatherMin = 0,
  rawOres = 0,
  rawGatherMin = 0,
  rawBaseMin = 0,
  crystals = 0,
  crystalGatherMin = 0,
  crystalBaseMin = 0,
} = {}) {
  const dzSec = Math.max(0, Number(darkZoneMin) || 0) * 60;
  const fragCnt = Math.max(0, Math.floor(Number(fragments) || 0));
  const fragSec = Math.max(0, Number(fragmentGatherMin) || 0) * 60;
  const rawCnt = Math.max(0, Math.floor(Number(rawOres) || 0));
  const rawGatherSec = Math.max(0, Number(rawGatherMin) || 0) * 60;
  const rawBaseSec = Math.max(0, Number(rawBaseMin) || 0) * 60;
  const cryCnt = Math.max(0, Math.floor(Number(crystals) || 0));
  const cryGatherSec = Math.max(0, Number(crystalGatherMin) || 0) * 60;
  const cryBaseSec = Math.max(0, Number(crystalBaseMin) || 0) * 60;

  const darkZonePts = Math.round(dzSec * 40);
  const fragmentPts = Math.round(fragSec * 40) + fragCnt * 300;
  const rawGatherPts = Math.round(rawGatherSec * 80) + rawCnt * 1500;
  const rawBasePts = Math.min(Math.round(rawBaseSec * 30), rawCnt * 108000);
  const crystalGatherPts = Math.round(cryGatherSec * 160) + cryCnt * 6000;
  const crystalBasePts = Math.min(Math.round(cryBaseSec * 120), cryCnt * 432000);
  const total = darkZonePts + fragmentPts + rawGatherPts + rawBasePts + crystalGatherPts + crystalBasePts;

  return {
    darkZonePts,
    fragmentPts,
    rawGatherPts,
    rawBasePts,
    crystalGatherPts,
    crystalBasePts,
    total,
  };
}

export function madVeinChestStatus(chests, totalCoins) {
  const sorted = [...(chests || [])].sort((a, b) => a.score - b.score);
  const coins = Math.max(0, Number(totalCoins) || 0);
  const unlockedCount = sorted.filter(c => coins >= c.score).length;
  const nextChest = sorted.find(c => c.score > coins) || null;
  const maxScore = sorted.length ? sorted[sorted.length - 1].score : 0;
  return {
    unlockedCount,
    totalChests: sorted.length,
    nextChest,
    neededForNext: nextChest ? Math.max(0, nextChest.score - coins) : 0,
    maxScore,
    pctToMax: maxScore > 0 ? Math.min(100, (coins / maxScore) * 100) : 0,
  };
}

export function calcPandoraProjection(forts, selectedFortIds, holdMinutes = 10) {
  const chosen = new Set((selectedFortIds || []).map(Number));
  const mins = Math.max(0, Number(holdMinutes) || 0);
  const sec = mins * 60;
  let playerPerSec = 0;
  let unionPlunderablePerSec = 0;
  let unionSafePerSec = 0;

  for (const f of (forts || [])) {
    if (!chosen.has(Number(f.id))) continue;
    playerPerSec += Number(f.player_per_sec) || 0;
    unionPlunderablePerSec += Number(f.union_plunderable_per_sec) || 0;
    unionSafePerSec += Number(f.union_safe_per_sec) || 0;
  }

  return {
    fortCount: chosen.size,
    holdMinutes: mins,
    playerPerSec,
    unionTotalPerSec: unionPlunderablePerSec + unionSafePerSec,
    playerPoints: Math.round(playerPerSec * sec),
    unionPlunderablePoints: Math.round(unionPlunderablePerSec * sec),
    unionSafePoints: Math.round(unionSafePerSec * sec),
    unionTotalPoints: Math.round((unionPlunderablePerSec + unionSafePerSec) * sec),
  };
}

export function calcChampionOdds(oddsRows, phase, powerDiffPct, wager = 0) {
  const ph = Number(phase) || 4;
  const diff = Math.max(0, Math.abs(Number(powerDiffPct) || 0) / 100);
  const stake = Math.max(0, Math.floor(Number(wager) || 0));
  const pool = (oddsRows || []).filter(r => r.phase === ph);
  const candidates = pool.length ? pool : (oddsRows || []);
  let matched = candidates.find(r => diff >= r.power_diff_min && diff <= r.power_diff_max);
  if (!matched && candidates.length) {
    matched = [...candidates].sort((a, b) => b.power_diff_max - a.power_diff_max)[0];
  }
  const multiplier = matched ? Number(matched.odds) || 0 : 0;
  const grossReturn = Math.round(stake * multiplier);
  return {
    multiplier,
    grossReturn,
    netProfit: Math.max(0, grossReturn - stake),
    refundOnLoss: stake,
    bracket: matched || null,
  };
}

export function filterSecretTasks(tasks, { minLevel = 1, maxLevel = 10, quality = 0, maxHeroLevel = 999 } = {}) {
  const minLv = Number(minLevel) || 1;
  const maxLv = Number(maxLevel) || 10;
  const q = Number(quality) || 0;
  const heroCap = Number.isFinite(Number(maxHeroLevel)) && Number(maxHeroLevel) > 0 ? Number(maxHeroLevel) : 999;
  return (tasks || []).filter(t => {
    if (t.secret_level < minLv || t.secret_level > maxLv) return false;
    if (q > 0 && t.quality !== q) return false;
    if ((t.hero_level || 0) > heroCap) return false;
    return true;
  });
}

export function calcRustCityProjection(forts, selectedFortIds, holdMinutes = 10, airdrops = 0) {
  const chosen = new Set((selectedFortIds || []).map(Number));
  const mins = Math.max(0, Number(holdMinutes) || 0);
  const sec = mins * 60;
  let unionSafePerSec = 0;
  let unionPlunderPerSec = 0;
  let defendBonus = 0;
  for (const f of (forts || [])) {
    if (!chosen.has(Number(f.id))) continue;
    unionSafePerSec += Number(f.union_safe) || 0;
    unionPlunderPerSec += Number(f.union_plunderable) || 0;
    defendBonus += Number(f.personal_defend) || 0;
  }
  const drops = Math.max(0, Math.floor(Number(airdrops) || 0));
  const battleFort = (forts || [])[0] || {};
  const airdropPersonal = drops * (Number(battleFort.personal_airdrop) || 400);
  const airdropUnion = drops * (Number(battleFort.union_airdrop) || 0);
  return {
    fortCount: chosen.size,
    unionSafePoints: Math.round(unionSafePerSec * sec) + airdropUnion,
    unionPlunderablePoints: Math.round(unionPlunderPerSec * sec),
    unionTotalPoints: Math.round((unionSafePerSec + unionPlunderPerSec) * sec) + airdropUnion,
    personalEstimate: defendBonus + airdropPersonal,
  };
}
