import { esc, fmtNum, fmtDur, loadItemIcons, rewardChipsHtml, rarityBadgeHtml } from '../assets/tool-kit.mjs';
import { getProfile, onProfileChange, loadPageState, savePageState } from '../assets/profile-store.mjs';
import {
  multiDrawChance,
  expectedDraws,
  filterShopEntries,
  filterEscortTrucks,
  drawsForConfidence,
  estimateBlackMarketKeys,
  calcDailyEscortYield,
} from './model.mjs';

const $ = id => document.getElementById(id);

let DATA = null;
let DEEP = null;
let ICONS = {};
let shopCurrencyFilter = 'all';

function saveEventsState() {
  savePageState('events', {
    bmKeys: $('bm-keys').value,
    poolKind: $('pool-kind').value,
    drawCount: $('draw-count').value,
    repGroup: $('rep-group').value,
    shopSelect: $('shop-select').value,
    shopSort: $('shop-sort').value,
    shopCur: shopCurrencyFilter,
    escortHq: $('escort-hq').value,
    escortRarity: $('escort-rarity').value,
    bpSelect: $('bp-select')?.value,
  });
}

function renderBlackMarket() {
  const bm = DATA.black_market;
  const keys = Math.max(0, Math.floor(Number($('bm-keys').value) || 0));
  const est = estimateBlackMarketKeys(bm, keys);

  $('bm-kpis').innerHTML = `
    <div class="kpi-card"><small>Sweep Unlock (${bm.sweep_unlock_cost})</small><strong>${est.sweepUnlocked ? 'Unlocked' : `${bm.sweep_unlock_cost - keys} short`}</strong><span>Cost: ${bm.sweep_cost} ${esc(bm.key_item)}</span></div>
    <div class="kpi-card"><small>Skip Anim (${bm.skip_unlock_cost})</small><strong>${est.skipUnlocked ? 'Unlocked' : `${bm.skip_unlock_cost - keys} short`}</strong><span>Per spin weight: 100%</span></div>
  `;

  const evSymMap = new Map(est.expectedBySymbol.map(x => [x.id, x.expectedHits]));
  $('bm-symbols-grid').innerHTML = bm.symbols.map(s => `
    <article class="art-card q3">
      ${s.image ? `<img src="../assets/events/${esc(s.image)}" alt="Symbol #${s.id}" loading="lazy">` : ''}
      <h4>Symbol #${s.id}</h4>
      <p>${s.pct.toFixed(2)}% (wt ${s.weight})</p>
      <p>EV in ${fmtNum(keys)} keys: <strong>${evSymMap.get(s.id)?.toFixed(1) || '0'}</strong></p>
    </article>
  `).join('');

  $('bm-milestones').innerHTML = bm.daily_milestones.map(m => `<tr>
    <th scope="row">#${m.id}</th>
    <td>Symbol #${m.symbol_id}</td>
    <td>${m.target_count}×</td>
    <td>${rewardChipsHtml(m.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('');

  const evComboMap = new Map(est.expectedCombos.map(x => [x.id, x.expectedHits]));
  $('bm-combos').innerHTML = bm.combos.map(c => `<tr>
    <th scope="row">${c.combo_size}× ${c.symbol_id ? `Sym #${c.symbol_id}` : 'Any'}</th>
    <td>${Number(c.display_probability || 0).toFixed(4)}%</td>
    <td>${(evComboMap.get(c.id) || 0).toFixed(2)}</td>
    <td>${rewardChipsHtml(c.rewards, ICONS, '../', 6)}</td>
  </tr>`).join('');
}

function renderDrawPool() {
  const key = $('pool-kind').value;
  const draws = Math.max(0, Math.min(10000, Math.floor(Number($('draw-count').value) || 0)));
  $('draw-count').value = String(draws);
  const [kind, rawId] = key.split(':');
  let entries = [];
  let info = '';
  if (kind === 'draw') {
    const pool = DATA.draw_pools.find(p => String(p.group) === rawId) || DATA.draw_pools[0];
    info = `Prize Draw group ${pool.group} · ${pool.entries.length} entries · Total weight ${fmtNum(pool.total_weight)}`;
    entries = pool.entries.map(e => ({
      id: `#${e.id}`,
      rewards: [{ id: e.item_id, name: e.name, count: e.quantity || 1, quality: e.grand_prize ? 5 : 3 }],
      tag: e.grand_prize ? 'Grand Prize' : '',
      pct: e.pct,
    }));
  } else {
    const pool = DATA.turntable_pools.find(p => String(p.pool_id) === rawId) || DATA.turntable_pools[0];
    info = `Turntable pool ${pool.pool_id} · ${pool.entries.length} slots · Total weight ${fmtNum(pool.total_weight)}`;
    entries = pool.entries.map(e => ({
      id: `Slot ${e.position}`,
      rewards: e.rewards || [],
      tag: e.special ? 'Special' : '',
      pct: e.pct,
    }));
  }
  $('pool-info').textContent = info;
  $('pool-rows').innerHTML = entries.map(e => {
    const pMulti = multiDrawChance(e.pct, draws);
    const d50 = drawsForConfidence(e.pct, 0.5);
    const d90 = drawsForConfidence(e.pct, 0.9);
    const avg = expectedDraws(e.pct);
    return `<tr>
      <th scope="row">${esc(e.id)}${e.tag ? ` <small>(${esc(e.tag)})</small>` : ''}</th>
      <td>${rewardChipsHtml(e.rewards, ICONS, '../', 4)}</td>
      <td>${e.pct.toFixed(3)}%</td>
      <td><strong>${pMulti.toFixed(2)}%</strong></td>
      <td>${Number.isFinite(d50) ? fmtNum(d50) : '—'} / ${Number.isFinite(d90) ? fmtNum(d90) : '—'}</td>
      <td>${Number.isFinite(avg) ? fmtNum(Math.round(avg)) : '—'}</td>
    </tr>`;
  }).join('');
}

