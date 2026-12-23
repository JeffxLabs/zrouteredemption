#!/usr/bin/env python3
"""Build expanded build-362 JSON datasets from private, SHA-pinned TextAsset payloads."""
import argparse
import collections
import hashlib
import json
import re
from pathlib import Path
from lua54_tables import parse, restore, rows

ROOT = Path(__file__).resolve().parents[1]
PINS = json.loads((ROOT / 'data/build-362-expanded-sources.json').read_text())
SOURCE = PINS['source']
TAG_RE = re.compile(r'</?(?:color|link|u|b|i|size)\b[^>]*>', re.I)
ROMAN_MAP = {
    '\u2160': 'I', '\u2161': 'II', '\u2162': 'III', '\u2163': 'IV', '\u2164': 'V',
    '\u2165': 'VI', '\u2166': 'VII', '\u2167': 'VIII', '\u2168': 'IX', '\u2169': 'X',
}
ROMAN_RE = re.compile(r'[\u2160-\u2169]')


def clean_text(value):
    if value is None:
        return ''
    text = TAG_RE.sub('', str(value))
    text = ROMAN_RE.sub(lambda m: f' {ROMAN_MAP[m.group(0)]}', text)
    return re.sub(r'\s+', ' ', text).strip()


def format_params(template, params):
    text = clean_text(template)
    if not params:
        return text
    if isinstance(params, dict):
        items = [params[k] for k in sorted(params, key=lambda x: int(x) if str(x).isdigit() else str(x))]
    elif isinstance(params, list):
        items = params
    else:
        items = [params]
    for idx, val in enumerate(items):
        sval = clean_text(val)
        token = f'{{{idx}}}'
        # Avoid double %% when client param already includes '%' before '%'.
        if sval.endswith('%') and f'{token}%' in text:
            text = text.replace(f'{token}%', sval)
        else:
            text = text.replace(token, sval)
    return text


def checked_bytes(path):
    pin = PINS['inputs'][path.name]
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != pin['sha256']:
        raise ValueError(f'Input does not match pinned build-362 hash: {path.name}')
    return data


def nested(v):
    if not isinstance(v, dict):
        return v
    if v and all(type(k) is int for k in v) and set(v) == set(range(1, len(v) + 1)):
        return [nested(v[i]) for i in range(1, len(v) + 1)]
    return {k: nested(x) for k, x in v.items()}


def load_table(src, name):
    raw = checked_bytes(src / f'{name}.lua')
    parsed = parse(restore(raw))
    if set(parsed) != {name}:
        raise ValueError(f'Unexpected config table in {name}.lua: {set(parsed)}')
    return {k: {field: nested(x) for field, x in row.items()} for k, row in rows(parsed[name]).items()}


def load_en(src):
    en = {}
    for name in sorted(PINS['inputs']):
        if name.startswith('lang_') and name.endswith('_en.json'):
            payload = json.loads(checked_bytes(src / name).decode('utf-8'))
            for row in payload.get('datas', []):
                en[str(row['id'])] = row['en']
    return en


def txt(en, key):
    if key is None or key == '':
        return ''
    s = str(key)
    return clean_text(en.get(s, s))


def write_json(path, obj, compact=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    if compact:
        path.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '\n')
    else:
        path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n')


def benefit_meta(db, en, bid):
    row = db.get(bid, {})
    ptype = row.get('paramType', 2)
    unit = '%' if ptype == 1 else 's' if ptype == 3 else ''
    return {
        'id': bid,
        'name': txt(en, row.get('name', '')) or f'Benefit {bid}',
        'param_type': ptype,
        'unit': unit,
    }


def as_list(v):
    if isinstance(v, list):
        return v
    if isinstance(v, dict):
        return [v[k] for k in sorted(v, key=lambda x: int(x) if str(x).isdigit() else str(x))]
    return []


def norm_benefit_map(entries):
    out = []
    for b in as_list(entries):
        if not isinstance(b, dict):
            continue
        out.append({'type': int(b['Type']), 'value': round(float(b['Value']), 6)})
    return out


def sum_benefits(entries):
    totals = collections.OrderedDict()
    for b in as_list(entries):
        if not isinstance(b, dict):
            continue
        t = int(b['Type'])
        totals[t] = round(totals.get(t, 0.0) + float(b['Value']), 6)
    return [[t, v] for t, v in totals.items()]


def item_name(items_tbl, en, item_id):
    row = items_tbl.get(item_id, {})
    return txt(en, row.get('name', item_id))


def resolve_rewards(rewards_raw, items_tbl, en):
    out = []
    for r in as_list(rewards_raw):
        if not isinstance(r, dict):
            continue
        rid = r.get('id') or f"res_{r.get('type')}"
        rname = item_name(items_tbl, en, r['id']) if r.get('id') else {1: 'Food', 2: 'Metal', 3: 'Oil', 4: 'Diamonds'}.get(r.get('type'), f"Resource {r.get('type')}")
        out.append({'id': str(rid), 'name': rname, 'count': r.get('count', 0)})
    return out


