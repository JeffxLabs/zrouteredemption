export function filterMonsters(monsters, { category = 'all', minLevel = 0, maxLevel = 999, query = '' } = {}) {
  const minLv = Number(minLevel) || 0;
  const maxLv = Number.isFinite(Number(maxLevel)) && Number(maxLevel) > 0 ? Number(maxLevel) : 999;
  const q = String(query || '').trim().toLowerCase();
  return (monsters || []).filter(m => {
    if (category !== 'all' && m.category !== category) return false;
    if (m.level < minLv || m.level > maxLv) return false;
    if (q) {
      const rw = (m.rewards || []).map(r => r.name).join(' ');
      const fr = (m.first_rewards || []).map(r => r.name).join(' ');
      const hay = `${m.name} ${m.category} ${rw} ${fr}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterRallies(rallies, { category = 'all', maxHq = 999, minLevel = 0, maxLevel = 999, query = '' } = {}) {
  const hqCap = Number.isFinite(Number(maxHq)) && Number(maxHq) > 0 ? Number(maxHq) : 999;
  const minLv = Number(minLevel) || 0;
  const maxLv = Number.isFinite(Number(maxLevel)) && Number(maxLevel) > 0 ? Number(maxLevel) : 999;
  const q = String(query || '').trim().toLowerCase();
  return (rallies || []).filter(r => {
    if (category !== 'all' && r.category !== category) return false;
    if ((r.need_hq || 0) > hqCap) return false;
    if (r.level < minLv || r.level > maxLv) return false;
    if (q) {
      const rw = (r.rewards || []).map(x => x.name).join(' ');
      const jw = (r.join_rewards || []).map(x => x.name).join(' ');
      const hay = `${r.name} ${r.category} ${rw} ${jw}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterSiegeByStage(zombieSiege, stage) {
  const st = Number(stage);
  const waves = (zombieSiege?.waves || []).filter(w => !st || w.stage === st);
  const rewards = (zombieSiege?.rewards || []).filter(r => !st || r.stage === st);
  return { waves, rewards };
}
