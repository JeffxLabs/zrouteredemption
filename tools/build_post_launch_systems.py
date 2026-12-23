#!/usr/bin/env python3
"""Build 5 post-launch reference JSON datasets from verified live-catalog inputs."""
import argparse
import collections
import hashlib
import json
import re
from pathlib import Path

from lua54_tables import parse, restore, rows

ROOT = Path(__file__).resolve().parents[1]
PINS = json.loads((ROOT / 'data/post-launch-systems-sources.json').read_text())
SOURCE = PINS['source']
TAG_RE = re.compile(r'</?(?:color|link|u|b|i|size)\b[^>]*>', re.I)
CJK_RE = re.compile(r'[\u4e00-\u9fff]')
ROMAN_MAP = {
    '\u2160': 'I', '\u2161': 'II', '\u2162': 'III', '\u2163': 'IV', '\u2164': 'V',
    '\u2165': 'VI', '\u2166': 'VII', '\u2167': 'VIII', '\u2168': 'IX', '\u2169': 'X',
}
ROMAN_RE = re.compile(r'[\u2160-\u2169]')

RESOURCE_NAMES = {
    1: 'Food',
    2: 'Metal',
    3: 'Oil',
    5: 'Hero EXP',
    9: 'Alliance Contribution',
    11: 'Diamonds',
    12: 'Resource 12',
    209: 'Profession EXP',
    211: 'Uranium',
    212: 'Antibody',
}

FAQ_TITLES = {
    1001: 'Battlefield: Pandora',
    1002: 'Arena & Radar Basics',
    1003: 'Hero Awakening & Evolution',
    1004: 'Alliance Competition & Siege',
    1005: 'City Siege & Garrison',
    1006: 'Secret Commands & Plunder',
    1007: 'Capitol & Territory Capture',
    1008: 'Battlefield: Rust City',
    2002: 'Season 1: Virus Resistance & Storm',
    2003: 'Season 1: Cure & Class Skills',
    2021: 'Season 1: Stronghold Siege',
    2022: 'Season 1: Stronghold Garrison & Capture',
    2023: 'Season 1: Outpost & City Attack',
    2024: 'Season 1: Territory Capture & Results',
}

SKIN_CATEGORIES = {
    1: 'Base Skins',
    2: 'Nameplates',
    3: 'Base Effects',
    4: 'Chat Bubbles',
    5: 'March Skins',
    6: 'Sky Fighter Skins',
    7: 'Avatar Frames',
    9: 'Relocation Effects',
}

MONSTER_TYPE_LABELS = {
    0: 'Event & Special Monsters',
    1: 'Food & Tactical Radiated Zombies',
    2: 'Metal & Warrior Radiated Zombies',
    3: 'Oil & Assault Radiated Zombies',
    4: 'Savage Zombies',
    5: "Arnold's Adventure",
    6: 'Rebels',
    7: 'Devourer',
    8: 'Zombie Tide / Siege',
    9: 'Infected Zombies',
    10: 'Garrison Defenders',
    11: 'Mutant Lizards',
    12: 'Mutants',
}

RALLY_TYPE_LABELS = {
    0: 'Zombie Tide & Hordes',
    1: 'Radiated Elites & Zombie Hordes',
    2: 'Butcher Bosses',
    4: 'Doomsday Dominator & Elites',
    5: 'Apocalypse Watcher & Mutant Lizards',
    6: 'Zombie Ambush',
    8: 'Devourer Chief',
    9: 'Zombie Elite Horde',
    10: 'Mutants',
    101: 'Mutant Hunter',
    102: 'Mutant Tyrant',
    103: 'Mutant Overlord',
    104: 'Mutant Radiated Elite',
}

MARCH_SKIN_ENGLISH = {
    1: 'Rampage Tank',
    2: 'Thunder Squad',
    3: 'Phantom Tank',
    4: 'Raptor Squad',
    5: 'Hellfire Chariot',
    6: 'Crimson Vanguard',
}

