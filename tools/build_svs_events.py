#!/usr/bin/env python3
"""Build data/svs_events.json from verified V202612130146 SvS & event inputs."""
import argparse
import json
import re
from pathlib import Path

from lua54_tables import parse, restore, rows

ROOT = Path(__file__).resolve().parents[1]
PINS = json.loads((ROOT / 'data/svs-events-sources.json').read_text())
SOURCE = PINS['source']

TAG_RE = re.compile(r'</?(?:color|link|u|b|i|size)\b[^>]*>', re.I)
CJK_RE = re.compile(r'[\u4e00-\u9fff\u3400-\u4dbf]')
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

ARMS_RACE_STAGES = [
    {
        'id': 1,
        'name': 'Base Construction',
        'icon': 'armsrace-build.webp',
        'focus': 'Upgrade base buildings and consume construction speedups',
    },
    {
        'id': 2,
        'name': 'Tech Research',
        'icon': 'armsrace-science.webp',
        'focus': 'Complete Institute technologies and consume research speedups',
    },
    {
        'id': 3,
        'name': 'Train Soldiers',
        'icon': 'armsrace-soldiers.webp',
        'focus': 'Train T1-T10 troops and consume training speedups',
    },
    {
        'id': 4,
        'name': 'Hero Training',
        'icon': 'armsrace-hero.webp',
        'focus': 'Spend Hero EXP, recruit heroes, and raise hero levels',
    },
    {
        'id': 5,
        'name': 'Enhance Fighter',
        'icon': 'armsrace-disassemble.webp',
        'focus': 'Upgrade Sky Fighter modules, components, and chips',
    },
]

SECRET_QUALITY = {1: 'White', 2: 'Green', 3: 'Blue', 4: 'Purple', 5: 'Orange'}


def _clean_text(s):
    if not isinstance(s, str):
        return s
    s = TAG_RE.sub('', s)
    s = ROMAN_RE.sub(lambda m: ROMAN_MAP[m.group(0)], s)
    s = re.sub(r'[ \t]+', ' ', s)
    s = re.sub(r' *\n *', '\n', s).strip()
    return s


def _load_lang(inp_dir):
    lang = {}
    for p in sorted(inp_dir.glob('lang_*_en.json')):
        data = json.loads(p.read_text(encoding='utf-8'))
        for r in data.get('datas', []):
            lang[str(r['id'])] = str(r['en'])
    return lang


def _t(lang, key, default=''):
    val = lang.get(str(key), default)
    return _clean_text(val)


def _tbl(inp_dir, name):
    raw = (inp_dir / f'{name}.lua').read_bytes()
    parsed = parse(restore(raw))
    inner = parsed[name] if name in parsed else next(iter(parsed.values()))
    return rows(inner)


def _sort_dict(d):
    if not isinstance(d, dict):
        return d or []
    return [d[k] for k in sorted(d.keys(), key=lambda x: (isinstance(x, str), str(x) if isinstance(x, str) else x))]


def _resolve_rewards(raw_dict, items_tbl, lang):
    out = []
    if not isinstance(raw_dict, dict):
        return out
    for k in sorted(raw_dict.keys(), key=lambda x: int(x) if str(x).isdigit() else 999):
        r = raw_dict[k]
        if not isinstance(r, dict):
            continue
        rtype = int(r.get('type', 99) or 99)
        rid = str(r.get('id', '') or '')
        count = int(r.get('count', 0) or 0)
        if count <= 0:
            continue
        if rtype == 99 or (rtype == 12 and rid):
            item = items_tbl.get(rid, {})
            name = _t(lang, item.get('name', ''), '') or rid
            quality = int(item.get('quality', 0) or 0)
            out.append({'type': rtype, 'id': rid, 'name': name, 'quality': quality, 'count': count})
        else:
            name = RESOURCE_NAMES.get(rtype, f'Resource {rtype}')
            out.append({'type': rtype, 'id': f'res_{rtype}', 'name': name, 'quality': 0, 'count': count})
    return out


