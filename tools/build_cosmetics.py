#!/usr/bin/env python3
"""Build the cosmetics gallery: every design, its bonuses and where the client says it comes from.

Usage: python3 tools/build_cosmetics.py ARCHIVE_DIR

Writes data/cosmetics.json and data/cosmetics_text/<lang>.json. Names, bonuses, shops and events use the
client's own wording; Simplified Chinese is converted from its Traditional text. Nothing is guessed:
a design without any source row in the tables is marked "none".
"""
import argparse
import json
import re
from collections import defaultdict
from pathlib import Path

from build_live_guide import clean
from build_post_launch_systems import as_list
from lua54_tables import parse, restore, rows
from simplified_chinese import mainland, simplify

ROOT = Path(__file__).resolve().parents[1]
SOURCE = json.loads((ROOT / 'data/post-launch-systems-sources.json').read_text())['source']
LANGS = ('en', 'fr', 'ru', 'tr', 'pl', 'es', 'pt', 'de', 'ko', 'ja', 'zh', 'th')
GROUPS = (  # id, MapSkinInfo type, client label key
    ('base', 1, 'decorate_function_page1'), ('march', 5, 'march_skin_text01'), ('frame', 7, 'decorate_function_page3'),
    ('plate', 2, 'decorate_function_page4'), ('bubble', 4, 'common_chatBubble_name'), ('effect', 3, 'decorate_function_page2'),
    ('relocate', 9, 'cityMigrationSkin_des01'), ('fighter', 6, 'benefit_channel_1502'),
)
OFFICES = range(3003, 3010)  # nameplates worn by the President and the ministers
STANDARD_HQ = (1, 6, 11, 16, 21, 26, 30)  # HQ level at which the free look changes
SKIN_SHOP = 'season_virus_tips133'  # "Skin Shop"; the shop row itself is only called "Skin"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_dir', type=Path)
    live = parser.parse_args().archive_dir / 'extracted-live'

    def plain(value):
        if not isinstance(value, dict):
            return value
        if all(type(k) is int for k in value) and set(value) == set(range(1, len(value) + 1)):
            return [plain(value[i]) for i in range(1, len(value) + 1)]
        return {k: plain(v) for k, v in value.items()}

    def table(name):
        parsed = parse(restore((live / 'Lua/Ability/Config' / f'{name}.lua').read_bytes()))
        return {k: plain(v) for k, v in rows(parsed.get(name) or next(iter(parsed.values()))).items()}

    text = {}
    for lang in LANGS:
        suffix, text[lang] = 'zh_tw' if lang == 'zh' else lang, {}
        for path in sorted((live / 'Json').glob(f'lang_*_{suffix}.json'), key=lambda p: ('hotUpdate' in p.name, p.name)):
            for row in json.loads(path.read_text())['datas']:
                if row.get(suffix):
                    text[lang][str(row['id'])] = row[suffix]
    used, custom = set(), {}

    def t(key):
        if key in custom:
            return key
        if key not in text['en']:
            raise KeyError(f'No English text for {key!r}')
        used.add(key)
        return key

    T = {n: table(n) for n in (
        'MapSkinInfo', 'MapSkinSkill', 'Item', 'ItemGetSource', 'GetSource', 'GoToTarget', 'ExchangeShop', 'ArenaActivityShop', 'CanChooseBoxItem',
        'LeaderBoard', 'AEArena', 'AEArenaSeasonReward', 'LeagueRankingReward', 'ChampionDuelTask', 'AllianceSeasonReward', 'DailyLoginBonusReward',
        'EmergencyGroupRewards', 'BattlePassReward', 'GiftBase', 'DoomsdayExpeditionReward', 'TargetReward', 'ConstructionLevelReward',
        'DefineBenefit', 'UavLevel', 'PlayerProfile', 'MapEmoji', 'HeroAppearance',
        'ActivityBase', 'ActivityDisplay', 'ChatBubbleColor')}
    T['ActivityDisplay'] = {r['id']: r for r in T['ActivityDisplay'].values()}
    items = {r['id']: r for r in T['Item'].values()}
    benefits = {int(r.get('id', k)): r for k, r in T['DefineBenefit'].items()}
    goto = {str(r['id']): r for r in T['GoToTarget'].values()}
    get_source = {r['id']: r for r in T['GetSource'].values()}
    item_source = {r['id']: r for r in T['ItemGetSource'].values()}
    shop_name = {r['typeID']: r['shopName'] for r in T['ArenaActivityShop'].values()}

    def grants(name, field):
        out = defaultdict(list)
        for row in T[name].values():
            for reward in as_list(row.get(field)):
                if isinstance(reward, dict) and reward.get('id'):
                    out[reward['id']].append(row)
        return out

    G = {name: grants(name, field) for name, field in (
        ('ExchangeShop', 'item'), ('CanChooseBoxItem', 'reward'), ('LeaderBoard', 'reward'), ('AEArenaSeasonReward', 'item'),
        ('LeagueRankingReward', 'reward'), ('ChampionDuelTask', 'reward'), ('AllianceSeasonReward', 'item'), ('DailyLoginBonusReward', 'reward'),
        ('EmergencyGroupRewards', 'reward'), ('GiftBase', 'item'), ('DoomsdayExpeditionReward', 'reward'), ('TargetReward', 'reward'),
        ('ConstructionLevelReward', 'constructionLevelReward'))}
    passes = defaultdict(list)
    for track in ('freeReward', 'chargeReward1', 'chargeReward2'):
        for item_id, found in grants_of(T['BattlePassReward'], track).items():
            passes[item_id] += [(track, r) for r in found]

    def official(item_id):
        """Names behind the client's own "Obtain More" button."""
        row = item_source.get(item_id)
        names = []
        for target in as_list((get_source.get(row['getSourceId']) or {}).get('gotoItem')) if row else []:
            key = (goto.get(str(target['id'])) or {}).get('name')
            if key in text['en'] and key not in names:
                names.append(key)
        return names

    def days(item_id):
        found = re.search(r'_(\d+)d$', item_id)
        return int(found[1]) if found else 0  # 0 = permanent

    def price(row):
        cost = as_list(row.get('price'))
        if not cost or not cost[0].get('count'):
            return None
        if not cost[0]['id']:
            raise ValueError(f'Unnamed currency in shop row {row["id"]}')
        return [t(items[cost[0]['id']]['name']), abs(cost[0]['count'])]

    def sources(unlock_ids):
        out, ranks = [], defaultdict(list)

        def add(entry):
            twin = next((e for e in out if e['k'] == 'shop' and entry['k'] == 'shop' and e['at'] == entry['at']), None)
            if twin and twin['cost'] and entry['cost'] and twin['cost'][0] == entry['cost'][0]:
                twin['cost'] = min(twin['cost'], entry['cost'])  # one shop, two rows for the same item
            elif entry not in out:
                out.append(entry)

        for item_id in unlock_ids:
            d, names = days(item_id), official(item_id)
            first = names[0] if names else None
            for r in sorted(G['ExchangeShop'][item_id], key=lambda r: r['id']):
                key = shop_name.get(r['shopType'])
                if r['shopType'] == 10001:
                    key = SKIN_SHOP
                elif key not in text['en']:  # generic "Roulette Exchange" rows have no name of their own
                    key = first
                add({'k': 'shop', 'at': t(key), 'cost': price(r), 'days': d})
            for r in G['CanChooseBoxItem'][item_id]:
                box = next(iter(G['ExchangeShop'][r['itemId']]), None)
                add({'k': 'box', 'at': t(items[r['itemId']]['name']), 'shop': t(shop_name[box['shopType']]) if box else None, 'cost': price(box) if box else None, 'days': d})
            for r in G['LeaderBoard'][item_id]:
                board = T['ActivityDisplay'].get((T['ActivityBase'].get(r['leaderBoardID']) or {}).get('displayID')) or {}
                key = board.get('name') if board.get('name') in text['en'] else first
                ranks[key or 'activity_upgrade_equipment_title'].append([r['minRanking'], r['maxRanking'], d])
            for r in G['AEArenaSeasonReward'][item_id]:
                ranks[first].append([r['minRank'], r['maxRank'], d])
            for r in G['LeagueRankingReward'][item_id]:
                ranks[('league', r['leaderBoardID'] // 100 % 10)].append([r['minRanking'], r['maxRanking'], d])
            for r in G['ChampionDuelTask'][item_id]:
                place = int(r['target'][0]['param1'])
                ranks['championduel'].append([place, place, d])
            tiers = sorted({(r['group'], r['lv']) for r in G['AllianceSeasonReward'][item_id]})
            for group, tier in tiers:
                add({'k': 'season', 'season': group // 10000, 'n': tier, 'days': d})
            for r in G['DailyLoginBonusReward'][item_id]:
                add({'k': 'day', 'at': t(first), 'n': r['daily'], 'days': d})
            for r in G['EmergencyGroupRewards'][item_id]:
                add({'k': 'points', 'at': t(first or 'AllianceDuel'), 'n': r['requiredScore'], 'days': d})
            for track, r in passes[item_id]:
                group = r['rewardGroupID']
                add({'k': 'pass', 'season': group - 1000000 if group in (1000001, 1000002) else 0, 'n': r['lv'], 'days': d})
            for r in G['GiftBase'][item_id]:
                add({'k': 'vip', 'n': int(r['giftName'].rsplit('_', 1)[1]), 'days': d} if r['giftType'] == 'vip_pack' else {'k': 'go', 'at': t(first), 'days': d})
            for r in G['DoomsdayExpeditionReward'][item_id]:
                add({'k': 'stage', 'at': t(first), 'n': int(r['desc'][0]['param']), 'days': d})
            for r in G['TargetReward'][item_id]:
                add({'k': 'topup', 'at': t(names[0]), 'n': r['goalvalue1'], 'days': d})
            for r in G['ConstructionLevelReward'][item_id]:
                add({'k': 'level', 'at': t('festival_event_name_6_12'), 'n': r['lv'], 'days': d})
            named = {e.get('at') for e in out} | set(ranks)
            english = {text['en'].get(n) for n in named if isinstance(n, str)}
            for key in names:
                if text['en'][key] not in english and not (len(out) and key == first and any(e['k'] in ('vip', 'shop') for e in out)):
                    add({'k': 'go', 'at': t(key), 'days': d})
        for at, rows_ in ranks.items():
            merged = []
            for low, high, d in sorted(rows_, key=lambda r: (r[0], -r[2] or -999)):
                if merged and merged[-1][2] == d and merged[-1][1] + 1 >= low:
                    merged[-1][1] = max(merged[-1][1], high)
                elif [low, high, d] not in merged:
                    merged.append([low, high, d])
            entry = {'k': 'rank', 'rows': merged}
            if isinstance(at, tuple):
                entry = {'k': 'league', 'division': at[1], 'n': max(r[1] for r in merged), 'days': max(r[2] for r in merged)}
            elif at == 'championduel':
                entry['k'] = 'duel'
            else:
                entry['at'] = t(at)
            out.append(entry)
        return out

    def bonus(entries):
        out = []
        for b in as_list(entries):
            if b.get('Type') and b.get('Value'):
                meta = benefits[int(b['Type'])]
                out.append([t(meta['name']), round(float(b['Value']), 6), 1 if int(meta.get('paramType', 2) or 2) == 1 else 0])
        return out

    def filled(key, params):
        """A client sentence with {0}, {1}… already filled in for every language."""
        name = f'{key}#{",".join(map(str, params))}'
        custom[name] = {lang: re.sub(r'\{(\d+)\}', lambda m: str(params[int(m[1])]), text[lang].get(key) or text['en'][key]) for lang in LANGS}
        return name

    out = {'source': SOURCE, 'groups': [], 'items': []}
    fighter_level = {}
    for r in sorted(T['UavLevel'].values(), key=lambda r: r['id']):
        fighter_level.setdefault(r.get('skinId'), r)
    for gid, kind, label in GROUPS:
        found = sorted((r for r in T['MapSkinInfo'].values() if r['type'] == kind), key=lambda r: (not r['autoOwn'], r['order'], r['id']))
        for r in found:
            unlock = [u['id'] for u in as_list(r['unlockItem'])]
            if r['autoOwn']:
                src = [{'k': 'default'}]
            elif r['id'] in OFFICES:
                src = [{'k': 'office'}]
            elif kind == 6:
                level = fighter_level[r['id']]
                src = [{'k': 'fighter', 'n': level.get('level') or level.get('lv')}]
            else:
                src = sources(unlock) or [{'k': 'none'}]
            item = {'id': r['id'], 'g': gid, 'name': t(r['name']), 'q': r['quality'], 'own': bonus(r['benefit']), 'use': bonus(r['useBenefit']), 'src': src}
            story = next((items[u]['description'] for u in unlock if items.get(u, {}).get('description') in text['en']), r['desc'])
            if kind != 6 and story in text['en'] and not re.match(r'(Use to|Activates|Grants|Unlocks|Upon use)', text['en'][story]):
                item['desc'] = t(story)
            extra = [t(x['Name']) if not x.get('DescPara') else filled(x['Desc'], x['DescPara']) for x in as_list(r['seasonEffect']) if x.get('Desc') in text['en'] or x.get('Name') in text['en']]
            if r['skill']:
                s = T['MapSkinSkill'][r['skill']]
                extra.append(filled(s['desc'], s['descPara']))
            if extra:
                item['extra'] = extra
            if kind == 4:
                item['ink'] = next((c['textColor1'] for c in T['ChatBubbleColor'].values() if c['id'] == r['id']), None)
            if r['name'] == 'building_castleEffect_none':
                continue
            out['items'].append(item)
        out['groups'].append({'id': gid, 'label': t(label)})

    out['hq'] = [{'level': n, 'art': f'hq_{n:02d}'} for n in STANDARD_HQ]
    out['portraits'] = [f"portrait_{r['id']}" for r in sorted(T['PlayerProfile'].values(), key=lambda r: r['sort']) if r['type'] == 1 and r['pic'].startswith('Icon_playerHead')]
    out['emotes'] = []
    for r in T['MapEmoji'].values():
        unlock = [u['id'] for u in as_list(r['unlockItem'])]
        name = r['name'] if r['name'] in text['en'] else next((items[u]['name'] for u in unlock if items.get(u, {}).get('name') in text['en']), None)
        if name:
            out['emotes'].append({'id': r['id'], 'name': t(name), 'src': (sources(unlock) or [{'k': 'none'}]) if unlock else [{'k': 'default'}]})
    outfits = json.loads((ROOT / 'data/hero_outfits.json').read_text())['configured_appearances']
    out['outfits'] = []
    for r in outfits:
        row = next(x for x in T['HeroAppearance'].values() if x['id'] == r['id'])
        unlock = [u['id'] for u in as_list(row.get('unlockItem'))]
        out['outfits'].append({'id': r['id'], 'hero': r['hero_name'], 'name': t(row['name']), 'art': r['art'], 'own': bonus(row.get('benefit')),
                               'src': sources(unlock) or [{'k': 'none'}] if unlock else [{'k': 'weapon'}]})

    names = json.dumps(out, ensure_ascii=False)
    if re.search(r'[\u3040-\u9fff]', names):
        raise ValueError('CJK text leaked into the structure file')
    (ROOT / 'data/cosmetics.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    folder = ROOT / 'data/cosmetics_text'
    folder.mkdir(exist_ok=True)
    for lang in LANGS:
        rows_ = {k: custom[k][lang] if k in custom else text[lang].get(k) or text['en'][k] for k in sorted(used | set(custom))}
        if lang == 'zh':
            rows_ = {k: mainland(v) for k, v in zip(rows_, simplify(rows_.values()))}
        (folder / f'{lang}.json').write_text(json.dumps({k: tidy(v) for k, v in rows_.items()}, ensure_ascii=False, separators=(',', ':')) + '\n')
    lost = [i['id'] for i in out['items'] if i['src'] == [{'k': 'none'}]]
    print(f"{len(out['items'])} designs, {len(out['emotes'])} emotes, {len(out['outfits'])} hero outfits, {len(used)} strings; no source row: {lost}")


def tidy(value):
    return re.sub(r'^(?:Emote|Emoji)\s*[-:]\s*', '', clean(value)).rstrip('+＋ ')


def grants_of(table, field):
    out = defaultdict(list)
    for row in table.values():
        for reward in as_list(row.get(field)):
            if isinstance(reward, dict) and reward.get('id'):
                out[reward['id']].append(row)
    return out


if __name__ == '__main__':
    main()