def build_season_tables(t, en):
    sabl = sorted(t['SeasonAllianceBuildingLevel'].values(), key=lambda r: (r['buildingId'], r['level']))
    furnace_rows = []
    secondary = []
    for r in sabl:
        row = {
            'level': r['level'],
            'rare_soil': r['rareSoil'],
            'coal_max': r['coalMax'],
            'burn_speed': r['burnSpeed'],
            'overload_speed': r.get('overloadSpeed', 0),
            'burn_temp': r.get('burnTemperature', r.get('burnTemoerature')),
            'overload_temp': r.get('overloadTemperature', r.get('overloadTemoerature')),
            'health': r['health'],
            'range': r['range'],
            'alliance_reward_id': r['allianceReward'] or None,
            'alliance_reward_name': item_name(t['Item'], en, r['allianceReward']) if r['allianceReward'] else None,
            'alliance_reward_num': r['allianceRewardNum'],
        }
        if r['buildingId'] == 201:
            furnace_rows.append(row)
        else:
            secondary.append({'building_id': r['buildingId'], **row})

    vr = [
        {
            'resistance_pct': r['virusResistancePlayer'],
            'player_damage_pct': round(r['playDamagePercent'] * 100),
            'monster_damage_pct': round(r['mosterDamagePercent'] * 100),
        }
        for r in sorted(t['VirusResistanceLowDamage'].values(), key=lambda r: r['virusResistancePlayer'])
    ]

    layers = []
    for r in sorted(t['SeasonVirusLayer'].values(), key=lambda r: r['id']):
        bens = []
        for b in norm_benefit_map(r['benefit']):
            meta = benefit_meta(t['DefineBenefit'], en, b['type'])
            bens.append({**meta, 'value': b['value']})
        layers.append({
            'id': r['id'],
            'type': r['type'],
            'pre_num': r['preNum'],
            'num': r['num'],
            'title': txt(en, r['buttonTitle']),
            'description': format_params(txt(en, r['buttonDesc']), r['buttonDescPara']),
            'benefits': bens,
        })

    return {
        'source': SOURCE,
        's2_alliance_furnace': furnace_rows,
        's2_secondary_buildings': secondary,
        's1_virus_resistance': vr,
        's1_virus_layers': layers,
    }


def build_survivors(t, en):
    db = t['DefineBenefit']
    items_tbl = t['Item']
    blds = t['Building']
    by_cls_bld = collections.defaultdict(list)
    for b in blds.values():
        if b.get('classify') and not str(b.get('id', '')).startswith('100'):
            nm = txt(en, b['name'])
            if nm and nm not in by_cls_bld[b['classify']]:
                by_cls_bld[b['classify']].append(nm)

    by_group = collections.defaultdict(list)
    for r in t['WorkerStar'].values():
        by_group[r['group']].append(r)

    curves = {}
    curve_key_to_id = {}
    worker_group_to_curve = {}
    used_benefits = set()
    used_items = set()

    for grp, grp_rows in sorted(by_group.items()):
        grp_rows.sort(key=lambda x: x['star'])
        compact_rows = []
        for r in grp_rows:
            costs = {}
            for c in (r['cost'].values() if isinstance(r['cost'], dict) else (r['cost'] or [])):
                cid = str(c['id'])
                costs[cid] = costs.get(cid, 0) + int(c['count'])
                used_items.add(cid)
            bens = sum_benefits(r['benefit'])
            for btype, _ in bens:
                used_benefits.add(btype)
            compact_rows.append([
                r['star'],
                r['wholeStar'],
                r['ability'],
                costs,
                bens,
            ])
        sig = json.dumps(compact_rows, sort_keys=True)
        if sig not in curve_key_to_id:
            cid = f'c{len(curve_key_to_id) + 1}'
            curve_key_to_id[sig] = cid
            curves[cid] = compact_rows
        worker_group_to_curve[grp] = curve_key_to_id[sig]

    survivors = []
    posts_map = {}
    for r in sorted(t['Worker'].values(), key=lambda x: (x['sort'], x['id'])):
        cls = r['classify']
        post = txt(en, r['postName'])
        mid = str(r['medalId']) if r.get('medalId') else ''
        if mid:
            used_items.add(mid)
        cid = worker_group_to_curve[r['group']]
        survivors.append({
            'id': r['id'],
            'name': txt(en, r['workerName']),
            'post': post,
            'classify': cls,
            'quality': r['quality'],
            'curve_id': cid,
            'medal_id': mid or None,
            'medal_amount': r['medalAmount'],
            'auto_activate': bool(r['isAutoActivate']),
            'portrait': Path(r['workerBust']).stem + '.webp' if r.get('workerBust') else None,
        })
        p = posts_map.setdefault((cls, post), {
            'classify': cls,
            'post': post,
            'buildings': by_cls_bld.get(cls, ['Base'] if cls == 1 else []),
            'benefit_ids': set(),
            'count': 0,
        })
        p['count'] += 1
        for row in curves[cid]:
            for bt, bv in row[4]:
                if bv != 0:
                    p['benefit_ids'].add(bt)

    posts = []
    for (_, _), p in sorted(posts_map.items(), key=lambda kv: (kv[0][0], kv[0][1])):
        posts.append({
            'classify': p['classify'],
            'post': p['post'],
            'buildings': p['buildings'],
            'benefit_ids': sorted(p['benefit_ids']),
            'count': p['count'],
        })

    items_out = {iid: item_name(items_tbl, en, iid) for iid in sorted(used_items)}
    benefit_defs = {str(bid): benefit_meta(db, en, bid) for bid in sorted(used_benefits)}

    vip_radar = []
    for r in sorted(t['VipRadarWorkerInfo'].values(), key=lambda x: x['id']):
        chest_id = str(r['chest'])
        items_out[chest_id] = item_name(items_tbl, en, chest_id)
        vip_radar.append({
            'id': r['id'],
            'star': r['star'],
            'chest_id': chest_id,
            'chest_name': items_out[chest_id],
            'count': r['count'],
            'rewards': resolve_rewards(r['item'], items_tbl, en),
        })

    return {
        'source': SOURCE,
        'posts': posts,
        'benefit_defs': benefit_defs,
        'items': items_out,
        'curve_columns': ['star', 'whole_star', 'ability', 'costs', 'benefits'],
        'curves': curves,
        'survivors': survivors,
        'vip_radar_workers': vip_radar,
    }


