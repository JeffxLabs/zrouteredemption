#!/usr/bin/env python3
"""Build the Season 2 field guide and What's New data from the pinned live catalog.

Usage: python3 tools/build_live_guide.py ARCHIVE_DIR

Writes data/live_guide.json (structure, art keys, rewards) and data/live_guide_text/<lang>.json
(the client's own wording in each language it ships). zh is the client's Traditional Chinese
converted to Simplified.
"""
import argparse
import json
import re
from pathlib import Path

from build_post_launch_systems import RESOURCE_NAMES, as_list
from lua54_tables import parse, restore, rows
from simplified_chinese import mainland, simplify

ROOT = Path(__file__).resolve().parents[1]
SOURCE = json.loads((ROOT / 'data/post-launch-systems-sources.json').read_text())['source']
LANGS = ('en', 'fr', 'ru', 'tr', 'pl', 'es', 'pt', 'de', 'ko', 'ja', 'zh', 'th')
TAG_RE = re.compile(r'</?(?:color|link|u|b|i|size)\b[^>]*>', re.I)
ROMAN = {0x2160 + i: r for i, r in enumerate(('I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'))}
S2_RULE_ACTIVITY = 1150010201
NEW_YEAR = (  # activity id, art key; the banner is the activity's own where the table names one
    (2000140101, 'ny-board'), (2000100101, 'ny-collect'), (2000050101, 'ny-street'),
    (2000120101, 'ny-letter'), (2000130101, 'ny-party'), (2000090101, 'ny-shop'), (2000070101, 'ny-treasure'),
)
NEW_YEAR_ITEMS = (
    'item_NewYear_lucky_coin', 'item_festival_exchangeCoin_7_huntBadge', 'item_newyear2027_monopoly_random',
    'item_newyear2027_monopoly_gold', 'item_newyear2027_monopoly_silver', 'item_newyear2027_monopoly_cupper',
    'item_headframe_NewYearsEve_permanent', 'item_nameplate_NewYearsEve_permanent',
    'item_chatbubble_NewYearsEve_permanent', 'item_newyear2027_monopoly_party',
)
# Named in the client text only: no item, model or stats row points at these yet.
NEW_YEAR_TEXT_ONLY = (
    'itemname_cityskin_globe_newyear2027', 'itemname_castleeffect_2027_new_year',
    'itemname_decor_newyear_wasteland_ferris_wheel', 'itemname_decor_newyear_new_year_number_sign',
    'itemname_decor_newyear_signal_fireworks_tower',
)


def clean(value):
    text = TAG_RE.sub('', str(value)).translate(ROMAN)
    text = re.sub(r'\{0\}\s*/\s*', '', text).replace('【', '[').replace('】', ']').replace('\u200b', '')
    return '\n'.join(' '.join(line.split()) for line in text.split('\n')).strip()


def icon(name):
    # Temperature_icon_* lives in S2_UI_HeatLevel, which the game has not downloaded yet.
    return name if name.startswith('Icon_Item_') else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_dir', type=Path)
    live = parser.parse_args().archive_dir / 'extracted-live'

    def table(name):
        parsed = parse(restore((live / 'Lua/Ability/Config' / f'{name}.lua').read_bytes()))
        return rows(parsed.get(name) or next(iter(parsed.values())))

    text = {}
    for lang in LANGS:
        text[lang] = {}
        suffix = 'zh_tw' if lang == 'zh' else lang
        # Hot-update rows replace the packaged string, so they load last.
        for path in sorted((live / 'Json').glob(f'lang_*_{suffix}.json'), key=lambda p: ('hotUpdate' in p.name, p.name)):
            for row in json.loads(path.read_text())['datas']:
                if row.get(suffix):
                    text[lang][str(row['id'])] = row[suffix]
        if lang == 'zh':
            text[lang] = {k: mainland(v) for k, v in zip(text[lang], simplify(text[lang].values()))}
    used = set()

    def t(key):
        if key not in text['en']:
            raise KeyError(f'No English text for {key}')
        used.add(key)
        return key

    items = table('Item')

    def rewards(entries):
        out = []
        for e in as_list(entries):
            if e['type'] == 99:
                row = items[e['id']]
                out.append({'id': e['id'], 't': t(row['name']), 'quality': row['quality'], 'count': e['count']})
            else:
                out.append({'id': f'res_{e["type"]}', 'name': RESOURCE_NAMES[e['type']], 'quality': 0, 'count': e['count']})
        return out

    countdown = [
        {'days_left': r['startStr'], 'name': t(r['name']), 'desc': t(r['desc']), 'task': t(r['taskDesc']),
         'art': f'countdown-{Path(r["icon"]).stem[-2:]}', 'rewards': rewards(r['item'])}
        for r in sorted(table('SeasonPreview').values(), key=lambda r: -r['startStr']) if r['group'] == 2
    ]
    rules = []
    for r in sorted(table('SeasonRule').values(), key=lambda r: r['id']):
        if r['activityId'] == S2_RULE_ACTIVITY:
            rules.append({'name': t(r['name']), 'desc': t(r['desc']), 'art': f'rule-{Path(r["pic"]).stem[-1]}', 'points': [
                {'icon': icon(r[f'iconname{i}']), 'title': t(r[f'icontitle{i}']), 'desc': t(r[f'icondes{i}'])}
                for i in range(1, 7) if r[f'icontitle{i}']]})
    manual = {side: [{'title': t(r['title']), 'desc': t(r['des'])}
                     for r in sorted(table('S2ColdManual').values(), key=lambda r: r['id']) if r['tab'] == tab]
              for tab, side in ((1, 'warm'), (2, 'cold'))}

    base, display = table('ActivityBase'), table('ActivityDisplay')
    events = []
    for activity, art in NEW_YEAR:
        row = display[base[activity]['displayID']]
        events.append({'id': activity, 'name': t(row['name']), 'rules': t(row['activityInstruction']),
                       'min_hq': base[activity]['openingBaseLv'], 'art': art})
    new_items = [{'id': i, 'name': t(items[i]['name']), 'desc': t(items[i]['description']),
                  'quality': items[i]['quality'], 'icon': items[i]['icon']} for i in NEW_YEAR_ITEMS]

    decoration = next(d for d in json.loads((ROOT / 'data/base_systems.json').read_text())['decorations']['items'] if d['id'] == 10050)
    conductor = items['item_decor_cryo_conductor']
    out = {
        'source': SOURCE,
        'season2': {'countdown': countdown, 'rules': rules, 'manual': manual},
        'new_year': {'events': events, 'items': new_items, 'text_only': [t(k) for k in NEW_YEAR_TEXT_ONLY]},
        'decoration': {'id': 10050, 'name': t(conductor['name']), 'desc': t(conductor['description']), 'levels': decoration['levels']},
    }
    (ROOT / 'data/live_guide.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    text_dir = ROOT / 'data/live_guide_text'
    text_dir.mkdir(exist_ok=True)
    for lang in LANGS:
        strings = {k: clean(text[lang][k]) for k in sorted(used) if text[lang].get(k)}
        (text_dir / f'{lang}.json').write_text(json.dumps(strings, ensure_ascii=False, separators=(',', ':')) + '\n')
        print(f'{lang}: {len(strings)}/{len(used)} strings')
    print(f'{len(countdown)} countdown days, {len(rules)} rule cards, {sum(map(len, manual.values()))} manual tips, {len(events)} New Year events')


if __name__ == '__main__':
    main()
