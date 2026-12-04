export function batchSoldierCost(tier, count, speedPct = 0, mode = 'train') {
  const n = Math.max(0, Number(count) || 0);
  const spd = Math.max(0, Number(speedPct) || 0);
  const isHeal = mode === 'heal';
  const c = isHeal ? tier.cure : tier.recruit;
  const baseSec = n * (isHeal ? tier.heal_time_sec : tier.train_time_sec);
  const boostedSec = baseSec / (1 + spd / 100);
  return {
    mode: isHeal ? 'heal' : 'train',
    tier: tier.level,
    count: n,
    food: n * (c.food || 0),
    metal: n * (c.metal || 0),
    oil: n * (c.oil || 0),
    baseSec,
    boostedSec,
    power: n * tier.power,
    load: n * tier.load,
    vsTrainPoints: isHeal ? 0 : n * (tier.vs_train_points || 0),
  };
}

export function vipDelta(vip, fromLv, toLv) {
  const a = Math.max(1, Math.min(18, Number(fromLv) || 1));
  const b = Math.max(a, Math.min(18, Number(toLv) || a));
  const fromRow = vip.levels[a - 1];
  const toRow = vip.levels[b - 1];
  const expNeeded = Math.max(0, toRow.exp - fromRow.exp);
  const maxDaily = vip.login_streak[vip.login_streak.length - 1]?.points || 200;
  const daysAtMax = Math.ceil(expNeeded / maxDaily);
  const changes = vip.privileges.map(p => ({
    id: p.id,
    name: p.name,
    special: p.special,
    fromVal: p.values[a - 1],
    toVal: p.values[b - 1],
  })).filter(x => x.fromVal !== x.toVal || x.toVal > 0);
  return { fromLv: a, toLv: b, expNeeded, daysAtMax, fromRow, toRow, changes };
}

export function decoLevelLabel(row) {
  return row.star > 0 ? `Lv.${row.level} · ${row.star}★` : `Lv.${row.level}`;
}

export function decoUpgradeCost(deco, fromIdx, toIdx) {
  const a = Math.max(0, Math.min(deco.levels.length - 1, Number(fromIdx) || 0));
  const b = Math.max(a, Math.min(deco.levels.length - 1, Number(toIdx) || a));
  let totalCost = 0;
  for (let i = a; i < b; i++) {
    totalCost += deco.levels[i].cost || 0;
  }
  const fromRow = deco.levels[a];
  const toRow = deco.levels[b];
  const sumMap = row => {
    const out = {};
    for (const entry of [...(row.benefits || []), ...(row.extra_benefits || [])]) {
      out[entry.type] = Math.round(((out[entry.type] || 0) + entry.value) * 1e6) / 1e6;
    }
    return out;
  };
  const fromB = sumMap(fromRow);
  const toB = sumMap(toRow);
  const types = new Set([...Object.keys(fromB), ...Object.keys(toB)]);
  const gains = {};
  for (const t of types) {
    gains[t] = Math.round(((toB[t] || 0) - (fromB[t] || 0)) * 1e6) / 1e6;
  }
  return { fromIdx: a, toIdx: b, fromRow, toRow, totalCost, fromB, toB, gains };
}
