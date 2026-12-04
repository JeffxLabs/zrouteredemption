export const QUALITY_LABELS = {
  1: 'Tier 1 (White)',
  2: 'Tier 2 (Green)',
  3: 'Tier 3 (Blue)',
  4: 'Tier 4 (Purple)',
  5: 'Tier 5 (Orange)',
};

export function starLabel(star) {
  const s = Number(star);
  const whole = Math.floor(s / 5);
  const rem = s % 5;
  return rem === 0 ? `${whole}★` : `${whole}★ +${rem}/5`;
}

export function formatBenefitValue(def, value) {
  const n = Number(value) || 0;
  if (!def) return String(n);
  if (def.param_type === 1) {
    const pct = Math.round(n * 10000) / 100;
    return `${pct >= 0 ? '+' : ''}${pct}%`;
  }
  if (def.param_type === 3) {
    const sec = Math.round(n);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const parts = [];
    if (h) parts.push(`${h}h`);
    if (m) parts.push(`${m}m`);
    if (s || !parts.length) parts.push(`${s}s`);
    return `${parts.join(' ')} (${(sec / 60).toFixed(sec % 60 === 0 ? 0 : 2)}m)`;
  }
  return `${n >= 0 ? '+' : ''}${n.toLocaleString('en-US')}`;
}

export function getCurveRow(data, survivor, star) {
  const curve = data.curves[survivor.curve_id];
  if (!curve) throw new Error(`Missing curve for survivor ${survivor.id}`);
  const s = Number(star);
  if (!Number.isInteger(s) || s < 0 || s >= curve.length) {
    throw new Error(`Invalid star ${star} for survivor ${survivor.id}`);
  }
  const [rowStar, wholeStar, ability, costs, benefits] = curve[s];
  return {
    star: rowStar,
    wholeStar,
    ability,
    costs,
    benefits: Object.fromEntries(benefits.filter(([t, v]) => t > 0 && v !== 0)),
  };
}

export function upgradeCost(data, survivor, fromStar, toStar) {
  const a = Number(fromStar);
  const b = Number(toStar);
  const curve = data.curves[survivor.curve_id];
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < a || b >= curve.length) {
    throw new Error(`Invalid star range ${fromStar} -> ${toStar}`);
  }
  const totalCosts = {};
  for (let s = a + 1; s <= b; s++) {
    const rowCosts = curve[s][3];
    for (const [itemId, count] of Object.entries(rowCosts)) {
      totalCosts[itemId] = (totalCosts[itemId] || 0) + count;
    }
  }
  const fromRow = getCurveRow(data, survivor, a);
  const toRow = getCurveRow(data, survivor, b);
  const allTypes = new Set([...Object.keys(fromRow.benefits), ...Object.keys(toRow.benefits)]);
  const deltas = {};
  for (const t of allTypes) {
    const diff = Math.round(((toRow.benefits[t] || 0) - (fromRow.benefits[t] || 0)) * 1e6) / 1e6;
    if (diff !== 0) deltas[t] = diff;
  }
  return { fromStar: a, toStar: b, totalCosts, fromRow, toRow, deltas, abilityGain: toRow.ability - fromRow.ability };
}

export function rosterTotals(data, entries) {
  const byId = new Map(data.survivors.map(s => [s.id, s]));
  const totals = {};
  let totalPower = 0;
  for (const entry of entries) {
    const s = byId.get(Number(entry.id));
    if (!s) continue;
    const row = getCurveRow(data, s, entry.star ?? 0);
    totalPower += row.ability;
    for (const [bt, bv] of Object.entries(row.benefits)) {
      totals[bt] = Math.round(((totals[bt] || 0) + bv) * 1e6) / 1e6;
    }
  }
  const round2 = x => Math.round(x * 100) / 100;
  return {
    count: entries.length,
    totalPower,
    totals,
    foodPct: round2((totals[20001] || 0) * 100),
    metalPct: round2((totals[20002] || 0) * 100),
    oilPct: round2((totals[20003] || 0) * 100),
    freeSeconds: Math.round(totals[20006] || 0),
    freeMinutes: round2((totals[20006] || 0) / 60),
  };
}

export function producerRoiHref(totals) {
  const p = new URLSearchParams();
  p.set('sFood', String(totals.foodPct));
  p.set('sMetal', String(totals.metalPct));
  p.set('sOil', String(totals.oilPct));
  p.set('sFree', String(totals.freeMinutes));
  return `../base/?${p.toString()}#producer-roi`;
}
