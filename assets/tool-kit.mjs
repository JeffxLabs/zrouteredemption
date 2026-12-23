const QUALITY_NAMES = {
  1: 'Common',
  2: 'Uncommon',
  3: 'Rare',
  4: 'Epic',
  5: 'Legendary',
  6: 'Mythic',
};

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

export function fmtCompact(n) {
  const v = Number(n || 0);
  if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2).replace(/\.?0+$/, '')}B`;
  if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
  if (Math.abs(v) >= 1e3) return `${(v / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(v));
}

export function fmtDur(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (window.ZR?.duration) return window.ZR.duration(s);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (r || !parts.length) parts.push(`${r}s`);
  return parts.slice(0, 2).join(' ');
}

export async function loadItemIcons(basePath = '../') {
  try {
    const res = await fetch(`${basePath}data/item_icons.json`);
    if (!res.ok) return {};
    return await res.json();
  } catch (_) {
    return {};
  }
}

export function itemIconUrl(itemId, icons = {}, basePath = '../') {
  const rel = icons && itemId ? icons[itemId] : '';
  return rel ? `${basePath}${rel}` : '';
}

export function rarityBadgeHtml(quality) {
  const q = Number(quality) || 0;
  if (!q) return '';
  return `<span class="q-badge q${Math.min(6, Math.max(1, q))}">${QUALITY_NAMES[q] || `Q${q}`}</span>`;
}

export function rewardChipsHtml(rewards, icons = {}, basePath = '../', maxItems = 12) {
  const list = (rewards || []).filter(r => r && Number(r.count || 0) > 0);
  if (!list.length) return '<span class="subtle">—</span>';
  const shown = list.slice(0, maxItems);
  const chips = shown.map(r => {
    const q = Math.min(6, Math.max(0, Number(r.quality) || 0));
    const url = itemIconUrl(r.id, icons, basePath);
    const img = url ? `<img src="${esc(url)}" width="22" height="22" alt="" loading="lazy">` : '';
    return `<span class="reward-chip q${q}">${img}<span>${esc(r.name)}</span><strong>×${fmtNum(r.count)}</strong>${r.chance == null ? '' : ` <em>${r.chance}%</em>`}</span>`;
  }).join('');
  const extra = list.length > maxItems ? `<span class="subtle">+${list.length - maxItems} more</span>` : '';
  return `<div class="reward-chips">${chips}${extra}</div>`;
}

export function progressBarHtml(current, target, label = '') {
  const cur = Math.max(0, Number(current) || 0);
  const tgt = Math.max(1, Number(target) || 1);
  const pct = Math.max(0, Math.min(100, (cur / tgt) * 100));
  return `<div class="progress-wrap">
    <div class="progress-head"><span>${esc(label)}</span><strong>${fmtNum(cur)} / ${fmtNum(tgt)} (${pct.toFixed(1)}%)</strong></div>
    <div class="progress-track" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${pct.toFixed(1)}%"></div></div>
  </div>`;
}