FORMULA_ENGLISH = {
    1: ('Speedup Diamond Cost', 'Diamonds = ceil(seconds / (20 * (seconds / 3600)^0.1))', ['seconds']),
    2: ('Food to Diamonds', 'Diamonds per unit of Food missing', ['food_needed']),
    3: ('Wood / Lumber to Diamonds', 'Legacy resource conversion rate', ['amount']),
    4: ('Metal to Diamonds', 'Diamonds per unit of Metal missing', ['metal_needed']),
    5: ('Oil to Diamonds', 'Diamonds per unit of Oil missing', ['oil_needed']),
    15001: ('Alliance Member Capacity', 'Base 50 + 5 per Alliance Tech member-cap level', ['tech_level']),
    27011: ('Scout Cost', '1000 + 100 * target_level', ['target_level']),
    40001: ('Fortress Buff Stacking (Total)', 'Geometric decay: base * (1 - 0.5^count) / 0.5', ['base_buff', 'fortress_count']),
    40002: ('King Cross-Server Fortress Buff', 'Extra cross-server stacks minus base stack', ['base_buff', 'fortress_count']),
    42001: ('VIP Consecutive Login Points', 'min(days * (8 + 2 * streak_bonus), 600)', ['days', 'streak_bonus']),
    63002: ('Dragon / Boss Consecutive Hit Bonus', '+14% damage per consecutive hit', ['hits']),
    69001: ('Arena Counter-Attack Penalty', '0.9x multiplier when countered', []),
    69002: ('Arena Counter-Defense Bonus', '1.2x multiplier when countering', []),
    100301: ('Instance Damage Bonus', 'Up to +50% (+2% per advantage point)', ['player_stat', 'enemy_stat']),
    100302: ('Instance Damage Reduction', 'Up to +50% (+1% per advantage point)', ['player_stat', 'enemy_stat']),
    104301: ('Gear Enhance EXP Conversion', 'floor(exp / 10)', ['exp']),
    200102: ('Combat Hit Chance', 'max(0.5, 1 + hit - dodge)', ['hit', 'dodge']),
    200103: ('Combat Crit Chance', 'max(0, crit - anti_crit)', ['crit', 'anti_crit']),
    200107: ('Combat Block Chance', 'max(0, block - pierce)', ['block', 'pierce']),
}


def clean(v):
    if v is None:
        return ''
    s = TAG_RE.sub('', str(v))
    s = ROMAN_RE.sub(lambda m: f' {ROMAN_MAP[m.group(0)]}', s)
    return re.sub(r'\s+', ' ', s).strip()


def checked(path):
    pin = PINS['inputs'][path.name]
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != pin['sha256']:
        raise ValueError(f'Input does not match pinned hash: {path.name}')
    return data


def nested(v):
    if not isinstance(v, dict):
        return v
    if v and all(type(k) is int for k in v) and set(v) == set(range(1, len(v) + 1)):
        return [nested(v[i]) for i in range(1, len(v) + 1)]
    return {k: nested(x) for k, x in v.items()}


def load_table(src, name):
    raw = checked(src / f'{name}.lua')
    parsed = parse(restore(raw))
    if set(parsed) != {name}:
        raise ValueError(f'Unexpected config table in {name}.lua')
    return {k: {f: nested(x) for f, x in row.items()} for k, row in rows(parsed[name]).items()}


def load_en(src):
    en = {}
    for name in sorted(PINS['inputs']):
        if name.startswith('lang_') and name.endswith('_en.json'):
            for r in json.loads(checked(src / name).decode('utf-8')).get('datas', []):
                en[str(r['id'])] = r.get('en', '')
    return en


def txt(en, key, fallback=''):
    if key is None or key == '':
        return fallback
    s = str(key)
    return clean(en.get(s, fallback or s))


def as_list(v):
    if isinstance(v, list):
        return v
    if isinstance(v, dict):
        return [v[k] for k in sorted(v, key=lambda x: int(x) if str(x).isdigit() else str(x))]
    return []


def item_label(items, en, item_id):
    row = items.get(str(item_id), {})
    nm = txt(en, row.get('name', ''), str(item_id))
    return str(item_id) if nm == '_' or CJK_RE.search(nm) else nm


def fmt_entries(entries, items, en, abs_count=False):
    out = []
    for r in as_list(entries):
        if not isinstance(r, dict):
            continue
        rtype = int(r.get('type', 0) or 0)
        rid = str(r.get('id') or '')
        cnt = int(r.get('count', 0) or 0)
        if abs_count:
            cnt = abs(cnt)
        if rtype == 99 and rid:
            name = item_label(items, en, rid)
            it = items.get(rid, {})
            out.append({'type': rtype, 'id': rid, 'name': name, 'quality': it.get('quality', 0), 'count': cnt})
        elif rtype:
            out.append({'type': rtype, 'id': f'res_{rtype}', 'name': RESOURCE_NAMES.get(rtype, f'Resource {rtype}'), 'quality': 0, 'count': cnt})
    return out


