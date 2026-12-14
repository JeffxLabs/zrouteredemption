export function calcVsSourceMultiplier(src, buffs) {
  let pct = 0;
  for (const bid of src.benefit_ids || []) {
    if (bid === 6004) pct += Number(buffs.globalPct) || 0;
    else pct += Number(buffs.byBenefitId?.[bid]) || 0;
  }
  return 1 + pct / 100;
}

export function calcVsDay(dayData, counts = {}, buffs = {}, includeSeason = true) {
  let totalPoints = 0;
  const rows = [];
  for (const src of dayData.sources) {
    if (src.season_only && !includeSeason) continue;
    const qty = Math.max(0, Number(counts[src.id]) || 0);
    const mult = calcVsSourceMultiplier(src, buffs);
    const perUnit = src.points * mult;
    const earned = Math.round(qty * perUnit);
    totalPoints += earned;
    rows.push({
      ...src,
      qty,
      multiplier: mult,
      perUnit: Math.round(perUnit * 100) / 100,
      earned,
    });
  }
  const activeChests = (includeSeason && dayData.season_chests?.length) ? dayData.season_chests : dayData.chests;
  const chests = activeChests.map(c => ({
    ...c,
    unlocked: totalPoints >= c.goal,
  }));
  const unlockedCount = chests.filter(c => c.unlocked).length;
  const nextChest = chests.find(c => !c.unlocked) || null;
  return {
    day: dayData.day,
    title: dayData.title,
    stagePoints: dayData.stage_points,
    totalPoints,
    rows,
    chests,
    unlockedCount,
    nextChest,
  };
}

export function selectVsWeeklyRewards(weeklyRewards = [], includeSeason = true) {
  const stageId = includeSeason ? 580010001 : 570010001;
  const filtered = weeklyRewards.filter(w => w.stage_id === stageId);
  return filtered.length ? filtered : weeklyRewards;
}

export function getGiftDropPool(dropRates = {}, chestId, giftLevel = 1) {
  const buckets = dropRates[String(chestId)] || [];
  const lv = Math.max(1, Math.round(Number(giftLevel) || 1));
  const hit = buckets.find(b => lv >= b.min_lv && lv <= b.max_lv) || buckets[buckets.length - 1] || null;
  return hit ? (hit.entries || []) : [];
}

export function calcAmbushChests(levelRow, rawDamage = 0) {
  if (!levelRow) return { chestsEarned: 0, maxChests: 10, nextChestDamage: 0, neededForNext: 0, scoreEstimate: 0, nextChest: 1, breakpoints: [] };
  const dmg = Math.max(0, Number(rawDamage) || 0);
  const bps = levelRow.breakpoints || [];
  let earned = 0;
  for (const bp of bps) {
    if (dmg >= bp.damage) earned = bp.chests;
  }
  const nextBp = bps.find(bp => dmg < bp.damage) || null;
  const mult = Number(levelRow.score_multiplier) || 1;
  return {
    chestsEarned: earned,
    maxChests: bps.length ? bps[bps.length - 1].chests : 10,
    nextChestDamage: nextBp ? nextBp.damage : 0,
    neededForNext: nextBp ? Math.max(0, nextBp.damage - dmg) : 0,
    nextChest: nextBp ? nextBp.chests : (bps.length ? bps[bps.length - 1].chests : 10),
    scoreEstimate: dmg > 0 ? Math.max(1, Math.floor(dmg * mult)) : 0,
    breakpoints: bps,
  };
}
