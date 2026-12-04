export function digSpeedMultiplier(pax) {
  const n = Math.max(0, Math.min(100, Math.round(Number(pax) || 0)));
  return n * n;
}

export function pullSuccessChance(pctPerPull, tickets) {
  const p = Math.max(0, Math.min(100, Number(pctPerPull) || 0)) / 100;
  const n = Math.max(0, Math.floor(Number(tickets) || 0));
  if (n === 0 || p === 0) return 0;
  return (1 - Math.pow(1 - p, n)) * 100;
}