def fmt_benefits(entries, db, en):
    out = []
    for b in as_list(entries):
        if not isinstance(b, dict):
            continue
        bt = int(b.get('Type', 0) or 0)
        val = float(b.get('Value', 0) or 0)
        if not bt or val == 0:
            continue
        meta = db.get(bt, {})
        ptype = int(meta.get('paramType', 2) or 2)
        bname = txt(en, meta.get('name', ''), f'Benefit {bt}')
        out.append({'type': bt, 'name': bname, 'param_type': ptype, 'value': round(val, 6)})
    return out


def write_json(path, obj, compact=False):
    # Guard against accidental CJK or raw tag leaks in published English JSON
    raw_text = json.dumps(obj, ensure_ascii=False, separators=(',', ':') if compact else None, indent=None if compact else 2) + '\n'
    if CJK_RE.search(raw_text):
        raise ValueError(f'Unexpected CJK character in {path.name}')
    if re.search(r'</?(?:color|link|u|b|i|size)\b', raw_text, re.I):
        raise ValueError(f'Rich-text tag leaked in {path.name}')
    if re.search(r'\{\d+\}', raw_text):
        raise ValueError(f'Unfilled placeholder leaked in {path.name}')
    path.write_text(raw_text)
    print(f'Wrote {path.relative_to(ROOT)} ({path.stat().st_size / 1024:.1f} KB)')


def build_hero_outfits(t, en):
    db = t['DefineBenefit']
    items = t['Item']
    heroes = t['HeroInfo']
    art_map = {
        100071: 'arnold_weapons.webp',
        100073: 'arnold_weapons.webp',
        100074: 'arnold_skin01.webp',
        300061: 'monroe_weapons.webp',
        300062: 'monroe_weapons.webp',
        300063: 'monroe_weapons.webp',
        300064: 'monroe_skin01.webp',
        500041: 'bekka_weapons.webp',
        500043: 'bekka_weapons.webp',
        500061: 'leah_weapons.webp',
        500062: 'leah_weapons.webp',
        500063: 'leah_weapons.webp',
        500111: 'yana_weapons.webp',
        500112: 'yana_weapons.webp',
        500113: 'yana_weapons.webp',
        500121: 'victor_weapons.webp',
        500123: 'victor_weapons.webp',
    }
    configured = []
    for r in sorted(t['HeroAppearance'].values(), key=lambda x: (x['heroId'], x['id'])):
        h = heroes.get(r['heroId'], {})
        hname = txt(en, h.get('name', ''), f'Hero {r["heroId"]}')
        bens = fmt_benefits(r.get('benefit'), db, en)
        configured.append({
            'id': r['id'],
            'hero_id': r['heroId'],
            'hero_name': hname,
            'name': txt(en, r.get('name', ''), f'Outfit {r["id"]}'),
            'unlock_type': r.get('unlock_type', 0),
            'quality': r.get('quality', 5),
            'art': art_map.get(r['id']),
            'benefits': bens,
            'configured_in_table': True,
        })

    teasers = [
        {
            'id': 'arnold_skin01',
            'hero_id': 10007,
            'hero_name': txt(en, heroes[10007]['name']),
            'name': txt(en, 'hero_skin_100074_name', 'Arnold-Freedom Sentinel'),
            'item_id': 'item_hero_skin_Hero11_1_permanent',
            'item_desc': txt(en, 'item_hero_skin_Hero11_1_permanent_des'),
            'art': 'arnold_skin01.webp',
            'configured_in_table': False,
        },
        {
            'id': 'arnold_weapons',
            'hero_id': 10007,
            'hero_name': txt(en, heroes[10007]['name']),
            'name': 'Arnold (Weapon Art)',
            'art': 'arnold_weapons.webp',
            'configured_in_table': False,
        },
        {
            'id': 'bekka_weapons',
            'hero_id': 50004,
            'hero_name': txt(en, heroes[50004]['name']),
            'name': 'Bekka (Weapon Art)',
            'art': 'bekka_weapons.webp',
            'configured_in_table': False,
        },
        {
            'id': 'victor_weapons',
            'hero_id': 50012,
            'hero_name': txt(en, heroes[50012]['name']),
            'name': 'Victor (Weapon Art)',
            'art': 'victor_weapons.webp',
            'configured_in_table': False,
        },
    ]

    all_hero_note = txt(en, 'hero_skin_benefits_tips', 'Attribute bonuses apply to all heroes.')
    return {
        'source': SOURCE,
        'all_hero_bonus_note': all_hero_note,
        'configured_appearances': configured,
        'client_art_only_teasers': teasers,
    }


