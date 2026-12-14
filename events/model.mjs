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
