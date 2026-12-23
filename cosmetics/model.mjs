/** Pure rules for the cosmetics gallery; tools/check_cosmetics.mjs tests them. */
export const STORAGE_KEY = 'zr_owned_cosmetics_v1';

const KIND = {
  default: 'start', shop: 'shop', box: 'shop', go: 'event', day: 'event', points: 'event', rank: 'rank', league: 'rank', duel: 'rank',
  season: 'season', pass: 'pass', fighter: 'level', stage: 'level', level: 'level', vip: 'pack', topup: 'pack', none: 'none',
};

export const sourceKinds = item => new Set(item.src.map(s => KIND[s.k] || 'other'));

/** Adds up what owning the marked designs gives; bonuses for using a design are left out. */
export function bonusTotals(items, owned) {
  const totals = new Map();
  for (const item of items) {
    if (!owned.has(item.id)) continue;
    for (const [key, value, percent] of item.own) {
      const id = `${key}|${percent}`;
      const total = totals.get(id) || { key, percent, value: 0 };
      total.value += value;
      totals.set(id, total);
    }
  }
  return [...totals.values()];
}

export const formatBonus = (value, percent) =>
  `+${percent ? `${Math.round(value * 1e4) / 100}%` : Math.round(value).toLocaleString('en-US')}`;

export const matches = (text, query) => !query || query.split(/\s+/).every(word => text.toLowerCase().includes(word));
