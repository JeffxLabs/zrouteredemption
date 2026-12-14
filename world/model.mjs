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

export function filterCityGroups(groups, { season = 'all', kind = 'all', nerfedOnly = false } = {}) {
  return (groups || []).filter(g => {
    if (season !== 'all' && String(g.season_template) !== String(season)) return false;
    if (kind === 'city' && g.is_stronghold) return false;
    if (kind === 'stronghold' && !g.is_stronghold) return false;
    if (nerfedOnly && !g.nerfed_from_hp) return false;
    return true;
  });
}

export function lookupServerSeasons(matchmaking, serverId) {
  const sid = Number(serverId);
  if (!Number.isFinite(sid) || sid <= 0) return [];
  const results = [];
  for (const seasonRow of (matchmaking?.world_seasons || [])) {
    if (!Array.isArray(seasonRow.all_servers) || !seasonRow.all_servers.includes(sid)) continue;
    const group = (seasonRow.server_groups || []).find(grp => Array.isArray(grp) && grp.includes(sid)) || [];
    results.push({ seasonRow, group });
  }
  return results;
}

export function lookupGoldLeague(matchmaking, serverId) {
  const sid = Number(serverId);
  if (!Number.isFinite(sid) || sid <= 0) return [];
  return (matchmaking?.alliance_gold_league || []).filter(
    row => Array.isArray(row.servers) && row.servers.includes(sid)
  );
}