def build_exclusive_honor(t, en):
    db = t['DefineBenefit']
    items_tbl = t['Item']
    heroes_dir = {h['id']: h for h in json.loads((ROOT / 'data/heroes_directory.json').read_text())}

    weapons = []
    for r in sorted(t['HeroExclusive'].values(), key=lambda x: x['id']):
        hid = r['heroID']
        hd = heroes_dir.get(hid, {})
        apps = []
        raw_apps = r['heroExclusiveGear'].values() if isinstance(r['heroExclusiveGear'], dict) else r['heroExclusiveGear']
        for a in raw_apps:
            apps.append({'level': a['Level'], 'appearance_id': a['Appearance']})
        unlocks = [int(v) for v in (r['exclusiveGearSkillUnlockLv'].values() if isinstance(r['exclusiveGearSkillUnlockLv'], dict) else r['exclusiveGearSkillUnlockLv'])]
        weapons.append({
            'id': r['id'],
            'hero_id': hid,
            'hero_name': hd.get('name', txt(en, t['HeroInfo'][hid]['name'])),
            'faction': hd.get('camp_name', ''),
            'role': hd.get('role_short', ''),
            'head': hd.get('head', f'../assets/heroes/heads/{hid}.webp'),
            'weapon_art': f'../assets/heroes/ui/weapon_{hid}.webp',
            'unlock_shards': r['exclusiveGearShardAmount'],
            'shard_id': r['exclusiveGearShardID'],
            'shard_name': item_name(items_tbl, en, r['exclusiveGearShardID']),
            'universal_shard_id': r['universalExclusiveGearShardID'],
            'universal_shard_name': item_name(items_tbl, en, r['universalExclusiveGearShardID']),
            'skill_unlock_levels': unlocks,
            'appearance_levels': apps,
            'exclusive_gear': hd.get('exclusive_gear', {}),
        })

    levels = []
    used_benefits = set()
    for r in sorted(t['HeroExclusiveGearLevel'].values(), key=lambda x: x['id']):
        bens = norm_benefit_map(r['levelBenefit'])
        for b in bens:
            used_benefits.add(b['type'])
        smax = r['skillMaxLevel']
        smax_val = max(smax.values()) if isinstance(smax, dict) else max(smax)
        levels.append({
            'level': r['id'],
            'consume_count': r['consumeCount'],
            'skill_max_level': smax_val,
            'benefits': bens,
        })

    strengthen_tracks = []
    for track_type in (1, 2, 3):
        track_rows = sorted([r for r in t['HeroExclusiveGearStrengthen'].values() if r['type'] == track_type], key=lambda x: x['level'])
        all_bid = norm_benefit_map(track_rows[0]['allBenefit'])[0]['type']
        used_benefits.add(all_bid)
        compact = []
        for r in track_rows:
            all_v = sum(b['value'] for b in norm_benefit_map(r['allBenefit']))
            per_v = sum(b['value'] for b in norm_benefit_map(r['personBenefit']))
            compact.append([r['level'], r['consumeCount'], r['needLevel1'], r['needLevel2'], r['needLevel3'], round(all_v, 4), round(per_v, 4)])
        strengthen_tracks.append({
            'type': track_type,
            'benefit_id': all_bid,
            'benefit_name': benefit_meta(db, en, all_bid)['name'],
            'rows': compact,
        })

    honor_rows = []
    for r in sorted(t['HonorWall'].values(), key=lambda x: x['heroLevel']):
        lb = norm_benefit_map(r['levelBenefit'])
        vals = [lb[0]['value'], lb[1]['value'], lb[2]['value']]
        honor_rows.append([r['heroLevel'], r['piece'], r['pieceExtra'], vals[0], vals[1], vals[2]])
    used_benefits.add(10002)

    return {
        'source': SOURCE,
        'benefit_defs': {str(bid): benefit_meta(db, en, bid) for bid in sorted(used_benefits)},
        'exclusive_weapons': weapons,
        'exclusive_levels': levels,
        'exclusive_strengthen': {
            'columns': ['level', 'consume_count', 'req_atk_lv', 'req_hp_lv', 'req_def_lv', 'all_heroes_value', 'owner_value'],
            'tracks': strengthen_tracks,
        },
        'honor_wall': {
            'quality_index': {'3': 'SR', '4': 'SSR', '5': 'UR'},
            'columns': ['level', 'piece', 'piece_extra', 'sr_hp', 'ssr_hp', 'ur_hp'],
            'rows': honor_rows,
        },
    }


