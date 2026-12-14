import { multiDrawChance, expectedDraws, filterShopEntries, filterEscortTrucks } from './model.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;

function fmtRewards(list) {
  return (list || []).map(r => `${esc(r.name)} ×${Number(r.count || 0).toLocaleString('en-US')}`).join(', ') || '—';
}

function renderBlackMarket() {
  const bm = DATA.black_market;
  $('bm-params').innerHTML = `
    <div class="stat"><span>Entry key item</span><b>${esc(bm.key_item)}</b></div>
    <div class="stat"><span>Auto sweep cost</span><b>${bm.sweep_cost} ${esc(bm.key_item)}</b></div>
    <div class="stat"><span>Sweep unlock gate</span><b>${bm.sweep_unlock_cost} pulls</b></div>
    <div class="stat"><span>Skip animation unlock gate</span><b>${bm.skip_unlock_cost} pulls</b></div>
  `;
  $('bm-symbols').innerHTML = bm.symbols.map(s => `<tr>
    <th scope="row">Symbol #${s.id}</th>
    <td><code>${esc(s.icon)}</code></td>
    <td>${s.weight}</td>
    <td>${s.pct.toFixed(2)}%</td>
  </tr>`).join('');
  $('bm-milestones').innerHTML = bm.daily_milestones.map(m => `<tr>
    <th scope="row">#${m.id}</th>
    <td>Symbol #${m.symbol_id} (type ${m.type})</td>
    <td>${m.target_count}×</td>
    <td>${fmtRewards(m.rewards)}</td>
  </tr>`).join('');
  $('bm-combos').innerHTML = bm.combos.map(c => `<tr>
    <th scope="row">#${c.id}</th>
    <td>${c.combo_size}× match</td>
    <td>${c.symbol_id ? `Symbol #${c.symbol_id}` : 'Any / Mixed'}</td>
    <td>${Number(c.display_probability || 0).toFixed(4)}%</td>
    <td>${fmtRewards(c.rewards)}</td>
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
    info = `Prize Draw group ${pool.group} · ${pool.entries.length} entries · Total weight ${pool.total_weight.toLocaleString('en-US')}`;
    entries = pool.entries.map(e => ({
      id: e.id,
      rewardText: `${e.name} ×${Number(e.quantity || 1).toLocaleString('en-US')}`,
      tag: e.grand_prize ? 'Grand Prize' : '',
      weight: e.weight,
      pct: e.pct,
    }));
  } else {
    const pool = DATA.turntable_pools.find(p => String(p.pool_id) === rawId) || DATA.turntable_pools[0];
    info = `Turntable pool ${pool.pool_id} · ${pool.entries.length} slots · Total weight ${pool.total_weight.toLocaleString('en-US')}`;
    entries = pool.entries.map(e => ({
      id: `Slot ${e.position} (#${e.id})`,
      rewardText: (e.rewards || []).map(r => `${r.name} ×${Number(r.count || 0).toLocaleString('en-US')}`).join(', '),
      tag: e.special ? 'Special' : '',
      weight: e.weight,
      pct: e.pct,
    }));
  }
  $('pool-info').textContent = info;
  $('pool-rows').innerHTML = entries.map(e => {
    const pMulti = multiDrawChance(e.pct, draws);
    const avg = expectedDraws(e.pct);
    return `<tr>
      <th scope="row">${esc(e.id)}</th>
      <td>${esc(e.rewardText)}${e.tag ? ` <small>(${esc(e.tag)})</small>` : ''}</td>
      <td>${Number(e.weight).toLocaleString('en-US')}</td>
      <td>${e.pct.toFixed(3)}%</td>
      <td>${pMulti.toFixed(2)}%</td>
      <td>${Number.isFinite(avg) ? Math.round(avg).toLocaleString('en-US') : '—'}</td>
    </tr>`;
  }).join('');
}

function renderReplacement() {
  const grp = $('rep-group').value;
  const rows = DATA.replacement_rewards.tiers.filter(t => grp === 'all' || String(t.group_id) === grp);
  $('rep-rows').innerHTML = rows.map(t => `<tr>
    <th scope="row">#${t.id}</th>
    <td>Group ${t.group_id}</td>
    <td>${esc(t.source_item)} ×${Number(t.source_count).toLocaleString('en-US')}</td>
    <td>${esc(t.target_item)} ×${Number(t.target_count).toLocaleString('en-US')}</td>
  </tr>`).join('');
}