def _assert_clean(obj, path='root'):
    if isinstance(obj, str):
        assert not TAG_RE.search(obj), f'Rich tag leaked at {path}: {obj}'
        assert not re.search(r'\{\d+\}', obj), f'Placeholder leaked at {path}: {obj}'
        assert not ROMAN_RE.search(obj), f'Roman numeral leaked at {path}: {obj}'
        assert not CJK_RE.search(obj), f'CJK leaked at {path}: {obj}'
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            _assert_clean(v, f'{path}[{i}]')
    elif isinstance(obj, dict):
        for k, v in obj.items():
            _assert_clean(v, f'{path}.{k}')


def build_mad_vein(inp_dir, lang, items_tbl):
    stages_tbl = _tbl(inp_dir, 'VolcanoStage')
    res_tbl = _tbl(inp_dir, 'VolcanoResource')
    refresh_tbl = _tbl(inp_dir, 'VolcanoResourceRefresh')
    time_tbl = _tbl(inp_dir, 'VolcanoResourceTime')
    srv_tbl = _tbl(inp_dir, 'VolcanoServerGroup')
    act_tbl = _tbl(inp_dir, 'VolcanoActivityReward')
    rank_tbl = _tbl(inp_dir, 'VolcanoRankingReward')
    gte_tbl = _tbl(inp_dir, 'VolcanoGteItem')
    desc_tbl = _tbl(inp_dir, 'VolcanoSystemDesc')

    stages = [
        {'id': int(r['id']), 'name': _t(lang, r['name'], r['name']), 'duration_sec': int(r['openTime'])}
        for r in _sort_dict(stages_tbl)
    ]

    res_by_name = {r['name']: r for r in res_tbl.values()}
    sources = []
    for r in _sort_dict(gte_tbl):
        title_key = r['title']
        title = _t(lang, title_key, title_key)
        desc = _clean_text(lang.get(r['desc'], r['desc']))
        desc = re.sub(r'\{0\}', '', desc)
        res_row = res_by_name.get(title_key, {})
        sources.append({
            'id': int(r['id']),
            'title': title,
            'action': _t(lang, r['button'], title),
            'gather_per_sec': int(r['speed']),
            'finish_bonus': int(res_row.get('finishIncome', 0) or 0),
            'base_per_sec': int(r['speed2']) if int(r['id']) >= 3 else 0,
            'base_capacity': int(res_row.get('placeIncome', 0) or 0),
            'carry_slots': int(res_row.get('carryNum', 0) or 0),
            'requires_transport': bool(r.get('change')),
            'desc': desc,
        })

    rules = []
    for r in _sort_dict(desc_tbl):
        title = _t(lang, r['title'], r['title'])
        desc = lang.get(r['desc'], r['desc'])
        if int(r['id']) == 2:
            desc = (
                'Each contest opens across scheduled local and server time windows '
                'for 30 minutes per round. Earn as many Jutium Coins as possible; each '
                'round leaderboard tracks points earned in that round only.'
            )
        rules.append({
            'id': int(r['id']),
            'sheet': int(r['sheetId']),
            'title': title,
            'desc': _clean_text(desc),
        })

    waves = [
        {
            'id': int(r['id']),
            'battle_sec': int(r['battleTime']),
            'is_major_eruption': bool(r.get('clientShow')),
        }
        for r in _sort_dict(time_tbl)
    ]

    zones = [
        {
            'id': int(r['id']),
            'distance_min': int(r['distanceLower']),
            'distance_max': int(r['distanceUpper']),
            'show_num': int(r['showNum']),
        }
        for r in _sort_dict(refresh_tbl)
    ]

    chests_by_cfg = {}
    for r in sorted(act_tbl.values(), key=lambda x: (int(x['configID']), int(x['Score']))):
        cfg = str(r['configID'])
        chests_by_cfg.setdefault(cfg, []).append({
            'id': int(r['id']),
            'score': int(r['Score']),
            'quality': int(r['quality']),
            'value': int(r['Value']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        })

    ranking_by_cfg = {}
    for r in sorted(rank_tbl.values(), key=lambda x: (int(x['configID']), int(x['leaderBoradId']), int(x['minRanking']))):
        cfg = str(r['configID'])
        board = 'alliance' if int(r['leaderBoradId']) == 1001 else 'personal'
        ranking_by_cfg.setdefault(cfg, {'alliance': [], 'personal': []})[board].append({
            'id': int(r['id']),
            'min_rank': int(r['minRanking']),
            'max_rank': int(r['maxRanking']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        })

    return {
        'stages': stages,
        'sources': sources,
        'rules': rules,
        'waves': waves,
        'zones': zones,
        'activity_chests': chests_by_cfg,
        'ranking_rewards': ranking_by_cfg,
        'server_groups': sorted(int(k) for k in srv_tbl.keys()),
        'key_notes': [
            'Requires Base Lv.15 or higher to participate.',
            'Rally points and rallying are disabled inside the Mad Vein event area; shielded commanders cannot gather Raw Ore or Crystals.',
            'Unavailable during Expedition Frenzy; commanders inside and outside the event zone cannot attack each other.',
            'When your Base is breached, acquired Jutium Coins remain safe, though carried Raw Jutium Ores and Crystals may drop.',
        ],
    }


def build_capitol_and_warzone(inp_dir, lang, items_tbl):
    base_tbl = _tbl(inp_dir, 'ActivityTempleBattleBase')
    rule_tbl = _tbl(inp_dir, 'ActivityTempleBattleRule')
    build_tbl = _tbl(inp_dir, 'ActivityTempleBattleBuild')
    lv_tbl = _tbl(inp_dir, 'ActivityTempleBattleLv')
    tgt_tbl = _tbl(inp_dir, 'ActivityTempleBattleTargetReward')
    state_tbl = _tbl(inp_dir, 'ActivityTempleBattleStateReward')
    lb_tbl = _tbl(inp_dir, 'ActivityTempleBattleLeaderBoard')
    frenzy_tbl = _tbl(inp_dir, 'Warfrenzy')

    zc_grp = _tbl(inp_dir, 'ZoneContestRewardGroup')
    zc_score = _tbl(inp_dir, 'ZoneContestScore')
    zc_task = _tbl(inp_dir, 'ZoneContestTask')
    zc_rew = _tbl(inp_dir, 'ZoneContestReward')

    rt_boss = _tbl(inp_dir, 'RetakeTheWarZoneBoss')
    rt_buff = _tbl(inp_dir, 'RetakeTheWarZoneBuff')
    mon_tbl = _tbl(inp_dir, 'SlgMonsterInfo')

    buildings = []
    for r in _sort_dict(build_tbl):
        coord = r.get('coordinate') or {}
        buildings.append({
            'id': int(r['id']),
            'name': _t(lang, r['name'], r['name']),
            'type': int(r['type']),
            'level': int(r['level']),
            'x': int(coord.get(1, coord.get('1', 0)) or 0),
            'y': int(coord.get(2, coord.get('2', 0)) or 0),
        })

    occ_tiers = [
        {
            'id': int(r['id']),
            'name': _t(lang, r['name'], f'Tier {r["id"]}'),
            'min_point': int(r['minPoint']),
            'max_point': int(r['maxPoint']),
            'occupy0': int(r['occupy0']),
            'occupy1': int(r['occupy1']),
            'occupy2': int(r['occupy2']),
            'occupy3': int(r['occupy3']),
            'occupy_additional': int(r['occupyadditional']),
        }
        for r in _sort_dict(lv_tbl)
    ]

    rules = [
        {
            'id': int(r['id']),
            'type': 'Local Capitol' if int(r['type']) == 1 else 'Cross-State Invasion',
            'opening_base_lv': int(r['openingBaseLv']),
            'victory_minutes': int(r['victoryMinutes']),
        }
        for r in _sort_dict(rule_tbl)
    ]

    target_rewards = [
        {
            'id': int(r['id']),
            'stage': int(r['stage']),
            'goal': int(r['goal']),
            'desc': _t(lang, r['text1'], f'Stage {r["stage"]}'),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in _sort_dict(tgt_tbl)
    ]

    state_rewards = [
        {
            'id': int(r['id']),
            'name': _t(lang, r['name'], r['name']),
            'desc': _t(lang, r['desc'], ''),
            'send_amount': int(r['sendAmount']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in _sort_dict(state_tbl)
    ]

    lb_rewards = [
        {
            'id': int(r['id']),
            'leaderboard_id': int(r['leaderBoardID']),
            'min_rank': int(r['minRanking']),
            'max_rank': int(r['maxRanking']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in _sort_dict(lb_tbl)
    ]

    frenzy_row = next(iter(frenzy_tbl.values()))
    war_frenzy_sec = int(frenzy_row['time']) // 1000

    zc_scores = [
        {
            'id': int(r['id']),
            'type': int(r['type']),
            'score': int(r['score']),
            'desc': _t(lang, r['desc'], r['desc']),
        }
        for r in _sort_dict(zc_score)
    ]

    zc_tasks = [
        {
            'id': int(r['id']),
            'type': int(r['type']),
            'group': int(r['group']),
            'target': int(((r.get('target') or {}).get(1) or (r.get('target') or {}).get('1') or {}).get('param1', 0) or 0),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in _sort_dict(zc_task)
    ]

    zc_rewards = [
        {
            'id': int(r['id']),
            'group': int(r['group']),
            'type': int(r['type']),
            'rank': int(r['rank']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in _sort_dict(zc_rew)
    ]

    retake_bosses = []
    for r in _sort_dict(rt_boss):
        mid = int(r['monsterId'])
        mon = mon_tbl.get(mid, {})
        mname = _t(lang, mon.get('name', ''), f'Boss #{mid}')
        retake_bosses.append({
            'id': int(r['id']),
            'monster_id': mid,
            'name': mname,
            'lv': int(r['lv']),
            'max_march_time': int(r['maxMarchTime']),
            'benefit_desc': f"{_t(lang, r['benefitDes'], '')} +{round(float(r['benefitValue']) * 100, 1)}%",
        })

    retake_buffs = []
    for r in _sort_dict(rt_buff):
        bmap = r.get('benefit') or {}
        first_b = bmap.get(1) or bmap.get('1') or {}
        val = float(first_b.get('Value', 0) or 0)
        bdesc = lang.get(r['buffDesc'], r['buffDesc'])
        if '{0}' in bdesc:
            bdesc = bdesc.replace('{0}', f'{round(val * 100, 1)}%' if val < 10 else str(int(val)))
        retake_buffs.append({
            'id': int(r['id']),
            'name': _t(lang, r['name'], r['name']),
            'lv': int(r['lv']),
            'desc': _clean_text(bdesc),
        })

    return {
        'base_configs': len(base_tbl),
        'war_frenzy_sec': war_frenzy_sec,
        'buildings': buildings,
        'occupation_tiers': occ_tiers,
        'rules': rules,
        'target_rewards': target_rewards,
        'state_rewards': state_rewards,
        'leaderboard_rewards': lb_rewards,
        'clash_of_eight_nations': {
            'reward_groups': [
                {'id': int(r['id']), 'servers': r['server'], 'server_type': int(r['serverType'])}
                for r in _sort_dict(zc_grp)
            ],
            'scores': zc_scores,
            'tasks': zc_tasks,
            'rewards': zc_rewards,
        },
        'retake_warzone': {
            'bosses': retake_bosses,
            'buffs': retake_buffs,
        },
    }


def build_pandora(inp_dir, lang, items_tbl):
    fort_tbl = _tbl(inp_dir, 'ActivityMainlandFort')
    proto_tbl = _tbl(inp_dir, 'ActivityMainlandFortPrototype')
    oil_tbl = _tbl(inp_dir, 'ActivityMainlandOilWell')
    p_rew_tbl = _tbl(inp_dir, 'ActivityMainlandPlayerReward')
    u_rew_tbl = _tbl(inp_dir, 'ActivityMainlandUnionReward')
    param_tbl = _tbl(inp_dir, 'ActivityMainlandParameter')
    desc_tbl = _tbl(inp_dir, 'ActivityMainlandDescription')

    forts = []
    for r in _sort_dict(fort_tbl):
        pr = proto_tbl.get(r['type'], {})
        forts.append({
            'id': int(r['id']),
            'type': int(r['type']),
            'name': _t(lang, r['name'], f'Structure #{r["id"]}'),
            'x': int(r['x']),
            'y': int(r['y']),
            'is_special': bool(pr.get('isSpecial')),
            'shield_sec': int(pr.get('shieldTime', 0) or 0) // 1000,
            'player_per_sec': int(pr.get('playerIntegral', 0) or 0),
            'union_plunderable_per_sec': int(pr.get('unionIntegralCanPlunder', 0) or 0),
            'union_safe_per_sec': int(pr.get('unionIntegralCannotPlunder', 0) or 0),
        })

    player_rewards = [
        {
            'id': int(r['id']),
            'win': bool(r['win']),
            'min_score': int(r['minScore']),
            'max_score': int(r['maxScore']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in sorted(p_rew_tbl.values(), key=lambda x: (int(x['win']), int(x['minScore'])))
    ]

    union_rewards = [
        {
            'id': int(r['id']),
            'team_count': int(r['teamCount']),
            'win': bool(r['win']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in _sort_dict(u_rew_tbl)
    ]

    descriptions = [
        {
            'id': int(r['id']),
            'title': _t(lang, r['title'], ''),
            'desc': _clean_text(lang.get(r['description'], '')),
        }
        for r in _sort_dict(desc_tbl)
    ]

    params = {str(k): v.get('value') for k, v in param_tbl.items() if str(k) in (
        'mainland_add_targetMove_cd', 'mainland_speed_scale', 'mainland_battle_time'
    )}

    return {
        'forts': forts,
        'oil_wells_count': len(oil_tbl),
        'player_rewards': player_rewards,
        'union_rewards': union_rewards,
        'descriptions': descriptions,
        'parameters': params,
    }


def build_rust_city(inp_dir, lang, items_tbl):
    fort_tbl = _tbl(inp_dir, 'ActivitySquadBattleFort')
    proto_tbl = _tbl(inp_dir, 'ActivitySquadBattleFortPrototype')
    rank_tbl = _tbl(inp_dir, 'ActivitySquadBattleRankNew')
    p_rew_tbl = _tbl(inp_dir, 'ActivitySquadBattlePersonalReward')
    ach_tbl = _tbl(inp_dir, 'ActivitySquadBattlePersonalAchievement')
    param_tbl = _tbl(inp_dir, 'ActivitySquadBattleParameter')

    badge_art_map = {
        'Arena_5V5_Badge_MVP': 'rust-badge-mvp.webp',
        'Arena_5V5_Badge_SVP': 'rust-badge-svp.webp',
        'Arena_5V5_Badge_Red01': 'rust-badge-red1.webp',
        'Arena_5V5_Badge_Red02': 'rust-badge-red2.webp',
        'Arena_5V5_Badge_Red03': 'rust-badge-red3.webp',
        'Arena_5V5_Badge_Red04': 'rust-badge-red4.webp',
        'Arena_5V5_Badge_Purple01': 'rust-badge-purple1.webp',
        'Arena_5V5_Badge_Purple02': 'rust-badge-purple2.webp',
        'Arena_5V5_Badge_Purple03': 'rust-badge-purple3.webp',
        'Arena_5V5_Badge_Purple04': 'rust-badge-purple4.webp',
        'Arena_5V5_Badge_Blue01': 'rust-badge-blue1.webp',
        'Arena_5V5_Badge_Blue02': 'rust-badge-blue2.webp',
        'Arena_5V5_Badge_Blue03': 'rust-badge-blue3.webp',
        'Arena_5V5_Badge_Blue04': 'rust-badge-blue4.webp',
    }

    forts = []
    for r in _sort_dict(fort_tbl):
        pr = proto_tbl.get(r['type'], {})
        forts.append({
            'id': int(r['id']),
            'type': int(r['type']),
            'name': _t(lang, r['name'], f'Structure #{r["id"]}'),
            'x': int(r['x']),
            'y': int(r['y']),
            'shield_sec': int(pr.get('shieldTime', 0) or 0) // 1000,
            'union_plunderable': int(pr.get('unionIntegralCanPlunder', 0) or 0),
            'union_safe': int(pr.get('unionIntegralCannotPlunder', 0) or 0),
            'union_airdrop': int(pr.get('unionIntegralAirDrop', 0) or 0),
            'personal_defend': int(pr.get('personalIntegralDefend', 0) or 0),
            'personal_break': int(pr.get('personalIntegralBreak', 0) or 0),
            'personal_airdrop': int(pr.get('personalIntegralAirDrop', 0) or 0),
        })

    titles = []
    for r in _sort_dict(rank_tbl):
        stem = Path(str(r.get('icon', ''))).stem
        titles.append({
            'id': int(r['id']),
            'name': _t(lang, r['name'], stem),
            'point_threshold': int(r['point']),
            'badge_art': badge_art_map.get(stem, ''),
        })

    personal_rewards = []
    for r in _sort_dict(p_rew_tbl):
        nm = lang.get(r['name'], str(r['name']))
        nm = nm.replace('{0}', str(r['param'])).replace('{1}', str(r['param']))
        nm = re.sub(r'\s*\(\d+/\d+\)', '', nm).strip()
        personal_rewards.append({
            'id': int(r['id']),
            'param': int(r['param']),
            'desc': _clean_text(nm),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        })

    achievements = []
    for r in _sort_dict(ach_tbl):
        desc = lang.get(r['desc'], r['desc'])
        desc = re.sub(r'<color=\{0\}>', '', desc).replace('</color>', '')
        desc = desc.replace('{1}', f"{int(r['descParam']):,}")
        achievements.append({
            'id': int(r['id']),
            'name': _t(lang, r['name'], f'Medal #{r["id"]}'),
            'desc': _clean_text(desc),
            'target': int(r['param']),
        })

    min_lv = int((param_tbl.get('squad_battle_enroll_min_level') or {}).get('value', 15) or 15)

    return {
        'min_hq': min_lv,
        'forts': forts,
        'titles': titles,
        'personal_rewards': personal_rewards,
        'achievements': achievements,
    }


def build_gold_league(inp_dir, lang, items_tbl):
    gl_tbl = _tbl(inp_dir, 'AllianceGoldLeague')
    lrs_tbl = _tbl(inp_dir, 'LeagueRankSetting')
    tier_tbl = _tbl(inp_dir, 'LeagueTierRewards')
    lrew_tbl = _tbl(inp_dir, 'LeagueReward')
    rank_rew_tbl = _tbl(inp_dir, 'LeagueRankingReward')
    settle_tbl = _tbl(inp_dir, 'LeagueSettleRankingReward')

    rank_settings = [
        {
            'id': int(r['id']),
            'silver_up': int(r['silverUp']),
            'gold_up': int(r['goldUp']),
            'gold_down': int(r['goldDown']),
            'diamond_down': int(r['diamondDown']),
        }
        for r in _sort_dict(lrs_tbl)
    ]

    tier_rewards = [
        {
            'id': int(r['id']),
            'rewards': _resolve_rewards(r.get('rewardItem'), items_tbl, lang),
        }
        for r in _sort_dict(tier_tbl)
    ]

    by_board = {}
    for r in sorted(rank_rew_tbl.values(), key=lambda x: (int(x['leaderBoardID']), int(x['minRanking']))):
        bid = int(r['leaderBoardID'])
        by_board.setdefault(bid, []).append({
            'min_rank': int(r['minRanking']),
            'max_rank': int(r['maxRanking']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        })

    sample_lr = next(iter(lrew_tbl.values()))
    daily = {
        'silver': by_board.get(int(sample_lr['dailyRankSilverRewards']), []),
        'gold': by_board.get(int(sample_lr['dailyRankGoldRewards']), []),
        'diamond': by_board.get(int(sample_lr['dailyRankDiamondRewards']), []),
    }

    settlement = []
    for r in sorted(settle_tbl.values(), key=lambda x: (int(x['leaderBoardID']), int(x['minRanking']))):
        bid = int(r['leagueRankingLeaderBoardId'])
        tiers = by_board.get(bid, [])
        settlement.append({
            'league_id': int(r['leaderBoardID']),
            'min_rank': int(r['minRanking']),
            'max_rank': int(r['maxRanking']),
            'rewards': tiers[0]['rewards'] if tiers else [],
        })

    server_groups = []
    for r in _sort_dict(gl_tbl):
        srv = r.get('server') or {}
        if isinstance(srv, dict):
            slist = sorted(int(v) for v in srv.values())
        else:
            slist = sorted(int(x) for x in srv)
        server_groups.append({'id': int(r['id']), 'season': int(r['season']), 'servers': slist})

    return {
        'rank_settings': rank_settings,
        'tier_rewards': tier_rewards,
        'daily_ranking_rewards': daily,
        'settlement_rewards': settlement,
        'server_groups': server_groups,
    }


def build_champion_duel(inp_dir, lang, items_tbl):
    cd_tbl = _tbl(inp_dir, 'ChampionDuel')
    odds_tbl = _tbl(inp_dir, 'ChampionDuelOdds')
    range_tbl = _tbl(inp_dir, 'ChampionDuelMatchRange')
    task_tbl = _tbl(inp_dir, 'ChampionDuelTask')

    phases = [
        {'id': int(r['id']), 'name': _t(lang, r['stageName'], f'Phase {r["id"]}')}
        for r in _sort_dict(cd_tbl)
    ]

    odds = [
        {
            'id': int(r['id']),
            'phase': int(r['phase']),
            'day': int((r.get('day') or {}).get(1, (r.get('day') or {}).get('1', 1)) or 1),
            'power_diff_min': float(r['powerDiffMin']),
            'power_diff_max': float(r['powerDiffMax']),
            'odds': float(r['odds']),
        }
        for r in _sort_dict(odds_tbl)
    ]

    match_ranges = [
        {
            'id': int(r['id']),
            'level': int(r['level']),
            'min_ratio': float(r['minRatio']),
            'max_ratio': float(r['maxRatio']),
        }
        for r in _sort_dict(range_tbl)
    ]

    tasks = []
    for r in _sort_dict(task_tbl):
        t1 = (r.get('target') or {}).get(1) or (r.get('target') or {}).get('1') or {}
        p1 = str(t1.get('param1', '') or '')
        desc = lang.get(r['desc1'], r['desc1']).replace('{0}', p1)
        tasks.append({
            'id': int(r['id']),
            'phase': int(r['phase']),
            'season_template': int(r['seasonTemplate']),
            'desc': _clean_text(desc),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        })

    return {
        'phases': phases,
        'odds': odds,
        'match_ranges': match_ranges,
        'tasks': tasks,
        'rules_summary': [
            'Requires Base Lv.15+ across 16 matched Warzones.',
            'Battles use 3v3 Rally squads across Registration, Qualifiers, Group Stage, and Knockout Stage.',
            'Predictions award Gray Zone Vouchers and refund prediction currency if a prediction loses.',
        ],
    }


def build_recurring_modes(inp_dir, lang, items_tbl):
    ar_tbl = _tbl(inp_dir, 'ArmyRaceDailyReward')
    arena_tbl = _tbl(inp_dir, 'AEArena')
    arena_cost = _tbl(inp_dir, 'AEArenaCost')
    arena_cnt = _tbl(inp_dir, 'AEArenaBattleCountReward')
    arena_szn = _tbl(inp_dir, 'AEArenaSeasonReward')

    sc_base = _tbl(inp_dir, 'SeasonCampBase')
    sc_param = _tbl(inp_dir, 'SeasonCampParameter')
    bp_wave = _tbl(inp_dir, 'SeasonBloodPoolLegionWave')
    bp_rew = _tbl(inp_dir, 'SeasonBloodPoolLegionReward')

    ab_tbl = _tbl(inp_dir, 'AllianceBoss')
    ab_job = _tbl(inp_dir, 'AllianceBossJobBenefit')
    ab_ach = _tbl(inp_dir, 'AllianceBossAchievement')
    sec_tbl = _tbl(inp_dir, 'SecretTask')

    arms_race_chests = [
        {
            'id': int(r['id']),
            'stage': int(r['stage']),
            'daily_score': int(r['dailyScore']),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        }
        for r in _sort_dict(ar_tbl)
    ]

    arenas = [
        {
            'id': int(r['id']),
            'arena_type': int(r['arenaType']),
            'name': _t(lang, r['title'], f'Arena #{r["id"]}'),
            'enter_rank': int(r['enterRank']),
        }
        for r in _sort_dict(arena_tbl)
    ]

    arena_costs = [
        {
            'id': int(r['id']),
            'arena_id': int(r['arenaId']),
            'min_count': int(r['minCount']),
            'max_count': int(r['maxCount']),
            'diamonds': abs(int(((r.get('cost') or {}).get(1) or (r.get('cost') or {}).get('1') or {}).get('count', 0) or 0)),
        }
        for r in _sort_dict(arena_cost)
    ]

    arena_milestones = [
        {
            'id': int(r['id']),
            'arena_id': int(r['arenaId']),
            'count': int(r['count']),
            'rewards': _resolve_rewards(r.get('item'), items_tbl, lang),
        }
        for r in _sort_dict(arena_cnt)
    ]

    arena_seasons = [
        {
            'id': int(r['id']),
            'arena_id': int(r['arenaId']),
            'min_rank': int(r['minRank']),
            'max_rank': int(r['maxRank']),
            'rewards': _resolve_rewards(r.get('item'), items_tbl, lang),
        }
        for r in _sort_dict(arena_szn)[:24]
    ]

    s2_factions = [
        {'id': int(r['id']), 'season': int(r['season']), 'name': _t(lang, r['name'], r['name'])}
        for r in _sort_dict(sc_base)
    ]

    alliance_boss_levels = [
        {
            'id': int(r['id']),
            'lv': int(r['lv']),
            'name': _t(lang, r['monsterName'], f'Boss Lv.{r["lv"]}'),
            'next_lv_need_damage': int(r['nextLvNeedDamage']),
            'server_open_day': int(r['serverOpenDay']),
        }
        for r in _sort_dict(ab_tbl)
    ]

    alliance_boss_buffs = [
        {
            'id': int(r['id']),
            'rank_job': int(r['rankJob']),
            'bonus_pct': round(float(r['benefitValue']) * 100, 1),
        }
        for r in _sort_dict(ab_job)
    ]

    alliance_boss_achievements = []
    for r in _sort_dict(ab_ach):
        p1 = str((((r.get('target') or {}).get(1) or (r.get('target') or {}).get('1') or {}).get('param1', '') or ''))
        desc = lang.get(r['desc1'], r['desc1']).replace('{0}', p1)
        alliance_boss_achievements.append({
            'id': int(r['id']),
            'name': _t(lang, r['taskName'], f'Goal #{r["id"]}'),
            'desc': _clean_text(desc),
            'rewards': _resolve_rewards(r.get('reward'), items_tbl, lang),
        })

    secret_tasks = [
        {
            'id': int(r['id']),
            'type': int(r['type']),
            'secret_level': int(r['secretLevel']),
            'quality': int(r['quality']),
            'quality_label': SECRET_QUALITY.get(int(r['quality']), f'Q{r["quality"]}'),
            'grab_times': int(r['grabTimes']),
            'dispatch_sec': int(r['dispatchTime']),
            'hero_level': int(r['heroLevel']),
            'hero_level_count': int(r['heroLevelCount']),
            'hero_quality': int(r['heroQuality']),
            'hero_star': int(r['heroStar']),
        }
        for r in _sort_dict(sec_tbl)
    ]

    return {
        'arms_race': {
            'stages': ARMS_RACE_STAGES,
            'daily_chests': arms_race_chests,
        },
        'arena': {
            'modes': arenas,
            'ticket_costs': arena_costs,
            'battle_milestones': arena_milestones,
            'season_top_rewards': arena_seasons,
        },
        'season2_wars': {
            'factions': s2_factions,
            'exchange_max_num': int((sc_param.get('season_camp_exchange_max_num') or {}).get('value', 2) or 2),
            'replace_cd_sec': int((sc_param.get('season_camp_replace_cd') or {}).get('value', 86400) or 86400),
            'frostforge_wave_count': len(bp_wave),
            'frostforge_reward_count': len(bp_rew),
        },
        'alliance_boss': {
            'levels': alliance_boss_levels,
            'officer_buffs': alliance_boss_buffs,
            'achievements': alliance_boss_achievements,
        },
        'secret_tasks': secret_tasks,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('inputs_dir', type=Path)
    args = parser.parse_args()

    inp_dir = args.inputs_dir
    lang = _load_lang(inp_dir)
    items_tbl = _tbl(inp_dir, 'Item')

    payload = {
        'source': SOURCE,
        'mad_vein': build_mad_vein(inp_dir, lang, items_tbl),
        'capitol_and_warzone': build_capitol_and_warzone(inp_dir, lang, items_tbl),
        'pandora': build_pandora(inp_dir, lang, items_tbl),
        'rust_city': build_rust_city(inp_dir, lang, items_tbl),
        'gold_league': build_gold_league(inp_dir, lang, items_tbl),
        'champion_duel': build_champion_duel(inp_dir, lang, items_tbl),
        'recurring_modes': build_recurring_modes(inp_dir, lang, items_tbl),
    }

    _assert_clean(payload)
    out_path = ROOT / 'data/svs_events.json'
    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Wrote {out_path} ({out_path.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