def parse_cost_map(raw):
    out = {'food': 0, 'metal': 0, 'oil': 0}
    entries = raw.values() if isinstance(raw, dict) else (raw or [])
    for c in entries:
        t = c.get('type')
        cnt = int(c.get('count', 0))
        if t == 1:
            out['food'] += cnt
        elif t == 2:
            out['metal'] += cnt
        elif t == 3:
            out['oil'] += cnt
    return out


def build_base_systems(t, en):
    db = t['DefineBenefit']
    items_tbl = t['Item']
    ct = t['CollegeTech']

    # VS Day 5 training points (PointSource group 110004: 1383..1392 -> T1..T10)
    vs_train_pts = {}
    for ps in sorted(t['PointSource'].values(), key=lambda x: x['id']):
        if ps['groupId'] == 110004 and ps['id'] >= 1383:
            tier = ps['id'] - 1382
            vs_train_pts[tier] = ps['pointValue']

    soldiers = []
    for r in sorted([x for x in t['SoldierAttr'].values() if x['type'] == 1], key=lambda x: x['level']):
        tech_gate = None
        conds = r['condition'].values() if isinstance(r['condition'], dict) else (r['condition'] or [])
        for c in conds:
            if c.get('id') == 20201 and str(c.get('param1', '')).isdigit():
                tid = int(c['param1'])
                tech_gate = {'tech_id': tid, 'name': txt(en, ct.get(tid, {}).get('name', tid)), 'level': int(c.get('param2', 1))}
        stats = {}
        for b in (r['soldierBenefit'].values() if isinstance(r['soldierBenefit'], dict) else (r['soldierBenefit'] or [])):
            stats[b['Type']] = b['Value']
        soldiers.append({
            'id': r['id'],
            'level': r['level'],
            'name': txt(en, r['name']),
            'quality': r['quality'],
            'unlock_camp_level': r['unLockCampLevel'],
            'tech_gate': tech_gate,
            'power': r['ability'],
            'load': r['load'],
            'speed': r['speed'],
            'train_time_sec': r['soldierCostTime'],
            'heal_time_sec': r['hospitalCostTime'],
            'recruit': parse_cost_map(r['recruit']),
            'cure': parse_cost_map(r['cure']),
            'stats': {
                'atk': stats.get(10094, 0),
                'def': stats.get(10095, 0),
                'hp': stats.get(10093, 0),
                'morale': stats.get(10096, 0),
            },
            'vs_train_points': vs_train_pts.get(r['level'], 0),
            'icon': f"T{r['level']}.webp" if (ROOT / f"assets/troops/T{r['level']}.webp").exists() else None,
        })

    restraints = [
        {'src_type': r['srcType'], 'target_type': r['targetType'], 'factor': r['factor']}
        for r in sorted(t['SoldierRestraint'].values(), key=lambda x: x['id'])
    ]

    vip_levels = []
    prev_exp = 0
    for r in sorted(t['VipInfo'].values(), key=lambda x: x['id']):
        exp = r['exp']
        vip_levels.append({
            'level': r['id'],
            'exp': exp,
            'delta_exp': exp - prev_exp,
            'free_pack_name': txt(en, r['vipFreeGiftName']),
            'daily_rewards': resolve_rewards(r['reward'], items_tbl, en),
        })
        prev_exp = exp

    vip_privs = []
    for r in sorted(t['VipPrivilege'].values(), key=lambda x: (x['sort'], x['id'])):
        vip_privs.append({
            'id': r['id'],
            'name': txt(en, r['desc']),
            'special': bool(r['specialPrivilege']),
            'start_vip_lv': r['startVipLv'],
            'values': [r[f'vip{i}'] for i in range(1, 19)],
        })

    vip_login = [{'day': r['id'], 'points': r['points']} for r in sorted(t['VipLogin'].values(), key=lambda x: x['id'])]

    buy_by_id = {r['id']: r for r in t['DecorateBuy'].values()}
    deco_by_bld = collections.defaultdict(list)
    for r in t['DecorateUpgrade'].values():
        deco_by_bld[r['buildingId']].append(r)

    deco_benefits = set()
    decorations = []
    for bid in sorted(deco_by_bld):
        lv_rows = sorted(deco_by_bld[bid], key=lambda x: (x['level'], x['star'], x['id']))
        b_row = t['Building'].get(bid, {})
        buy_row = buy_by_id.get(bid)
        levels_out = []
        for r in lv_rows:
            bens = norm_benefit_map(r.get('funcBenefit', r.get('benefit')))
            ebens = norm_benefit_map(r.get('extraFuncBenefit', r.get('extrabenefit')))
            for b in bens + ebens:
                deco_benefits.add(b['type'])
            levels_out.append({
                'level': r['level'],
                'star': r['star'],
                'cost': r['cost'],
                'benefits': bens,
                'extra_benefits': ebens,
            })
        decorations.append({
            'id': bid,
            'name': txt(en, b_row.get('name', bid)),
            'quality': lv_rows[0]['quality'],
            'buy_price': buy_row['price'] if buy_row else None,
            'icon': f"deco_{bid}.webp" if (ROOT / f"assets/troops/deco_{bid}.webp").exists() else None,
            'levels': levels_out,
        })

    return {
        'source': SOURCE,
        'soldiers': {
            'tiers': soldiers,
            'restraints': restraints,
            'type_names': {'1': 'Warrior', '2': 'Tactical', '3': 'Assault'},
            'note': 'Playable camp tiers use SoldierAttr type=1 (1001–1010). Type=5 rows mirror non-camp entries without combat benefit tuples.',
        },
        'vip': {
            'levels': vip_levels,
            'privileges': vip_privs,
            'login_streak': vip_login,
        },
        'decorations': {
            'benefit_defs': {str(bid): benefit_meta(db, en, bid) for bid in sorted(deco_benefits)},
            'items': decorations,
        },
    }


