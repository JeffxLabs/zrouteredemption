#!/usr/bin/env python3
"""Export selected illustrated-guide sprites and a schematic, never the source bundles.
Usage: ZR_TABLE_KEY=... uv run --with UnityPy==1.25.4 --with pycryptodome python tools/export_polar_gear.py /private/base_assets.apk
"""
import hashlib, json, os, sys, zipfile
from pathlib import Path
from collections import Counter
from PIL import Image
import UnityPy
from Crypto.Cipher import AES
from Crypto.Util.Padding import unpad
from client362 import SOURCE, nested, table
from lua54_tables import parse, restore, rows

ROOT = Path(__file__).resolve().parents[1]
ATLAS = {'UI_Icon': 'e8fec4f44e634bf0aa26b728e74245a9', 'UI_Main': '4f51720964ac9565848d0a88b5ba735e',
         'UI_Season':'50c1eb04fffb6fa830808e6a03eefb7f', 'UI_BuildingIcon':'a03e2d6c2102589e4b3d6de748f0ffc8'}
ART = {'UI_Icon': {'titanium':'Icon_Item_mutationcrystal','class-exp':'Icon_Item_Class_ClassEXP_S2','class-points':'Icon_Item_Class_ClassPoints_S2'},
       'UI_Main':{'recon':'Icon_UI_Main_Reconnaissance aircraft','crisis':'Main_btn_BehemothCrisis2'},
       'UI_Season':{'geographic-s2':'geographic_img_s2'},'UI_BuildingIcon':{'excavation':'Icon_Radar_Excavate1'}}

def main(apk):
    with apk.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=SOURCE['split_sha256']['base_assets.apk']: raise ValueError('Wrong assets APK')
    src=ROOT/'.i18n-src';items=table(src/'Item.lua','Item');equip=json.loads((ROOT/'data/equipment.json').read_text())['equipment'];out=ROOT/'assets'
    for folder in ('season-2','gear'): (out/folder).mkdir(exist_ok=True)
    resources={c['item_id'] for e in equip for row in [{'costs':e['manufacturing_costs']},*e['strengthen_levels'],*e['promotion_levels']] for c in row['costs'] if c.get('item_id')}
    gear={str(e['id']):items[e['item_id']]['icon'] for e in equip};gear.update({k:items[k]['icon'] for k in sorted(resources)})
    receipt={'catalog':SOURCE['catalog_version'],'sprites':{},'tables':{}}
    with zipfile.ZipFile(apk) as z:
        def raw_bundle(guid):
            raw=z.read('assets/BuiltinFiles/P1/'+guid+'.bundle');assert hashlib.md5(raw).hexdigest()==guid
            return raw.translate(bytes(x^16 for x in range(256)))
        def env(guid): return UnityPy.load(raw_bundle(guid))
        for atlas,guid in ATLAS.items():
            deps = ('22cbc4b2262aa4658d14f26c83095ef2 d63136040aab5dc2d35034c87d9f7e4e 572d23209ec94c0355d975df6cbddd9e 164828ff3f19a0b3d28e57b23559d983 9ee0a317636ce4e3b38f8287a4f8f5f7 180bc9e50ae94c164b42d966fd5f978e 39977be024a602a161649a02bf5baf2a 8d2e00b2e747b6a17bcece85a08fdf42 a6a4edf3a8ed17fa070a231190e3fe35'.split() if atlas=='UI_Icon' else [])
            if atlas=='UI_Main': deps='86535260ad9c432737fef847e025ce88 d0d89e52ba947bb36f8e5150a03727fe d1571d2c882bd09d55f54dedaa9393ce 097852730d0bfe3ec1bc37f8f5e8d2cb b76bafdd63b96c15d11204032867ac78 d8542f5d47916dddaaa684faee57ebaa 12a2456af26a336a5c5eaf6eecb0cb78 a0f548c21cbe01663d44fb2cf2f77bdc bb709f19186ebffea999888cba89a446 1bad978002684631880eac4aa9529894'.split()
            bundle=UnityPy.load(*map(raw_bundle,[guid,*deps]));at=next(o.read() for o in bundle.objects if o.type.name=='SpriteAtlas' and o.peek_name()==atlas)
            sprites=dict(zip(at.m_PackedSpriteNamesToIndex,at.m_PackedSprites,strict=True))
            for alias,sprite in (ART[atlas] | (gear if atlas=='UI_Icon' else {})).items():
                folder='gear' if alias in gear else 'season-2';path=out/folder/(alias+'.webp')
                obj=sprites[sprite].read(); assert obj.m_Name==sprite
                img=obj.image.convert('RGBA');img.save(path,'WEBP',lossless=True,exact=True)
                assert Image.open(path).convert('RGBA').tobytes()==img.tobytes()
                receipt['sprites'][str(path.relative_to(ROOT))]={'atlas':atlas,'bundle':guid,'sprite':sprite,'size':img.size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
        def config(name,guid):
            e=env(guid);o=next(o for o in e.objects if o.type.name=='TextAsset' and o.peek_name()==name+'.lua');data=o.read().m_Script.encode('utf-8','surrogateescape')
            if not data.startswith(b'\x1bLua'):data=unpad(AES.new(os.environ['ZR_TABLE_KEY'].encode(),AES.MODE_ECB).decrypt(data),16)
            receipt['tables'][name]={'bundle':guid,'sha256':hashlib.sha256(data).hexdigest()}
            return rows(parse(restore(data))[name])
        birth=config('WorldPlayerBirthS2','b6ad1f260b5e8385890d2a73bba6ed7c');draw_map(birth,out/'season-2/birth-grid.svg')
        receipt['promotion_center_level']=int(config('Parameter','78ff48093c6b5ef9b21184e3c14d0125')['equip_promotion_need_buildinglv']['value'])
    (ROOT/'data/polar-gear-provenance.json').write_text(json.dumps(receipt,indent=2)+'\n')

def draw_map(birth,path):
    colors=['#80e3ef','#63b6f6','#ab98fb','#f3ad77','#ffdd8a'];parts=[];seen=set();groups=Counter()
    for key,v in sorted(birth.items()):
        a=nested(v['allianceBirth']);level=v['level'];assert len(a)%2==0 and 1<=level<=5;groups[level]+=1
        coords=list(zip(a[::2],a[1::2]));parts.append(f'<g fill="{colors[level-1]}"><title>Group {key} · level {level} · {len(coords)} positions</title>')
        for x,y in coords:
            assert (x,y) not in seen and 0<=x<=1000 and 0<=y<=1000;seen.add((x,y))
            parts.append(f'<circle cx="{x}" cy="{1000-y}" r="7"/>')
        parts.append('</g>')
    assert len(seen)==400 and groups=={1:24,2:14,3:10,4:6,5:2}
    path.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" role="img" aria-label="400 configured alliance positions in 56 groups, colored by configuration level"><defs><pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#25435c" stroke-width="2"/></pattern></defs><rect width="1000" height="1000" fill="#0c1e30"/><rect width="1000" height="1000" fill="url(#grid)"/>'+''.join(parts)+'</svg>\n')

if __name__=='__main__': main(Path(sys.argv[1]))
