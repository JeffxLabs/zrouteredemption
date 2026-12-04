export function calcVsSourceMultiplier(src, buffs) {
  let pct = 0;
  for (const bid of src.benefit_ids || []) {
    if (bid === 6004) pct += Number(buffs.globalPct) || 0;
    else pct += Number(buffs.byBenefitId?.[bid]) || 0;
  }
  return 1 + pct / 100;
}

export function calcVsDay(dayData, counts = {}, buffs = {}, includeSeason = false) {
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
  const chests = dayData.chests.map(c => ({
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