function renderShops() {
  const shopType = $('shop-select').value;
  const query = $('shop-search').value;
  const matches = filterShopEntries(DATA.shops, { shopType, query });
  $('shop-count').textContent = `${matches.length.toLocaleString('en-US')} matching offer(s) across ${shopType === 'all' ? DATA.shops.length : 1} shop(s)`;
  $('shop-rows').innerHTML = matches.slice(0, 150).map(({ shop, entry }) => {
    const limit = entry.limit_count ? `${entry.limit_count} / reset (cap ${entry.buy_limit})` : `${entry.buy_limit}`;
    return `<tr>
      <th scope="row">${esc(shop.name)}</th>
      <td>${esc(entry.item?.name || '')} ×${Number(entry.item?.count || 0).toLocaleString('en-US')}</td>
      <td>${Number(entry.price?.count || 0).toLocaleString('en-US')} ${esc(entry.price?.name || shop.currency)}</td>
      <td>${esc(limit)}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4">No shop offers match these filters.</td></tr>';
  $('shop-cap-note').hidden = matches.length <= 150;
}

function renderEscort() {
  const hq = Math.max(1, Math.min(30, Math.floor(Number($('escort-hq').value) || 25)));
  $('escort-hq').value = String(hq);
  const rarity = Number($('escort-rarity').value);
  const trucks = filterEscortTrucks(DATA.escort.trucks, hq, rarity);
  $('escort-rows').innerHTML = trucks.map(t => `<tr>
    <th scope="row">#${t.id}</th>
    <td>HQ ${t.min_hq}${t.max_hq < 0 ? '+' : `–${t.max_hq}`}</td>
    <td>Tier ${t.rarity}</td>
    <td>${fmtRewards(t.rewards)}</td>
  </tr>`).join('') || '<tr><td colspan="4">No truck configurations match that HQ / quality filter.</td></tr>';
}

async function init() {
  try {
    const res = await fetch('../data/events_shops.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();

    renderBlackMarket();

    const poolOpts = [
      ...DATA.draw_pools.map(p => `<option value="draw:${p.group}">Prize Draw Group ${p.group} (${p.entries.length} rewards)</option>`),
      ...DATA.turntable_pools.map(p => `<option value="turn:${p.pool_id}">Turntable Pool ${p.pool_id} (${p.entries.length} slots)</option>`),
    ];
    $('pool-kind').innerHTML = poolOpts.join('');

    const rules = DATA.replacement_rewards.rules || [];
    const sec = rules[0]?.display_seconds || 604800;
    $('rep-rules').textContent = `${rules.length} replacement rule groups configured; conversion button shows for ${Math.round(sec / 86400)} days (${sec.toLocaleString('en-US')}s).`;
    const repGroups = [...new Set(DATA.replacement_rewards.tiers.map(t => t.group_id))];
    $('rep-group').innerHTML = `<option value="all">All groups (${DATA.replacement_rewards.tiers.length} tiers)</option>`
      + repGroups.map(g => `<option value="${g}">Group ${g}</option>`).join('');

    $('shop-select').innerHTML = `<option value="all">All ${DATA.shops.length} shops</option>`
      + DATA.shops.map(s => `<option value="${s.shop_type}">${esc(s.name)} — ${esc(s.currency)} (${s.entry_count})</option>`).join('');

    const ep = DATA.escort.parameters || {};
    $('escort-params').innerHTML = `
      <div class="stat"><span>Daily escort carts</span><b>${esc(ep.Escort_Cart_Number || '—')}</b></div>
      <div class="stat"><span>Max robberies / day</span><b>${esc(ep.Max_Rob_Times_Per_Day || '—')}</b></div>
      <div class="stat"><span>Times a truck can be robbed</span><b>${esc(ep.Personal_Can_Be_Robbed_Count || '—')}</b></div>
    `;

    $('pool-kind').addEventListener('change', renderDrawPool);
    $('draw-count').addEventListener('input', renderDrawPool);
    $('rep-group').addEventListener('change', renderReplacement);
    $('shop-select').addEventListener('change', renderShops);
    $('shop-search').addEventListener('input', renderShops);
    $('escort-hq').addEventListener('input', renderEscort);
    $('escort-rarity').addEventListener('change', renderEscort);

    renderDrawPool();
    renderReplacement();
    renderShops();
    renderEscort();
    $('status').hidden = true;
    $('app').hidden = false;
  } catch (err) {
    $('status').textContent = `Could not load event and shop data: ${err.message}`;
  }
}

init();