def build_alliance_systems(t, en):
    db = t['DefineBenefit']
    items_tbl = t['Item']
    ct = t['CollegeTech']

    vs_benefits = {}
    for bid in (6001, 6002, 6003, 6004, 6005, 6006, 6007, 6008, 6009, 6010, 6011):
        if bid in db:
            vs_benefits[str(bid)] = benefit_meta(db, en, bid)

    at_by_id = t['ActivityTarget']
    ps_by_id = t['PointSource']
    ps_by_group = collections.defaultdict(list)
    for ps in sorted(ps_by_id.values(), key=lambda x: x['id']):
        if ps['groupId']:
            ps_by_group[ps['groupId']].append(ps)

    tr_by_cfg = collections.defaultdict(list)
    for tr in sorted(t['TargetReward'].values(), key=lambda x: (x.get('stage', 0), x['id'])):
        tr_by_cfg[tr['targetConfigID']].append(tr)

    stages_std = sorted([s for s in t['AllianceCompetitionStage'].values() if str(s['stageId']).startswith('57001')], key=lambda x: x['day'])
    stages_season = {s['day']: s for s in t['AllianceCompetitionStage'].values() if str(s['stageId']).startswith('58001')}

    days = []
    for s in stages_std:
        day = s['day']
        tid = int(str(s['stageId'])[:7])
        at = at_by_id[tid]
        s_sea = stages_season.get(day)
        at_sea = at_by_id[int(str(s_sea['stageId'])[:7])] if s_sea else None

        std_ids = as_list(at.get('pointSourceIds'))
        sea_ids = as_list(at_sea.get('pointSourceIds')) if at_sea else []
        extra_ids = [pid for pid in sea_ids if pid not in std_ids]
        grp_ids = as_list(at.get('pointSourceGroupIds'))

        def make_src(ps, season_only=False):
            bids = as_list(ps.get('benefitIds'))
            for b in bids:
                if b not in vs_benefits and b in db:
                    vs_benefits[str(b)] = benefit_meta(db, en, b)
            return {
                'id': ps['id'],
                'group_id': ps['groupId'],
                'points': ps['pointValue'],
                'text': format_params(txt(en, ps['pointSourceText'] or ps['pointSourceName']), ps.get('pointSourceTextPara')),
                'benefit_ids': bids,
                'season_only': season_only,
            }

        sources = [make_src(ps_by_id[pid], False) for pid in std_ids if pid in ps_by_id]
        for gid in grp_ids:
            for ps in ps_by_group.get(gid, []):
                sources.append(make_src(ps, False))
        for pid in extra_ids:
            if pid in ps_by_id:
                sources.append(make_src(ps_by_id[pid], True))

        def build_chests(target_id):
            rows = []
            for tr in tr_by_cfg.get(target_id, []):
                gate_id = None
                conds = tr.get('openCondition', {})
                for c in (conds.values() if isinstance(conds, dict) else (conds or [])):
                    if c.get('id') == 20201 and str(c.get('param1', '')).isdigit():
                        gate_id = int(c['param1'])
                rows.append({
                    'stage': tr['stage'],
                    'goal': tr['goalvalue1'],
                    'tech_gate_id': gate_id,
                    'tech_gate_name': txt(en, ct.get(gate_id, {}).get('name', '')) if gate_id else None,
                    'reward_worth': tr['rewardWorth'],
                    'rewards': resolve_rewards(tr['reward'], items_tbl, en),
                })
            return rows

        tid_sea = int(str(s_sea['stageId'])[:7]) if s_sea else None
        chests = build_chests(tid)
        season_chests = build_chests(tid_sea) if tid_sea else []

        title = txt(en, s.get('rightEntryName', ''))
        if day == 6 and title == 'Killed':
            title = 'Enemy Buster (Killed)'

        days.append({
            'day': day,
            'stage_id': s['stageId'],
            'title': title,
            'stage_points': s['stagePoints'],
            'day_rewards': resolve_rewards(s['reward'], items_tbl, en),
            'season_day_rewards': resolve_rewards(s_sea['reward'], items_tbl, en) if s_sea else [],
            'sources': sources,
            'chests': chests,
            'season_chests': season_chests,
        })

    weekly = []
    for r in sorted(t['AllianceCompetitionReward'].values(), key=lambda x: x['id']):
        weekly.append({
            'id': r['id'],
            'stage_id': r['stageId'],
            'score': r['score'],
            'title': txt(en, r['title_name']),
            'tips': format_params(txt(en, r['tips_des']), [f"{r['score']:,}"]),
            'rewards': resolve_rewards(r['reward'], items_tbl, en),
        })

    # Alliance Tech
    up_by_tech = collections.defaultdict(list)
    for r in t['UnionTechUpgrade'].values():
        up_by_tech[r['techId']].append(r)

    ut_benefits = set()
    techs_by_tree = collections.defaultdict(list)
    for r in t['UnionTech'].values():
        row_pos = [int(x) for x in str(r['pos']).split('_')] if '_' in str(r['pos']) else [0, r['row'], r['order']]
        levels = []
        for u in sorted(up_by_tech.get(r['id'], []), key=lambda x: x['techLevel']):
            bens = norm_benefit_map(u['benefit'])
            for b in bens:
                ut_benefits.add(b['type'])
            pre = []
            for p in (u['preTechs'].values() if isinstance(u['preTechs'], dict) else (u['preTechs'] or [])):
                pre.append({'tech_id': p.get('techId') or p.get('id'), 'level': p.get('techLevel') or p.get('level')})
        cost_list = as_list(u['cost'])
        levels.append({
            'level': u['techLevel'],
            'exp': u['exp'],
            'upgrade_time_sec': u['upgradeTime'],
            'open_level': u['openLevel'],
            'cost': cost_list[0]['count'] if cost_list else 0,
            'pre_techs': pre,
            'benefits': bens,
        })
        techs_by_tree[r['techType']].append({
            'id': r['id'],
            'name': txt(en, r['name']),
            'desc': txt(en, r['des']),
            'row': r['row'],
            'order': r['order'],
            'pos': row_pos,
            'max_level': r['maxLevel'],
            'levels': levels,
        })

    trees = []
    for tt in sorted(t['UnionTechType'].values(), key=lambda x: x['id']):
        tlist = sorted(techs_by_tree.get(tt['id'], []), key=lambda x: (x['row'], x['order'], x['id']))
        trees.append({
            'id': tt['id'],
            'name': txt(en, tt['name']),
            'techs': tlist,
        })

    gift_levels = [
        {
            'level': r['id'],
            'exp': r['exp'],
            'title': txt(en, r['title']),
            'desc': txt(en, r['des']),
        }
        for r in sorted(t['UnionGiftLevelCfg'].values(), key=lambda x: x['id'])
    ]
    gift_types = [
        {
            'id': r['id'],
            'name': txt(en, r['name']),
            'quality': r['quality'],
            'exp': r['exp'],
            'desc': txt(en, r['description']),
        }
        for r in sorted(t['UnionGiftCfg'].values(), key=lambda x: x['id'])
    ]

    return {
        'source': SOURCE,
        'vs_duel': {
            'parameters': {r['id']: r['value'] for r in t['AllianceCompetitionParameters'].values()},
            'benefit_defs': vs_benefits,
            'days': days,
            'weekly_rewards': weekly,
        },
        'alliance_tech': {
            'benefit_defs': {str(bid): benefit_meta(db, en, bid) for bid in sorted(ut_benefits)},
            'trees': trees,
        },
        'alliance_gifts': {
            'levels': gift_levels,
            'gift_types': gift_types,
        },
    }


