export function exclusiveLevelCost(data, weapon, fromLv, toLv) {
  const a = Number(fromLv);
  const b = Number(toLv);
  const max = data.exclusive_levels.length;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < a || b > max) {
    throw new Error(`Invalid exclusive weapon level range ${fromLv} -> ${toLv}`);
  }
  const unlockShards = a === 0 && b >= 1 ? weapon.unlock_shards : 0;
  let upgradeShards = 0;
  for (let lv = Math.max(1, a); lv < b; lv++) {
    upgradeShards += data.exclusive_levels[lv - 1].consume_count;
  }
  const fromRow = a >= 1 ? data.exclusive_levels[a - 1] : null;
  const toRow = b >= 1 ? data.exclusive_levels[b - 1] : null;
  return {
    fromLv: a,
    toLv: b,
    unlockShards,
    upgradeShards,
    totalShards: unlockShards + upgradeShards,
    fromRow,
    toRow,
  };
}

export function strengthenCost(data, trackType, fromLv, toLv) {
  const track = data.exclusive_strengthen.tracks.find(t => t.type === Number(trackType));
  if (!track) throw new Error(`Unknown strengthen track ${trackType}`);
  const a = Number(fromLv);
  const b = Number(toLv);
  const max = track.rows.length;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < a || b > max) {
    throw new Error(`Invalid strengthen range ${fromLv} -> ${toLv}`);
  }
  let shards = 0;
  for (let lv = a + 1; lv <= b; lv++) {
    shards += track.rows[lv - 1][1];
  }
  const fromRow = a >= 1 ? track.rows[a - 1] : [0, 0, 0, 0, 0, 0, 0];
  const toRow = b >= 1 ? track.rows[b - 1] : [0, 0, 0, 0, 0, 0, 0];
  return {
    track,
    fromLv: a,
    toLv: b,
    shards,
    allGain: Math.round((toRow[5] - fromRow[5]) * 1000) / 1000,
    ownerGain: Math.round((toRow[6] - fromRow[6]) * 1000) / 1000,
    allAtTarget: toRow[5],
    ownerAtTarget: toRow[6],
    reqAtk: toRow[2],
    reqHp: toRow[3],
    reqDef: toRow[4],
  };
}

export function honorWallCost(data, quality, extraCost, fromLv, toLv) {
  const q = Number(quality);
  const col = q === 3 ? 3 : q === 4 ? 4 : q === 5 ? 5 : null;
  if (!col) throw new Error(`Invalid Honor Wall quality ${quality}`);
  const a = Number(fromLv);
  const b = Number(toLv);
  const rows = data.honor_wall.rows;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < a || b > rows.length) {
    throw new Error(`Invalid Honor Wall range ${fromLv} -> ${toLv}`);
  }
  const pieceCol = extraCost ? 2 : 1;
  let shards = 0;
  for (let lv = a + 1; lv <= b; lv++) {
    shards += rows[lv - 1][pieceCol];
  }
  const fromHp = a >= 1 ? rows[a - 1][col] : 0;
  const toHp = b >= 1 ? rows[b - 1][col] : 0;
  return {
    quality: q,
    extraCost: Boolean(extraCost),
    fromLv: a,
    toLv: b,
    shards,
    fromHp,
    toHp,
    hpGain: toHp - fromHp,
    hpPerShard: shards > 0 ? Math.round(((toHp - fromHp) / shards) * 100) / 100 : 0,
  };
}