function renderReplacement() {
  const grp = $('rep-group').value;
  const rows = DATA.replacement_rewards.tiers.filter(t => grp === 'all' || String(t.group_id) === grp);
  $('rep-rows').innerHTML = rows.map(t => `<tr>
    <th scope="row">#${t.id}</th>
    <td>Group ${t.group_id}</td>
    <td>${rewardChipsHtml([{ id: t.source_item_id, name: t.source_item, count: t.source_count, quality: 5 }], ICONS, '../', 1)}</td>
    <td>${rewardChipsHtml([{ id: t.target_item_id, name: t.target_item, count: t.target_count, quality: 5 }], ICONS, '../', 1)}</td>
  </tr>`).join('');
}

function renderShops() {
  const shopType = $('shop-select').value;
  const sortMode = $('shop-sort').value;
  const query = $('shop-search').value;
  let matches = filterShopEntries(DATA.shops, { shopType, query });
  if (shopCurrencyFilter !== 'all') {
    const needle = shopCurrencyFilter.toLowerCase();
    matches = matches.filter(({ shop, entry }) => `${shop.currency} ${entry.price?.name || ''}`.toLowerCase().includes(needle));
  }
  if (sortMode === 'price-asc') {
    matches.sort((a, b) => (Number(a.entry.price?.count) || 0) - (Number(b.entry.price?.count) || 0));
  } else if (sortMode === 'price-desc') {
    matches.sort((a, b) => (Number(b.entry.price?.count) || 0) - (Number(a.entry.price?.count) || 0));
  } else if (sortMode === 'shop') {
    matches.sort((a, b) => a.shop.name.localeCompare(b.shop.name));
  }
  $('shop-count').textContent = `${fmtNum(matches.length)} matching offer(s) across ${shopType === 'all' ? DATA.shops.length : 1} shop(s)`;
  $('shop-rows').innerHTML = matches.slice(0, 150).map(({ shop, entry }) => {
    const limit = entry.limit_count ? `${entry.limit_count} / reset (cap ${entry.buy_limit})` : `${entry.buy_limit}`;
    return `<tr>
      <th scope="row">${esc(shop.name)}</th>
      <td>${rewardChipsHtml(entry.item ? [entry.item] : [], ICONS, '../', 1)}</td>
      <td>${rewardChipsHtml(entry.price ? [entry.price] : [], ICONS, '../', 1)}</td>
      <td>${esc(limit)}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4">No shop offers match these filters.</td></tr>';
  $('shop-cap-note').hidden = matches.length <= 150;
}

function renderEscort() {
  const hq = Math.max(1, Math.min(30, Math.floor(Number($('escort-hq').value) || 25)));
  $('escort-hq').value = String(hq);
  const rarity = Number($('escort-rarity').value);
  const carts = Number(DATA.escort.parameters?.Escort_Cart_Number) || 4;
  const trucks = filterEscortTrucks(DATA.escort.trucks, hq, rarity);
  $('escort-rows').innerHTML = trucks.map(t => {
    const img = t.image ? `<img class="inline-ico" src="../assets/events/${esc(t.image)}" width="28" height="28" alt="" loading="lazy">` : '';
    const daily = calcDailyEscortYield(t, carts);
    return `<tr>
      <th scope="row">${img}${rarityBadgeHtml(t.rarity)} <small>#${t.id}</small></th>
      <td>HQ ${t.min_hq}${t.max_hq < 0 ? '+' : `–${t.max_hq}`}</td>
      <td>${rewardChipsHtml(t.rewards, ICONS, '../', 6)}</td>
      <td>${rewardChipsHtml(daily, ICONS, '../', 6)}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4">No truck configurations match that HQ / quality filter.</td></tr>';
}

function renderCasinoAndBoards() {
  const cb = DEEP?.economy_deep?.casino_and_boards;
  if (!cb || !$('cb-kpis')) return;
  const fg = cb.flip_groups?.[0] || { floor_count: 201, max_floor: 200 };
  $('cb-kpis').innerHTML = `
    <div class="kpi-card"><small>Slot Coin</small><strong>${esc(cb.slot_coin_item.replace(/^item_/, ''))}</strong><span>${cb.slot_combos.length} payout tiers</span></div>
    <div class="kpi-card"><small>FlipCard Floors</small><strong>${fg.max_floor} floors</strong><span>${fg.floor_count} tiers · ${cb.flip_optional.length} grand prizes</span></div>
    <div class="kpi-card"><small>Lucky Board</small><strong>${cb.monopoly_tiles.length} tiles</strong><span>${cb.monopoly_stages.length} score milestones</span></div>
  `;
  $('slot-rows').innerHTML = cb.slot_combos.map(s => `<tr>
    <th scope="row">Combo ${s.combo_type} · Sym #${s.main_symbol}${s.is_box ? ' (Box)' : ''}</th>
    <td><strong>${s.pct.toFixed(2)}%</strong></td>
    <td>${rewardChipsHtml(s.rewards, ICONS, '../', 4)}</td>
  </tr>`).join('');
  $('flip-rows').innerHTML = [
    ...cb.flip_optional.map(o => `<tr class="unlocked"><th scope="row">Grand Pick Pool ${o.pool}${o.recommended ? ' (Rec)' : ''}</th><td>${rewardChipsHtml(o.rewards, ICONS, '../', 4)}</td></tr>`),
    ...cb.flip_basic.map(b => `<tr><th scope="row">Pool ${b.pool} · ${b.pct.toFixed(2)}%</th><td>${rewardChipsHtml(b.rewards, ICONS, '../', 4)}</td></tr>`),
  ].join('');
  $('mono-tiles').innerHTML = cb.monopoly_tiles.map(t => `<tr><th scope="row">#${t.id} ${esc(t.name)}</th><td>${esc(t.desc || '—')}</td></tr>`).join('');
  $('mono-stages').innerHTML = cb.monopoly_stages.map(s => `<tr><th scope="row">${fmtNum(s.score)} pts</th><td>${rewardChipsHtml(s.rewards, ICONS, '../', 5)}</td></tr>`).join('');
}

function renderBattlePasses() {
  const passes = DEEP?.economy_deep?.battle_passes;
  if (!passes || !$('bp-select')) return;
  const q = $('bp-q').value.trim().toLowerCase();
  const filtered = passes.filter(p => {
    if (!q) return true;
    const itemsTxt = [...p.free_top, ...p.epic_top, ...p.legendary_top].map(i => i.name).join(' ');
    return `${p.id} ${p.title} ${p.type_label} ${itemsTxt}`.toLowerCase().includes(q);
  });
  const curId = $('bp-select').value;
  $('bp-select').innerHTML = filtered.map(p => `<option value="${p.id}">#${p.id} · ${esc(p.title)} (${p.tiers} tiers)</option>`).join('') || '<option value="">No matching passes</option>';
  if (filtered.some(p => String(p.id) === String(curId))) $('bp-select').value = curId;

  const sel = filtered.find(p => String(p.id) === String($('bp-select').value)) || filtered[0];
  if (!sel) {
    $('bp-detail').innerHTML = '<p class="subtle">No Battle Pass matches that search.</p>';
    return;
  }
  $('bp-detail').innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><small>Pass</small><strong>${esc(sel.title)}</strong><span>${esc(sel.type_label)} · ID #${sel.id}</span></div>
      <div class="kpi-card"><small>Progression</small><strong>${sel.tiers} Tiers</strong><span>Max ${fmtNum(sel.max_points)} pts · ${sel.task_count} tasks</span></div>
    </div>
    <div class="workgrid">
      <div class="formula-card"><h3>Free Track Top Rewards</h3>${rewardChipsHtml(sel.free_top, ICONS, '../', 8)}</div>
      <div class="formula-card"><h3>Epic Track (Tier 1 Paid)</h3>${rewardChipsHtml(sel.epic_top, ICONS, '../', 8)}</div>
    </div>
    ${sel.legendary_top.length ? `<div class="formula-card" style="margin-top:10px"><h3>Legendary Track (Tier 2 Paid)</h3>${rewardChipsHtml(sel.legendary_top, ICONS, '../', 8)}</div>` : ''}
  `;
}

function renderTriggerReturn() {
  const tg = DEEP?.economy_deep?.trigger_gifts;
  const rg = DEEP?.economy_deep?.return_gifts;
  if (!tg || !rg || !$('tr-kpis')) return;
  $('tr-kpis').innerHTML = `
    <div class="kpi-card"><small>Trigger Packs</small><strong>${fmtNum(tg.total_rows)} configs</strong><span>${tg.popup_enabled_count} immediate popup triggers</span></div>
    <div class="kpi-card"><small>Return Gifts</small><strong>${fmtNum(rg.total_rows)} configs</strong><span>Cycle windows: ${rg.top_cycles[0]?.cycle || 'day15+'}</span></div>
  `;
  $('tg-rows').innerHTML = tg.samples.map(s => `<tr>
    <th scope="row">${esc(s.name)}</th>
    <td><code>${esc(s.cycle)}</code> (${fmtDur(s.duration_sec)})</td>
    <td>${rewardChipsHtml(s.rewards, ICONS, '../', 4)}</td>
  </tr>`).join('');
  $('rg-rows').innerHTML = rg.samples.map(s => `<tr>
    <th scope="row">${esc(s.name)}</th>
    <td><code>${esc(s.cycle)}</code> (${s.frequency}×)</td>
    <td>${rewardChipsHtml(s.rewards, ICONS, '../', 4)}</td>
  </tr>`).join('');
}

async function init() {
  try {
    const [res, resDeep, icons] = await Promise.all([
      fetch('../data/events_shops.json'),
      fetch('../data/deep_systems.json'),
      loadItemIcons('../'),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    DEEP = resDeep.ok ? await resDeep.json() : null;
    ICONS = icons;

    const prof = getProfile();
    const saved = loadPageState('events', {});

    const poolOpts = [
      ...DATA.draw_pools.map(p => `<option value="draw:${p.group}">Prize Draw Group ${p.group} (${p.entries.length} rewards)</option>`),
      ...DATA.turntable_pools.map(p => `<option value="turn:${p.pool_id}">Turntable Pool ${p.pool_id} (${p.entries.length} slots)</option>`),
    ];
    $('pool-kind').innerHTML = poolOpts.join('');

    const rules = DATA.replacement_rewards.rules || [];
    const sec = rules[0]?.display_seconds || 604800;
    $('rep-rules').textContent = `${rules.length} replacement rule groups configured; conversion button shows for ${Math.round(sec / 86400)} days (${fmtNum(sec)}s).`;
    const repGroups = [...new Set(DATA.replacement_rewards.tiers.map(t => t.group_id))];
    $('rep-group').innerHTML = `<option value="all">All groups (${DATA.replacement_rewards.tiers.length} tiers)</option>`
      + repGroups.map(g => `<option value="${g}">Group ${g}</option>`).join('');

    $('shop-select').innerHTML = `<option value="all">All ${DATA.shops.length} shops</option>`
      + DATA.shops.map(s => `<option value="${s.shop_type}">${esc(s.name)} — ${esc(s.currency)} (${s.entry_count})</option>`).join('');

    const ep = DATA.escort.parameters || {};
    $('escort-params').innerHTML = `<div class="kpi-grid">
      <div class="kpi-card"><small>Daily Escort Carts</small><strong>${esc(ep.Escort_Cart_Number || '—')}</strong></div>
      <div class="kpi-card"><small>Max Robberies / Day</small><strong>${esc(ep.Max_Rob_Times_Per_Day || '—')}</strong></div>
      <div class="kpi-card"><small>Robbable Per Truck</small><strong>${esc(ep.Personal_Can_Be_Robbed_Count || '—')}</strong></div>
    </div>`;

    if (saved.bmKeys !== undefined) $('bm-keys').value = saved.bmKeys;
    if (saved.poolKind) $('pool-kind').value = saved.poolKind;
    if (saved.drawCount !== undefined) $('draw-count').value = saved.drawCount;
    if (saved.repGroup) $('rep-group').value = saved.repGroup;
    if (saved.shopSelect) $('shop-select').value = saved.shopSelect;
    if (saved.shopSort) $('shop-sort').value = saved.shopSort;
    if (saved.shopCur) {
      shopCurrencyFilter = saved.shopCur;
      for (const b of $('shop-pills').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.cur === shopCurrencyFilter);
    }
    $('escort-hq').value = saved.escortHq ?? String(prof.hq || 25);
    if (saved.escortRarity) $('escort-rarity').value = saved.escortRarity;

    $('bm-keys').addEventListener('input', () => { renderBlackMarket(); saveEventsState(); });
    $('pool-kind').addEventListener('change', () => { renderDrawPool(); saveEventsState(); });
    $('draw-count').addEventListener('input', () => { renderDrawPool(); saveEventsState(); });
    $('rep-group').addEventListener('change', () => { renderReplacement(); saveEventsState(); });
    $('shop-select').addEventListener('change', () => { renderShops(); saveEventsState(); });
    $('shop-sort').addEventListener('change', () => { renderShops(); saveEventsState(); });
    $('shop-search').addEventListener('input', renderShops);
    $('shop-pills').addEventListener('click', e => {
      const btn = e.target.closest('button[data-cur]');
      if (!btn) return;
      shopCurrencyFilter = btn.dataset.cur;
      for (const b of $('shop-pills').querySelectorAll('button')) b.setAttribute('aria-pressed', b === btn);
      renderShops();
      saveEventsState();
    });
    $('escort-hq').addEventListener('input', () => { renderEscort(); saveEventsState(); });
    $('escort-rarity').addEventListener('change', () => { renderEscort(); saveEventsState(); });

    $('bp-q')?.addEventListener('input', renderBattlePasses);
    $('bp-select')?.addEventListener('change', () => { renderBattlePasses(); saveEventsState(); });
    onProfileChange(p => {
      $('escort-hq').value = String(p.hq || 25);
      renderEscort();
    });

    renderBlackMarket();
    renderDrawPool();
    renderReplacement();
    renderShops();
    renderEscort();
    renderCasinoAndBoards();
    renderBattlePasses();
    renderTriggerReturn();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load event and shop data: ${err.message}`;
  }
}

init();