def parse_server_groups(spec):
    groups = []
    for chunk in str(spec or '').split(';'):
        chunk = chunk.strip()
        if not chunk:
            continue
        ids = []
        for tok in chunk.split(','):
            tok = tok.strip()
            if tok.isdigit():
                ids.append(int(tok))
        if ids:
            groups.append(ids)
    return groups


def build_world_matchmaking(t, en):
    items = t['Item']
    seasons = []
    for r in sorted(t['WorldSeason'].values(), key=lambda x: x['id']):
        groups = parse_server_groups(r.get('sever'))
        seasons.append({
            'id': r['id'],
            'season': r['season'],
            'season_template': r['seasonTemplate'],
            'milestone': r['season_milestone'],
            'server_groups': groups,
            'all_servers': sorted({s for g in groups for s in g}),
            'match_time': r.get('matchTime', ''),
            'prepare_time': r.get('preTime', ''),
            'start_time': r.get('startTime', ''),
            'end_time': r.get('endTime', ''),
            'extra_time': r.get('extraTime', ''),
            'battle_days': r.get('battleDay', ''),
            'capitol_attack_day': r.get('castleAtkDay', ''),
            'declare_war_daily_max': r.get('declareWarDailyMaxTimes', 0),
            'city_occupy_total': r.get('cityOccupyTotal', 0),
            'stronghold_occupy_daily': r.get('strongholdOccupyDaily', 0),
            'stronghold_occupy_total': r.get('strongholdOccupyTotal', 0),
            'is_new_in_live': r['id'] == 10010,
        })

    gold_leagues = []
    for r in sorted(t['AllianceGoldLeague'].values(), key=lambda x: x['id']):
        srv = [int(x) for x in str(r.get('sever', '')).split(',') if x.strip().isdigit()]
        gold_leagues.append({
            'id': r['id'],
            'season': r['season'],
            'servers': srv,
            'silver_sorting': r.get('silverForcedSorting', []),
            'gold_sorting': r.get('goldForcedSorting', []),
            'diamond_sorting': r.get('diamondForcedSorting', []),
        })

    zone_rewards = [
        {
            'id': r['id'],
            'min_rank': r['minRanking'],
            'max_rank': r['maxRanking'],
            'rewards': fmt_entries(r.get('item'), items, en),
        }
        for r in sorted(t['ZoneSeasonReward'].values(), key=lambda x: x['id'])
    ]
    return {
        'source': SOURCE,
        'world_seasons': seasons,
        'alliance_gold_league': gold_leagues,
        'zone_season_rewards': zone_rewards,
    }


