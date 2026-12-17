"""Small display index for the gear planner. Costs always come from equipment.json."""
import json
from pathlib import Path
from client362 import checked, table
ROOT=Path(__file__).resolve().parents[1]

# Tag one verified signature skill per directory hero. Tags are tactical hints, not
# extracted multipliers; the scoring model documents its separate editorial weights.
FEATURED = {
    'attack': ['Caliber Modification','High Pressure Air Pump','Disciple','Scout','Frankenstein','Box Breathing','Overload','War Machine','Torture Specialist','Mechanic','Actuary'],
    'anchor': ['Field Support','Battle Anthem','Venom Burst','Corrosive Venom Torrent','Heavy Armor','Sheriff','Magnetic Coil','Portable Sentry','Glaring Taunt'],
    'hunt': ['Treasure Hunter','Martial Arts Family','Professional Hunter'],
    'hunt-anchor': ['Roar','Cheer Captain','Zombie Hunter','Zombie Nemesis','Zombie Terminator'],
    'neutral': ['Survival Expert','Ion Shield'],
}

def member(h):
    tags = {skill:tag for tag,skills in FEATURED.items() for skill in skills}
    found = [(s,tags[s['name']]) for s in h['skills'] if s['name'] in tags]
    if len(found)!=1: raise ValueError('Review gear role and signature skill for '+h['display_name'])
    skill,tag=found[0]
    return {'id':h['id'],'name':h['display_name'],'role':h['role_short'],'quality':h['quality_name'],
            'stats':h['base_stats'],'head':h['head'],'family':h['text_source_id'],'counteredBy':h['countered_by'],
            'skill':skill['name'],'tag':tag}

def build(src):
    data=ROOT/'data';read=lambda n:json.loads((data/n).read_text());hero=read('heroes_directory.json');equipment=read('equipment.json')['equipment']
    items=table(src/'Item.lua','Item');en={r['id']:r['en'] for r in json.loads(checked(src/'lang_item_en.json'))['datas']}
    ids={c['item_id'] for e in equipment for row in [{'costs':e['manufacturing_costs']},*e['strengthen_levels'],*e['promotion_levels']] for c in row['costs'] if c.get('item_id')}
    types={b['type'] for e in equipment for row in e['strengthen_levels']+e['promotion_levels'] for b in row['benefits']+row['additional_benefits']}
    guide={'center':read('polar-gear-provenance.json')['promotion_center_level'],'materials':{k:en[items[k]['name']] for k in sorted(ids)},'percent':[b['id'] for b in read('progression.json')['benefits'] if b['id'] in types and b['parameter_type']==1],
           'heroes':[member(h) for h in hero]}
    (data/'gear-guide.json').write_text(json.dumps(guide,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':build(ROOT/'.i18n-src')
