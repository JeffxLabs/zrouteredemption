"""Refresh only the rank and preview text in the existing localized Season 1 cards."""
import html
import json
import re
from pathlib import Path
from build_page_i18n import page_languages
from client362 import checked, table, SOURCE
from simplified_chinese import simplify

ROOT = Path(__file__).resolve().parents[1]


def build(src):
    skills=table(src/'ProfessionSkill.lua','ProfessionSkill')
    ranks=table(src/'ProfessionSkillLevel.lua','ProfessionSkillLevel')
    cap=table(src/'SeasonProfessionInfo.lua','SeasonProfessionInfo')[1]['professionLevelMax']
    ids={k for k,v in skills.items() if v['validSeason'] in (0,1) and v['requireLevel']<=cap}
    rows={(r['skillID'],r['level']):r for r in ranks.values() if r['skillID'] in ids}
    templates={}
    keys={r['description'] for r in rows.values()}
    for code in ('en', *page_languages('season-1')):
        suffix='zh_tw' if code=='zh' else code
        locale=json.loads(checked(src/f'lang_hmi_{suffix}.json'))['datas']
        texts={r['id']:r[suffix] for r in locale if r['id'] in keys}
        if set(texts)!=keys: raise ValueError(f'Missing skill translations: {code}')
        if code=='zh': texts=dict(zip(texts,simplify(texts.values()),strict=True))
        templates[code]=texts

    def render(r,code):
        text=templates[code][r['description']]
        for i,value in enumerate(r['descriptionValue']): text=text.replace('{%d}'%i,value)
        if re.search(r'\{\d+\}',text): raise ValueError('Unfilled skill parameter')
        return ' '.join(re.sub(r'<[^>]+>','',text).split())

    path=ROOT/'season-1/skills/index.html'; dictionary=ROOT/'data/ui_i18n/season-1.json'
    doc=json.loads(dictionary.read_text());strings=doc['strings'];changed_keys=set();updates={};seen=set()
    def record(old, en, translations):
        old=html.unescape(old)
        if old!=en: changed_keys.add(old)
        if en in updates and updates[en]!=translations:raise ValueError('Conflicting translations: '+en)
        updates[en]=translations
        return html.escape(en)
    def replace_card(m):
        skill=int(m[1]);block=m[0]
        def replace_rank(v):
            key=(skill,int(v[1])); r=rows[key]
            if key in seen: raise ValueError('Duplicate skill/rank')
            seen.add(key);en=render(r,'en')
            return v[0][:v.start(2)-v.start()]+record(v[2],en,{c:render(r,c) for c in templates if c!='en'})+'</td>'
        block=re.sub(r'<th scope="row">(\d+)</th><td>(.*?)</td>',replace_rank,block,flags=re.S)
        first=rows[skill,1];full=render(first,'en');en=full.split(' Cooldown:',1)[0]
        return re.sub(r'(<span class="skill-preview">)(.*?)(</span>)',
            lambda v:v[1]+record(v[2],en,updates[full])+v[3],block,count=1,flags=re.S)
    page=re.sub(r'<details class="skill-card" id="skill-(\d+)">.*?</details>',replace_card,path.read_text(),flags=re.S)
    if seen!=set(rows):raise ValueError('Skill card coverage differs from client')
    for key in changed_keys-updates.keys():
        if html.escape(key) not in page and html.escape(key) not in (ROOT/'season-1/index.html').read_text():strings.pop(key,None)
    strings.update(updates)
    path.write_text(page);dictionary.write_text(json.dumps(doc,indent=2,ensure_ascii=False)+'\n')
    provenance=dictionary.with_name('season-1-provenance.json');p=json.loads(provenance.read_text())
    p['rank_refresh']={'source':SOURCE['catalog_version'],'build':SOURCE['version_code'],'skills':len(ids),'rank_rows':len(seen),
                       'inputs':'../build-362-sources.json','scope':'Rank descriptions and previews, including all ten non-English locales. Original glossary and artwork provenance retained.'}
    provenance.write_text(json.dumps(p,indent=2,ensure_ascii=False)+'\n')
    print('Season 1:',len(ids),'skills,',len(seen),'ranks,',len(templates),'languages')