def build_events_shops(t, en):
    items = t['Item']

    bm_base_row = next(iter(t['BlackMarketTreasureBase'].values()))
    bm_syms_raw = sorted(t['BlackMarketTreasureSymbol'].values(), key=lambda x: x['id'])
    bm_total_w = sum(r['weight'] for r in bm_syms_raw)
    bm_symbols = [
        {
            'id': r['id'],
            'icon': r['iconResource'],
            'image': f"symbol_{r['id']}.webp" if (ROOT / f"assets/events/symbol_{r['id']}.webp").exists() else None,
            'weight': r['weight'],
            'pct': round(r['weight'] * 100.0 / bm_total_w, 4) if bm_total_w else 0.0,
        }
        for r in bm_syms_raw
    ]
    bm_combos = [
        {
            'id': r['id'],
            'combo_size': r['comboSize'],
            'symbol_id': r['symbolId'],
            'display_probability': r['displayProbability'],
            'rewards': fmt_entries(r.get('reward'), items, en),
        }
        for r in sorted(t['BlackMarketTreasureCombine'].values(), key=lambda x: (x['comboSize'], x['id']))
    ]
    bm_daily = [
        {
            'id': r['id'],
            'symbol_id': r['symbolId'],
            'target_count': r['number'],
            'type': r['type'],
            'rewards': fmt_entries(r.get('reward'), items, en),
        }
        for r in sorted(t['BlackMarketTreasureDailyReward'].values(), key=lambda x: x['id'])
    ]

    draw_groups = collections.defaultdict(list)
    for r in sorted(t['DrawItem'].values(), key=lambda x: x['id']):
        draw_groups[r['group']].append(r)
    draw_pools = []
    for gid, rows_list in sorted(draw_groups.items()):
        tot = sum(x['weight'] for x in rows_list)
        draw_pools.append({
            'group': gid,
            'total_weight': tot,
            'entries': [
                {
                    'id': x['id'],
                    'item_id': (iid := x.get('itemId') or (as_list(x.get('reward'))[0]['id'] if as_list(x.get('reward')) else '')),
                    'name': item_label(items, en, iid),
                    'quantity': x.get('quantity') or (as_list(x.get('reward'))[0].get('count', 1) if as_list(x.get('reward')) else 0),
                    'weight': x['weight'],
                    'pct': round(x['weight'] * 100.0 / tot, 4) if tot else 0.0,
                    'grand_prize': bool(x['grandPrize']),
                }
                for x in rows_list
            ],
        })

    tt_groups = collections.defaultdict(list)
    for r in sorted(t['ActivityMagicBoxTurntable'].values(), key=lambda x: (x['poolId'], x['displayRank'], x['position'])):
        tt_groups[r['poolId']].append(r)
    turntable_pools = []
    for pid, rows_list in sorted(tt_groups.items()):
        tot = sum(x['weight'] for x in rows_list)
        turntable_pools.append({
            'pool_id': pid,
            'total_weight': tot,
            'entries': [
                {
                    'id': x['id'],
                    'position': x['position'],
                    'special': bool(x['specialShow']),
                    'weight': x['weight'],
                    'pct': round(x['weight'] * 100.0 / tot, 4) if tot else 0.0,
                    'rewards': fmt_entries(x.get('reward'), items, en),
                }
                for x in rows_list
            ],
        })

    replacements = [
        {
            'id': r['id'],
            'group_id': r['groupId'],
            'source_item_id': r['item'],
            'source_item': item_label(items, en, r['item']),
            'source_count': r['count1'],
            'target_item_id': r['replacementItemId'],
            'target_item': item_label(items, en, r['replacementItemId']),
            'target_count': r['count2'],
        }
        for r in sorted(t['ReplacementRewards'].values(), key=lambda x: x['id'])
    ]
    disp_rules = [
        {
            'id': r['id'],
            'display_seconds': r['buttonDisplayTime'],
            'display_style': r['displayStyle'],
            'show_button': bool(r['showButton']),
        }
        for r in sorted(t['RewardReplacementButtonDisplayRules'].values(), key=lambda x: x['id'])
    ]

    es_by_type = collections.defaultdict(list)
    for r in sorted(t['ExchangeShop'].values(), key=lambda x: (x['shopType'], x['sort'], x['id'])):
        es_by_type[r['shopType']].append(r)
    shops = []
    seen_shop_types = set()
    for a in sorted(t['ArenaActivityShop'].values(), key=lambda x: (x['sort'], x['id'])):
        st = a['typeID']
        if st in seen_shop_types or not es_by_type.get(st):
            continue
        seen_shop_types.add(st)
        raw_name = a.get('shopName', '')
        sname = 'Roulette Exchange' if raw_name == 'activity_roulette_exchange_store_name' else txt(en, raw_name, f'Shop {st}')
        if sname == raw_name and '_' in sname:
            sname = f'Event Shop {st}'
        coins = fmt_entries(a.get('coin'), items, en)
        entries = []
        for er in es_by_type[st]:
            item_list = fmt_entries(er.get('item'), items, en)
            price_list = fmt_entries(er.get('price'), items, en, abs_count=True)
            if not item_list:
                continue
            entries.append({
                'id': er['id'],
                'item': item_list[0],
                'price': price_list[0] if price_list else None,
                'buy_limit': er.get('buyLimit', -1),
                'limit_count': er.get('limitCount', -1),
            })
        if entries:
            shops.append({
                'shop_type': st,
                'name': sname,
                'currency': coins[0]['name'] if coins else 'Various',
                'entry_count': len(entries),
                'entries': entries,
            })

    esc_rew = {}
    for r in t['EscortReward'].values():
        esc_rew.setdefault(r['rewardGroup'], []).append(r)
    escort_rows = []
    for r in sorted(t['EscortCartPersonal'].values(), key=lambda x: (x['minLevel'], x['quality'], x['id'])):
        rlist = esc_rew.get(r['rewardGroup'], [])
        # Pick highest-probability or first reward row (guaranteed primary reward)
        rlist.sort(key=lambda x: (-x['quality'], x['id']))
        escort_rows.append({
            'id': r['id'],
            'min_hq': r['minLevel'],
            'max_hq': r['maxLevel'],
            'rarity': r['quality'],
            'image': f"truck_{r['quality']}.webp" if (ROOT / f"assets/events/truck_{r['quality']}.webp").exists() else None,
            'rewards': fmt_entries(rlist[0]['reward'], items, en) if rlist else [],
        })
    esc_params = {k: r['value'] for k, r in t['EscortParameter'].items() if k in ('Escort_Cart_Number', 'Max_Rob_Times_Per_Day', 'Personal_Can_Be_Robbed_Count')}

    return {
        'source': SOURCE,
        'black_market': {
            'key_item': item_label(items, en, bm_base_row['keyItem']),
            'sweep_cost': bm_base_row['sweepCost'],
            'sweep_unlock_cost': bm_base_row['sweepUnlockCost'],
            'skip_unlock_cost': bm_base_row['skipUnlockCost'],
            'symbols': bm_symbols,
            'combos': bm_combos,
            'daily_milestones': bm_daily,
        },
        'draw_pools': draw_pools,
        'turntable_pools': turntable_pools,
        'replacement_rewards': {
            'rules': disp_rules,
            'tiers': replacements,
        },
        'shops': shops,
        'escort': {
            'parameters': esc_params,
            'trucks': escort_rows,
        },
    }


