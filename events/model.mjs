export function multiDrawChance(pctPerDraw, draws) {
  const p = Math.max(0, Math.min(100, Number(pctPerDraw) || 0)) / 100;
  const n = Math.max(0, Math.floor(Number(draws) || 0));
  if (n === 0 || p === 0) return 0;
  return Math.max(0, Math.min(100, (1 - Math.pow(1 - p, n)) * 100));
}

export function expectedDraws(pctPerDraw) {
  const p = Number(pctPerDraw) || 0;
  return p > 0 ? 100 / p : Infinity;
}

export function filterShopEntries(shops, { shopType = 'all', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const out = [];
  for (const shop of (shops || [])) {
    if (shopType !== 'all' && String(shop.shop_type) !== String(shopType)) continue;
    for (const entry of (shop.entries || [])) {
      if (q) {
        const hay = `${shop.name} ${shop.currency} ${entry.item?.name || ''} ${entry.price?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      out.push({ shop, entry });
    }
  }
  return out;
}

export function filterEscortTrucks(trucks, hqLevel, quality = 0) {
  const hq = Math.max(1, Math.min(35, Math.floor(Number(hqLevel) || 1)));
  const q = Number(quality) || 0;
  return (trucks || []).filter(t => {
    const minHq = Number(t.min_hq) || 0;
    const maxHq = Number(t.max_hq);
    const hqOk = hq >= minHq && (maxHq < 0 || hq <= maxHq);
    if (!hqOk) return false;
    if (q > 0 && Number(t.rarity) !== q) return false;
    return true;
  });
}

export function drawsForConfidence(pctPerDraw, targetProb = 0.9) {
  const p = Math.max(0, Math.min(100, Number(pctPerDraw) || 0)) / 100;
  const target = Math.max(0, Math.min(0.999999, Number(targetProb) || 0.9));
  if (p <= 0) return Infinity;
  if (p >= 1) return 1;
  return Math.ceil(Math.log(1 - target) / Math.log(1 - p));
}

export function estimateBlackMarketKeys(blackMarket, keys) {
  const k = Math.max(0, Math.floor(Number(keys) || 0));
  const sweepUnlock = Number(blackMarket?.sweep_unlock_cost) || 100;
  const skipUnlock = Number(blackMarket?.skip_unlock_cost) || 50;
  const expectedBySymbol = (blackMarket?.symbols || []).map(s => ({
    id: s.id,
    pct: s.pct,
    expectedHits: Math.round(((k * (Number(s.pct) || 0)) / 100) * 100) / 100,
  }));
  const expectedCombos = (blackMarket?.combos || []).map(c => ({
    id: c.id,
    combo_size: c.combo_size,
    symbol_id: c.symbol_id,
    expectedHits: Math.round(((k * (Number(c.display_probability) || 0)) / 100) * 100) / 100,
  }));
  return {
    keys: k,
    spins: k,
    sweepUnlocked: k >= sweepUnlock,
    skipUnlocked: k >= skipUnlock,
    expectedBySymbol,
    expectedCombos,
  };
}

export function calcDailyEscortYield(truck, carts = 4) {
  const mult = Math.max(0, Math.floor(Number(carts) || 0));
  return (truck?.rewards || []).map(r => ({
    ...r,
    count: (Number(r.count) || 0) * mult,
  }));
}
