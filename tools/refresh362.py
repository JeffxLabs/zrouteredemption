#!/usr/bin/env python3
"""Rebuild planner JSON from private, SHA-pinned build-362 TextAsset payloads."""
import argparse
import json
from pathlib import Path
import client362 as client
import extract_base as base
import extract_model as model

ROOT = Path(__file__).resolve().parents[1]


def build(src, out):
    src = src.resolve()
    # Fail before writing outputs if any calculator or required locale input is mixed.
    for name in client.PINS['inputs']:
        client.checked(src / name)
    langs = {t: json.loads((src / f'lang_{t}_en.json').read_text())['datas'] for t in ('base','building','benefit','item','hero')}
    names = {r['id']: r['en'] for rows in langs.values() for r in rows}
    tables = {k: client.table(src / (k+'.lua'), k) for k in model.SOURCES}
    bld = tables['Building']; levels = tables['BuildingLevel']; upgrades = tables['BuildingUpgrade']
    records = []
    for key, row in sorted(levels.items(), key=lambda pair:pair[1]['level']):
        if row['buildingId'] != base.BUILDING_ID or not row['level']:
            continue
        up = upgrades[key]; costs = {r['type']:r['count'] for r in up['cost']}
        if len(up['cost']) != 3 or set(costs) != {1,2,3} or up['specialCost']:
            raise ValueError('Unexpected Base cost: ' + str(key))
        gates = []
        for gate in row['precondition']:
            if gate['id'] not in (20103,20105):
                raise ValueError('Unexpected Base gate: ' + str(gate))
            buildings = [int(x) for x in gate['param1'].split(';')]
            gates.append({'condition_id':gate['id'],'match':'any' if gate['id']==20105 else 'all',
                          'buildings':[{'id':n,'name':names[bld[n]['name']]} for n in buildings],
                          'minimum_level':int(gate['param2'])})
        records.append({'target_level':row['level'],'base_time_seconds':up['time'],'base_time_human':base.human_time(up['time']),
                        'costs':dict(zip(('food','metal','oil'),[costs[i] for i in (1,2,3)])), 'prerequisites':gates})
    base.write_base({'source':client.SOURCE,'building':{'id':1001,'name':names[bld[1001]['name']],'max_level':bld[1001]['maxLv']},
                     'resource_types':{'1':'Food','2':'Metal','3':'Oil'},'upgrades':records}, out)
    receipts = {k:{**client.PINS['inputs'][k+'.lua'],'rows':len(t)} for k,t in tables.items()}
    # The original model joins scalar Lua tokens. Keep strings quoted (including
    # numeric-looking IDs) and pass nested resource, benefit and condition rows intact.
    def token(v):
        return v if isinstance(v,(list,dict)) else '_' if v is None else json.dumps(v,ensure_ascii=False)
    tokens = {k:{i:{f:token(v) for f,v in row.items()} for i,row in t.items()} for k,t in tables.items()}
    locale_hashes = {f'lang_{k}_en.json':client.PINS['inputs'][f'lang_{k}_en.json']['sha256'] for k in langs}
    model.generate(tokens,names,receipts,locale_hashes,client.SOURCE,out)


def site(src):
    from build_fighter_data import main as fighter
    from extract_hero_exp import main as exp
    from extract_research_layout import main as layout
    from extract_hero_skills import main as skills
    from build_research_data import main as research
    from build_heroes_directory import main as directory
    from build_hero_exp_i18n import main as exp_locales
    from build_page_i18n import main as pages
    data = ROOT / 'data'
    if not (ROOT/'.i18n-src').is_dir() or (ROOT/'.i18n-src').resolve() != src.resolve():
        raise ValueError('Point .i18n-src at the private, verified input folder before rebuilding the site')
    # Publish only curated hero/rules strings; do not copy full language files.
    hero_path = data/'lang_hero_en.json'
    selected = {r['id'] for r in json.loads(hero_path.read_text())['datas']}
    text = {r['id']:r['en'] for r in json.loads((src/'lang_hero_en.json').read_text())['datas']}
    rules_path = data/'lang_rules_en.json'; rules=json.loads(rules_path.read_text())
    rules['catalog'] = client.SOURCE['catalog_version']
    for key, spec in rules['strings'].items():
        if key in text and (spec['file']=='lang_hotUpdate_en.json' or spec['file']=='lang_hero_en.json'):
            spec['file']='lang_hero_en.json'; selected.add(key)
        lookup = {r['id']:r['en'] for r in json.loads((src/spec['file']).read_text())['datas']}
        spec['en'] = lookup[key]
    model.write_json(rules_path, rules)
    model.write_json(hero_path, {'datas':[{'id':k,'en':v} for k,v in text.items() if k in selected]})
    layout(src,src/'lang_building_en.json',src/'lang_benefit_en.json',data/'research_layout.json')
    skills(src,f'{hero_path},{rules_path}',data/'hero_skills.json')
    fighter(src); exp(src,src/'lang_item_en.json',data/'hero_exp.json')
    from refresh_season_skills import build as season_skills
    from render_base_guide import render
    from build_gear_guide import build as gear_guide
    research(); directory(); gear_guide(src); exp_locales(); season_skills(src); pages()
    render(data/'base-upgrades.json',data/'progression.json',ROOT/'docs/base-leveling-guide.svg')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('private_inputs',type=Path)
    p.add_argument('--out',type=Path,default=ROOT/'data',help='Core model output directory')
    p.add_argument('--site',action='store_true',help='Also rebuild browser data and locales')
    args=p.parse_args()
    if args.site and args.out.resolve() != ROOT/'data': p.error('--site requires the repository data directory')
    build(args.private_inputs,args.out)
    if args.site: site(args.private_inputs)