def build_pve_systems(t, en):
    items = t['Item']
    mcb = t['ModelConfigBase']

    def portrait_for_model(mid):
        mb = mcb.get(mid, {}).get('model_Bust', '')
        if 'MonsterHalf' in str(mb):
            fn = Path(mb).stem + '.webp'
            return fn if (ROOT / 'assets/pve' / fn).exists() else None
        return None

    def clean_monster_name(raw_key, lv):
        s = txt(en, raw_key, str(raw_key))
        if '{0}' in s:
            s = s.replace('{0}', str(lv))
        return s

    monsters = []
    for r in sorted(t['SlgMonsterInfo'].values(), key=lambda x: (x['type'], x['level'], x['id'])):
        nm = clean_monster_name(r.get('name', ''), r.get('level', 0))
        if not nm or (nm.startswith('monster_') and '_' in nm):
            continue
        monsters.append({
            'id': r['id'],
            'type': r['type'],
            'category': MONSTER_TYPE_LABELS.get(r['type'], f'Type {r["type"]}'),
            'level': r['level'],
            'name': nm,
            'stamina': r['strength'],
            'rec_power': r['recAbility'],
            'portrait': portrait_for_model(r.get('modelId')),
            'rewards': fmt_entries(r.get('reward'), items, en),
            'first_rewards': fmt_entries(r.get('first'), items, en),
        })

    # Joiner drop pools (SlgRallyInfo.joinDrop -> DropInfo.dropNo). DropOpen ties most pools to an
    # event, so those only pay out while that event runs.
    pool_rows = collections.defaultdict(list)
    for d in sorted(t['DropInfo'].values(), key=lambda x: x['id']):
        pool_rows[d['dropNo']].append(d)
    join_pools = {}

    def join_pool(drop_no):
        if drop_no not in join_pools and pool_rows[drop_no]:
            gate = t['DropOpen'].get(drop_no, {}).get('activityId')
            entries = []
            for d in pool_rows[drop_no]:
                for e in fmt_entries(d['reward'], items, en):
                    entries.append({**e, 'chance': round(d['rate'] / d['totalRate'] * 100, 2)})
            join_pools[drop_no] = {'event_only': bool(gate), 'entries': entries}
        return drop_no in join_pools

    rallies = []
    for r in sorted(t['SlgRallyInfo'].values(), key=lambda x: (x['type'], x['level'], x['id'])):
        nm = clean_monster_name(r.get('name2') or r.get('name') or '', r.get('level', 0))
        if not nm or (nm.startswith('map_monster') and '_' in nm):
            continue
        rallies.append({
            'id': r['id'],
            'type': r['type'],
            'category': RALLY_TYPE_LABELS.get(r['type'], f'Type {r["type"]}'),
            'level': r['level'],
            'name': nm,
            'stamina': r['strength'],
            'need_hq': r.get('needCastleLevel', 0),
            'rec_power': r['recAbility'],
            'portrait': portrait_for_model(r.get('modelId')),
            'rewards': fmt_entries(r.get('reward'), items, en),
            'join_rewards': fmt_entries(r.get('joinReward'), items, en),
            'join_drops': [d['id'] for d in as_list(r.get('joinDrop')) if join_pool(d['id'])],
        })

    dawn_break = [
        {
            'id': r['id'],
            'min_time': r['minTime'],
            'max_time': r['maxTime'],
            'max_soldier': r['maxSoldier'],
            'one_time_soldier': r.get('oneTimeSoldier'),
        }
        for r in sorted(t['DawnBreakLevel'].values(), key=lambda x: x['id'])
    ]

    abyss_boss = [
        {
            'id': r['id'],
            'reward_group': r['rewardGroup'],
            'damage_tier': r['count'],
            'rewards': fmt_entries(r.get('reward'), items, en),
        }
        for r in sorted(t['AbyssBossDamageReward'].values(), key=lambda x: (x['rewardGroup'], x['count'], x['id']))
    ]

    zombie_waves = [
        {
            'id': r['id'],
            'stage': r['zombieAttCityStage'],
            'wave': r['waveEnemies'],
            'born_time': r['bornTime'],
            'run_time': r['runTime'],
            'wait_time': r['waveWaitTime'],
        }
        for r in sorted(t['ZombieAttCityWave'].values(), key=lambda x: (x['zombieAttCityStage'], x['waveEnemies'], x['id']))
    ]
    zombie_rewards = [
        {
            'id': r['id'],
            'stage': r['zombieAttCityStage'],
            'type': r['type'],
            'guard_wave': r['guardWave'],
            'rewards': fmt_entries(r.get('reward'), items, en),
        }
        for r in sorted(t['ZombieAttCityReward'].values(), key=lambda x: (x['zombieAttCityStage'], x['type'], x['guardWave'], x['id']))
    ]

    q_diff = {r['id']: r['difficultyGroup'] for r in t['QueenRevengeDifficulty'].values()}
    queen_revenge = [
        {
            'id': r['id'],
            'order': r['order'],
            'city': r['city'],
            'level': r['level'],
            'difficulty_id': r['difficultyId'],
            'difficulty_group': q_diff.get(r['difficultyId'], 0),
            'atk_num': r['atkNum'],
            'def_num': r['defNum'],
            'box_id': r['boxId'],
        }
        for r in sorted(t['QueenRevengeCityRule'].values(), key=lambda x: (x['order'], x['id']))
    ]

    return {
        'source': SOURCE,
        'monsters': monsters,
        'rallies': rallies,
        'join_drop_pools': {str(k): v for k, v in sorted(join_pools.items())},
        'dawn_break': dawn_break,
        'abyss_boss': abyss_boss,
        'zombie_siege': {
            'waves': zombie_waves,
            'rewards': zombie_rewards,
        },
        'queen_revenge': queen_revenge,
    }