def build_world_systems(t, en):
    db = t['DefineBenefit']
    items_tbl = t['Item']

    # Capitol titles & decrees
    cap_benefits = set()
    titles = []
    for r in sorted(t['ActivityTempleBattleTitle'].values(), key=lambda x: x['sort']):
        bens = norm_benefit_map(r['benefit'])
        for b in bens:
            cap_benefits.add(b['type'])
        titles.append({
            'id': r['id'],
            'name': txt(en, r['name']),
            'scope': 'Cross-State' if r['type'] == 1 else 'State',
            'is_king': bool(r['isKing']),
            'can_appoint': bool(r['appoint']),
            'can_grant': bool(r['grant']),
            'buff_desc': txt(en, r['buffDesc']),
            'benefits': bens,
            'icon': f"title_{r['id']}.webp" if (ROOT / f"assets/world/capitol/title_{r['id']}.webp").exists() else None,
        })

    decrees = []
    unlocalized = 0
    for r in sorted(t['ActivityTempleBattleKingDecree'].values(), key=lambda x: x['id']):
        nm = txt(en, r['name'])
        if nm.startswith('map_power_skill_name_'):
            unlocalized += 1
            continue
        decrees.append({
            'id': r['id'],
            'name': nm,
            'desc': format_params(txt(en, r['desc']), r['descParam']),
            'cooldown_sec': r['cdTime'],
            'duration_sec': r['lastTime'],
            'cost': r['cost'],
            'daily_count': r['count'],
            'occupy_count': r['occupyCount'],
            'icon': f"decree_{r['id']}.webp" if (ROOT / f"assets/world/capitol/decree_{r['id']}.webp").exists() else None,
        })

    # Mech Cities
    city_counts = collections.Counter((r['seasonTemplate'], r['level']) for r in t['MechCity'].values())
    reward_by_group = collections.defaultdict(list)
    for r in t['MechCityReward'].values():
        reward_by_group[r['groupId']].append(r)

    mech_levels = []
    for r in sorted(t['MechCityLevel'].values(), key=lambda x: (x['seasonTemplate'], x['level'])):
        mech_levels.append({
            'season_template': r['seasonTemplate'],
            'season_label': 'Season 1' if r['seasonTemplate'] == 1 else 'Pre-Season / Standard',
            'level': r['level'],
            'open_day': r['openDay'],
            'map_city_count': city_counts.get((r['seasonTemplate'], r['level']), 0),
            'total_alliance_cap': r['totalMechCityNum'],
            'recommend_power': r['recommendPower'],
            'declare_need_power': r['declareNeedPower'],
            'soldier_death_rate': r['soldierDeathRate'],
            'rally_limit': r['rallyLimit'],
            'first_power': r['PowerShow'],
            'alliance_reward_item': item_name(items_tbl, en, r['allianceRewardShowItem']) if r.get('allianceRewardShowItem') else None,
            'alliance_reward_count': r['AllianceRewardShow'],
            'cross_reward_count': r['crossAllianceRewardShow'],
        })

    map_summary = [
        {'season_template': tpl, 'level': lv, 'count': cnt}
        for (tpl, lv), cnt in sorted(city_counts.items())
    ]

    city_group_map = collections.defaultdict(list)
    for r in sorted(t['MechCity'].values(), key=lambda x: x['id']):
        cname = txt(en, r['name'])
        city_group_map[(r['seasonTemplate'], r['level'], cname, r['hp'])].append(r['id'])
    city_groups = []
    for (tpl, lv, cname, hp), ids in sorted(city_group_map.items()):
        nerfed_from = None
        if tpl == 1 and lv == 5 and hp == 450000:
            nerfed_from = 500000
        elif tpl == 1 and lv == 6 and hp == 500000:
            nerfed_from = 1000000
        city_groups.append({
            'season_template': tpl,
            'season_label': 'Season 1' if tpl == 1 else 'Pre-Season / Standard',
            'level': lv,
            'name': cname,
            'hp': hp,
            'is_stronghold': hp == 0,
            'count': len(ids),
            'nerfed_from_hp': nerfed_from,
            'sample_ids': ids[:6],
        })

    # Radar
    radar_levels = [
        {
            'level': r['id'],
            'need_task_count': r['needTaskCount'],
            'refresh_task_count': r['refreshTaskCount'],
            'storage_limit': r['storageLimit'],
            'show_task_count': r['showTaskCount'],
            'assist_limit': r['assistLimit'],
            'basic_resource_eff': r['basicResourceEff'],
            'min_dist': r['taskMinDistance'],
            'max_dist': r['taskMaxDistance'],
        }
        for r in sorted(t['RadarLevel'].values(), key=lambda x: x['id'])
    ]
    radar_challenge = [
        {'challenge_level': r['id'], 'base_level': r['castleLevel']}
        for r in sorted(t['RadarChallengeLv'].values(), key=lambda x: x['id'])
    ]
    dig_rows = [
        {'pax': r['pax'], 'speed': r['speed']}
        for r in sorted(t['RadarDigSpeed'].values(), key=lambda x: x['pax'])
    ]
    rt_qual = collections.Counter(r['quality'] for r in t['RadarTask'].values())
    rt_assist = sum(1 for r in t['RadarTask'].values() if r.get('isAssist'))
    radar_summary = {
        'total_tasks': len(t['RadarTask']),
        'by_quality': {str(k): v for k, v in sorted(rt_qual.items())},
        'assistable_tasks': rt_assist,
    }

    # Recruitment Pools
    info_by_pool = collections.defaultdict(list)
    for r in t['NewCardsPoolInfo'].values():
        info_by_pool[r['poolNo']].append(r)

    heroes_info = t['HeroInfo']
    pools = []
    for p in sorted(t['NewCardsPool'].values(), key=lambda x: (x['sort'], x['id'])):
        normal_no = p['exhibitPool']
        pity_no = p['guaranteedDisplayPool']
        norm_rows = sorted(info_by_pool.get(normal_no, []), key=lambda x: (-x['rate'], x['id']))
        pity_rows = sorted(info_by_pool.get(pity_no, []), key=lambda x: (-x['rate'], x['id']))
        norm_total = sum(r['rate'] for r in norm_rows)
        pity_total = sum(r['rate'] for r in pity_rows)

        def fmt_drop(r, total):
            rw = as_list(r['reward'])[0]
            iid = str(rw['id']) if rw.get('id') else f"res_{rw.get('type')}"
            it = items_tbl.get(iid, {})
            return {
                'id': iid,
                'name': item_name(items_tbl, en, iid) if rw.get('id') else iid,
                'quality': it.get('quality', 0),
                'count': rw.get('count', 1),
                'weight': r['rate'],
                'pct': round(r['rate'] * 100.0 / total, 4) if total else 0.0,
                'is_new': bool(r['isNew']),
                'is_up': bool(r['isUp']),
            }

        featured = []
        raw_new = p.get('newHeroId') or {}
        for hid in (raw_new.values() if isinstance(raw_new, dict) else raw_new):
            h = heroes_info.get(hid)
            if h:
                featured.append({'hero_id': hid, 'name': txt(en, h['name'])})

        cost_item = ''
        raw_cost = p.get('cost') or {}
        for c in (raw_cost.values() if isinstance(raw_cost, dict) else raw_cost):
            cost_item = item_name(items_tbl, en, c.get('id', ''))
            break

        # For survivor pool (592 rows), summarize by quality/item + keep top/legendary rows so JSON stays fast
        norm_formatted = [fmt_drop(r, norm_total) for r in norm_rows]
        if len(norm_formatted) > 80:
            by_q = collections.Counter()
            by_q_pct = collections.defaultdict(float)
            for d in norm_formatted:
                by_q[d['quality']] += 1
                by_q_pct[d['quality']] += d['pct']
            drops_summary = [
                {'quality': q, 'entries': by_q[q], 'pct': round(by_q_pct[q], 4)}
                for q in sorted(by_q, reverse=True)
            ]
            # Keep non-quality-5 grouped? Keep tokens + quality>=4 full, summarize quality<=3
            norm_kept = [d for d in norm_formatted if d['quality'] >= 4 or 'token' in d['id'] or 'universal' in d['id']][:80]
        else:
            drops_summary = None
            norm_kept = norm_formatted

        stage_note = ''
        if p['id'] in (1, 2, 3):
            stage_note = f'Stage {p["id"]} ({p.get("switchId", "")})'
        elif p['id'] == 4:
            stage_note = 'Season 1 banner'
        elif p['id'] == 9:
            stage_note = 'Survivors pool'

        pools.append({
            'id': p['id'],
            'name': txt(en, p['name']),
            'stage_note': stage_note,
            'pity_first': p['guaranteeCountFirstCircle'],
            'pity_repeat': p['guaranteeCount'],
            'free_count': p['freeCount'],
            'free_cooldown_sec': p['freeTime'],
            'cost_item': cost_item,
            'featured_heroes': featured,
            'normal_pool_no': normal_no,
            'normal_total_weight': norm_total,
            'normal_entry_count': len(norm_rows),
            'normal_quality_summary': drops_summary,
            'normal_drops': norm_kept,
            'pity_pool_no': pity_no,
            'pity_total_weight': pity_total,
            'pity_drops': [fmt_drop(r, pity_total) for r in pity_rows],
        })

    return {
        'source': SOURCE,
        'capitol': {
            'benefit_defs': {str(bid): benefit_meta(db, en, bid) for bid in sorted(cap_benefits)},
            'titles': titles,
            'decrees': decrees,
            'unlocalized_decree_count': unlocalized,
        },
        'mech_cities': {
            'levels': mech_levels,
            'map_summary': map_summary,
            'city_groups': city_groups,
        },
        'radar': {
            'levels': radar_levels,
            'challenge_levels': radar_challenge,
            'dig_speed_formula': 'pax^2',
            'dig_speed_rows': dig_rows,
            'task_summary': radar_summary,
        },
        'recruitment': {
            'pools': pools,
        },
    }


def main(src):
    src = src.resolve()
    for name in PINS['inputs']:
        checked_bytes(src / name)
    en = load_en(src)
    needed_lua = sorted(n[:-4] for n in PINS['inputs'] if n.endswith('.lua'))
    tables = {name: load_table(src, name) for name in needed_lua}

    data_dir = ROOT / 'data'
    write_json(data_dir / 'season_tables.json', build_season_tables(tables, en))
    write_json(data_dir / 'survivors.json', build_survivors(tables, en), compact=True)
    write_json(data_dir / 'exclusive_honor.json', build_exclusive_honor(tables, en))
    write_json(data_dir / 'base_systems.json', build_base_systems(tables, en))
    write_json(data_dir / 'alliance_systems.json', build_alliance_systems(tables, en))
    write_json(data_dir / 'world_systems.json', build_world_systems(tables, en))
    print('Built all 6 expanded JSON datasets in', data_dir)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('private_inputs', type=Path)
    args = parser.parse_args()
    main(args.private_inputs)
