#!/usr/bin/env python3
"""Export post-launch WebP artwork and SHA-256 provenance from a verified local archive.

Usage:
  uv run --with UnityPy==1.25.4 --with Pillow python tools/export_post_launch_art.py /path/to/archive
"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image
import UnityPy

from lua54_tables import parse, restore, rows
from prepare_live_inputs import (
    XOR16,
    _find_manifest,
    _find_p1_root,
    _load_bundle_bytes,
    _open_apk_index,
    _parse_yoo_manifest,
)

ROOT = Path(__file__).resolve().parents[1]
SOURCES = json.loads((ROOT / 'data/build-362-sources.json').read_text())['source']

HERO_OUTFIT_SPRITES = {
    'monroe_skin01': 'UI_Sprite/Others/HeroCard/Pic_Hero_Monroe_Skin01_List.png',
    'arnold_skin01': 'UI_Sprite/Others/HeroCard/Pic_Hero_Arnold_Skin01_list.png',
    'monroe_weapons': 'UI_Sprite/Others/HeroCard/Pic_Hero_Monroe_Weapons_List.png',
    'leah_weapons': 'UI_Sprite/Others/HeroCard/Pic_Hero_Leah_Weapons_List.png',
    'yana_weapons': 'UI_Sprite/Others/HeroCard/Pic_Hero_Yana_Weapons_List.png',
    'arnold_weapons': 'UI_Sprite/Others/HeroCard/Pic_Hero_Arnold_Weapons_List.png',
    'bekka_weapons': 'UI_Sprite/Others/HeroCard/Pic_Hero_Bekka_Weapons_List.png',
    'victor_weapons': 'UI_Sprite/Others/HeroCard/Pic_Hero_Victor_Weapons_List.png',
}

WORLD_BANNERS = {
    'city-warfare': 'UI_Sprite/Others/CityWarfare/CityWarfare_banner_01.png',
    'radar-banner': 'UI_Sprite/Banner/Radar/Radar_Banner_Task.png',
}


def _load_table(extracted_dir, name):
    p = extracted_dir / 'Lua/Ability/Config' / f'{name}.lua'
    return rows(parse(restore(p.read_bytes()))[name])


def _resize(img, max_w=None, max_h=None):
    w, h = img.size
    scale = 1.0
    if max_w and w > max_w:
        scale = min(scale, max_w / w)
    if max_h and h > max_h:
        scale = min(scale, max_h / h)
    if scale < 1.0:
        img = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)
    return img


def _extract_image(env, container_path, addr):
    cdict = env.container.container_dict
    obj = cdict.get(container_path)
    if obj is None:
        target = addr.lower()
        for k, v in cdict.items():
            if k.lower().endswith(target):
                obj = v
                break
    if obj is None:
        stem = Path(addr).stem.lower()
        for o in env.objects:
            if o.type.name in ('Sprite', 'Texture2D') and (o.peek_name() or '').lower() == stem:
                obj = o
                break
    if obj is None:
        raise KeyError(f'Missing image asset {addr} ({container_path})')
    if obj.type.name in ('Sprite', 'Texture2D'):
        return obj.read().image.convert('RGBA')
    raise ValueError(f'Unsupported asset type {obj.type.name} for {addr}')


def _export_group(out_rel, items, bundle_loader, max_w=None, max_h=None, quality=82):
    out_dir = ROOT / out_rel
    out_dir.mkdir(parents=True, exist_ok=True)
    receipt = {
        'catalog': SOURCES['catalog_version'],
        'count': len(items),
        'sprites': {},
    }
    env_cache = {}
    for slug, addr, cpath, guid in items:
        if guid not in env_cache:
            raw = bundle_loader(guid)
            if hashlib.md5(raw).hexdigest() != guid:
                raise ValueError(f'Bundle MD5 mismatch: {guid}')
            env_cache[guid] = UnityPy.load(raw.translate(XOR16))
        img = _resize(_extract_image(env_cache[guid], cpath, addr), max_w=max_w, max_h=max_h)
        dest = out_dir / f'{slug}.webp'
        img.save(dest, 'WEBP', quality=quality, method=6)
        receipt['sprites'][slug] = {
            'address': addr,
            'bundle': guid,
            'size': list(img.size),
            'webp_sha256': hashlib.sha256(dest.read_bytes()).hexdigest(),
        }
    (out_dir / 'sources.json').write_text(json.dumps(receipt, indent=2) + '\n')
    total_kb = sum((out_dir / f'{slug}.webp').stat().st_size for slug, _, _, _ in items) / 1024
    print(f'{out_rel}: exported {len(items)} WebPs ({total_kb:.1f} KB)')
    return total_kb


def main(archive_dir):
    archive_dir = archive_dir.resolve()
    extracted = archive_dir / 'extracted-live'
    p1_root = _find_p1_root(archive_dir)
    manifest_raw, _ = _find_manifest(p1_root, SOURCES['catalog_version'], SOURCES['catalog_sha256'])
    manifest = _parse_yoo_manifest(manifest_raw)
    addr_to_info = {a['address']: (a['path'], manifest['bundles'][a['bundle_id']]['hash']) for a in manifest['assets']}

    zf, apk_by_guid = _open_apk_index(archive_dir)
    try:
        loader = lambda g: _load_bundle_bytes(p1_root, zf, apk_by_guid, g)

        # 1. Survivors (39 WorkerHalf portraits)
        wk = _load_table(extracted, 'Worker')
        busts = sorted({r['workerBust'] for r in wk.values() if r.get('workerBust')})
        surv_items = [(Path(a).stem, a, *addr_to_info[a]) for a in busts]

        # 2. Hero outfits (8 HeroCard sprites)
        outfit_items = [(slug, a, *addr_to_info[a]) for slug, a in HERO_OUTFIT_SPRITES.items()]

        # 3. World banners (2)
        world_items = [(slug, a, *addr_to_info[a]) for slug, a in WORLD_BANNERS.items()]

        # 4. PvE MonsterHalf portraits (25)
        mcb = _load_table(extracted, 'ModelConfigBase')
        m_busts = sorted({r['model_Bust'] for r in mcb.values() if 'MonsterHalf' in str(r.get('model_Bust', ''))})
        pve_items = [(Path(a).stem, a, *addr_to_info[a]) for a in m_busts]

        # 5. Codex FAQ banners (45)
        faq = _load_table(extracted, 'FAQInformationStep')
        faq_pics = sorted({r['guidePic'] for r in faq.values() if r.get('guidePic')})
        faq_items = [(Path(a).stem, a, *addr_to_info[a]) for a in faq_pics]

        total_kb = 0.0
        total_kb += _export_group('assets/survivors', surv_items, loader, max_h=160, quality=84)
        total_kb += _export_group('assets/heroes/outfits', outfit_items, loader, max_h=260, quality=84)
        total_kb += _export_group('assets/world', world_items, loader, max_w=640, quality=82)
        total_kb += _export_group('assets/pve', pve_items, loader, max_h=180, quality=82)
        total_kb += _export_group('assets/codex/faq', faq_items, loader, max_w=640, quality=78)
        print(f'Total exported post-launch WebP artwork: {total_kb / 1024:.2f} MB')
    finally:
        if zf is not None:
            zf.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_dir', type=Path)
    args = parser.parse_args()
    main(args.archive_dir)