def build_codex_systems(t, en):
    db = t['DefineBenefit']
    items = t['Item']

    # 1. Visual FAQ Guides
    by_intro = collections.defaultdict(list)
    for r in sorted(t['FAQInformationStep'].values(), key=lambda x: x['id']):
        title = txt(en, r.get('sheetName', ''))
        desc = txt(en, r.get('description', ''))
        pic = Path(r['guidePic']).stem + '.webp' if r.get('guidePic') else None
        if not title and not desc:
            continue
        by_intro[r['introductionId']].append({
            'id': r['id'],
            'title': title or f'Step {len(by_intro[r["introductionId"]]) + 1}',
            'description': desc,
            'image': pic,
        })
    faq_guides = [
        {
            'id': iid,
            'title': FAQ_TITLES.get(iid, f'Field Guide {iid}'),
            'steps': steps,
        }
        for iid, steps in sorted(by_intro.items())
        if steps
    ]

    # 2. Cosmetics (MapSkinInfo excluding type 8 map emotes, plus MarchSkin English info)
    cosmetics = []
    for r in sorted(t['MapSkinInfo'].values(), key=lambda x: (x['type'], x.get('order', 0), x['id'])):
        stype = r['type']
        if stype not in SKIN_CATEGORIES:
            continue
        nm = txt(en, r.get('name', ''))
        if not nm or nm == r.get('name', ''):
            continue
        cosmetics.append({
            'id': r['id'],
            'type': stype,
            'category': SKIN_CATEGORIES[stype],
            'name': nm,
            'quality': r.get('quality', 0),
            'icon': f"skin_{r['id']}.webp" if (ROOT / f"assets/codex/cosmetics/skin_{r['id']}.webp").exists() else None,
            'owned_benefits': fmt_benefits(r.get('benefit'), db, en),
            'equipped_benefits': fmt_benefits(r.get('useBenefit'), db, en),
        })

    march_skins = [
        {
            'id': r['id'],
            'name': MARCH_SKIN_ENGLISH.get(r['id'], f'March Skin {r["id"]}'),
            'attack_offset': r.get('attackOffset', 0),
            'world_skill_id': r.get('worldSkillId', 0),
        }
        for r in sorted(t['MarchSkin'].values(), key=lambda x: x['id'])
    ]

    badges = [
        {
            'id': r['id'],
            'item_id': r['itemid'],
            'name': item_label(items, en, r['itemid']),
            'quality': r.get('quality', 0),
            'order': r.get('obtainOrder', 0),
            'icon': f"badge_{r['id']}.webp" if (ROOT / f"assets/codex/badges/badge_{r['id']}.webp").exists() else None,
        }
        for r in sorted(t['Badge'].values(), key=lambda x: (x.get('obtainOrder', 0), x['id']))
    ]

    fireworks = [
        {
            'id': r['id'],
            'item_id': r['itemKey'],
            'name': item_label(items, en, r['itemKey']),
            'duration_sec': r['duration'],
            'max_gifts': r['maxGiftNum'],
            'available_sec': r['availableTime'],
        }
        for r in sorted(t['Fireworks'].values(), key=lambda x: x['id'])
    ]

    formulas_tbl = t['Formula']
    formulas = []
    for fid, (title, summary, params) in FORMULA_ENGLISH.items():
        row = formulas_tbl.get(fid)
        if not row:
            continue
        formulas.append({
            'id': fid,
            'name': title,
            'summary': summary,
            'params': params,
            'expression': row['expression'],
        })

    # 3. ProfessionCardsPool summary by pool
    pools_raw = collections.defaultdict(list)
    for r in sorted(t['ProfessionCardsPool'].values(), key=lambda x: (-x['rate'], x['id'])):
        pools_raw[r['poolNo']].append(r)
    prof_pools = []
    for pno, plist in sorted(pools_raw.items()):
        tot = sum(x['rate'] for x in plist)
        entries = []
        for x in plist[:30]:
            rw = fmt_entries(x.get('reward'), items, en)
            entries.append({
                'id': x['id'],
                'item': rw[0] if rw else None,
                'weight': x['rate'],
                'pct': round(x['rate'] * 100.0 / tot, 4) if tot else 0.0,
            })
        prof_pools.append({
            'pool_no': pno,
            'entry_count': len(plist),
            'total_weight': tot,
            'top_entries': entries,
        })

    return {
        'source': SOURCE,
        'faq_guides': faq_guides,
        'cosmetics': cosmetics,
        'march_skins': march_skins,
        'badges': badges,
        'fireworks': fireworks,
        'formulas': formulas,
        'profession_card_pools': prof_pools,
    }


def main(src):
    src = src.resolve()
    for name in PINS['inputs']:
        checked(src / name)
    en = load_en(src)
    needed_lua = sorted(n[:-4] for n in PINS['inputs'] if n.endswith('.lua'))
    tables = {name: load_table(src, name) for name in needed_lua}

    data_dir = ROOT / 'data'
    write_json(data_dir / 'hero_outfits.json', build_hero_outfits(tables, en))
    write_json(data_dir / 'world_matchmaking.json', build_world_matchmaking(tables, en))
    write_json(data_dir / 'events_shops.json', build_events_shops(tables, en), compact=True)
    write_json(data_dir / 'pve_systems.json', build_pve_systems(tables, en), compact=True)
    write_json(data_dir / 'codex_systems.json', build_codex_systems(tables, en), compact=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('private_inputs', type=Path)
    args = parser.parse_args()
    main(args.private_inputs)
