#!/usr/bin/env python3
"""Export the cosmetics gallery art as WebP with SHA-256 receipts.

Usage:
  uv run --with UnityPy==1.25.4 --with Pillow python tools/export_cosmetics_art.py ARCHIVE_DIR

Each design type has its own folder; with --group, several types can be exported in parallel.
Run tools/build_cosmetics.py first. Chat bubbles are nine-slice sprites, so each one is stretched to a
message-sized preview with its own borders, the way the client draws it.
"""
import argparse
import json
from pathlib import Path

from PIL import Image

from build_post_launch_systems import as_list
from export_game_assets import ROOT, SOURCE, BundleReader, _save_group
from lua54_tables import parse, restore, rows
from prepare_live_inputs import _find_manifest, _find_p1_root, _open_apk_index, _parse_yoo_manifest

ICONS = ['SpriteAtlas/UI_Icon.spriteatlas']
CASTLE = 'UI_Sprite/CityMap/Castle/K3_City_Castle_Hq{:02d}.png'
BUBBLE = (420, 132)


def nine_slice(image, border, size):
    left, bottom, right, top = (int(round(v)) for v in border)
    width, height = max(size[0], left + right + 1), max(size[1], top + bottom + 1)
    out = Image.new('RGBA', (width, height))
    xs, ys = (0, left, image.width - right, image.width), (0, top, image.height - bottom, image.height)
    xd, yd = (0, left, width - right, width), (0, top, height - bottom, height)
    for i in range(3):
        for j in range(3):
            box = (xs[i], ys[j], xs[i + 1], ys[j + 1])
            target = (xd[i + 1] - xd[i], yd[j + 1] - yd[j])
            # Borders may meet, leaving no centre: the client then stretches the seam itself.
            box = (min(box[0], image.width - 1), min(box[1], image.height - 1), max(box[2], box[0] + 1), max(box[3], box[1] + 1))
            if min(target) > 0:
                out.paste(image.crop(box).resize(target, Image.LANCZOS), (xd[i], yd[j]))
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_dir', type=Path)
    parser.add_argument('--group', action='append')
    args = parser.parse_args()
    arch = args.archive_dir.resolve()
    p1 = _find_p1_root(arch)
    raw, _ = _find_manifest(p1, SOURCE['catalog_version'], SOURCE['catalog_sha256'])
    apk_zip, apk_idx = _open_apk_index(arch)
    reader = BundleReader(p1, apk_zip, apk_idx, _parse_yoo_manifest(raw))

    def table(name):
        parsed = parse(restore((arch / 'extracted-live/Lua/Ability/Config' / f'{name}.lua').read_bytes()))
        return {r['id']: r for r in rows(parsed.get(name) or next(iter(parsed.values()))).values()}

    data = json.loads((ROOT / 'data/cosmetics.json').read_text())
    skins, profiles, emotes = table('MapSkinInfo'), table('PlayerProfile'), table('MapEmoji')
    out, missing = [], []

    def direct(key, address, width):
        digest, image = reader.get_direct_sprite(address)
        out.append((key, address, digest, image, width))

    def atlas(key, atlases, name, width):
        digest, used, image = reader.get_atlas_sprite([a for a in atlases if a], name)
        if image is None:
            missing.append((key, name))
        else:
            out.append((key, f'{used}#{name}', digest, image, width))

    try:
        done = lambda group: not args.group or group in args.group
        for item in data['items']:
            if not done(item['g']):
                continue
            row, key = skins[item['id']], f"{item['g']}_{item['id']}"
            if item['g'] == 'base':
                atlas(key, [row['UIPicaStaticAlas']], row['UIPicStatic'], 380)
            elif item['g'] == 'fighter':
                direct(key, row['UVAPic'], 360)
            elif item['g'] == 'frame':
                direct(key, f"UI_Sprite/Others/PlayerHead/Frame/{row['UIPic']}.png", 240)
            elif item['g'] == 'plate':
                atlas(key, ['SpriteAtlas/WorldMap_Common.spriteatlas'], row['UIPic'], 380)
            elif item['g'] == 'bubble':
                digest, obj = reader.load_atlas(row['UIPicaAlas'])[row['UIPic']]
                sprite = obj.read()
                b = sprite.m_Border
                out.append((key, f"{row['UIPicaAlas']}#{row['UIPic']} (nine-slice {BUBBLE[0]}x{BUBBLE[1]})", digest,
                            nine_slice(sprite.image.convert('RGBA'), (b.x, b.y, b.z, b.w), BUBBLE), 420))
            else:
                atlas(key, ICONS, row['pic'], 168)
        for look in data['hq'] if done('hq') else []:
            direct(look['art'], CASTLE.format(look['level']), 380)
        for name in data['portraits'] if done('portrait') else []:
            direct(name, f"UI_Sprite/Others/PlayerHead/Icon/{profiles[int(name.split('_')[1])]['pic']}.png", 200)
        for emote in data['emotes'] if done('emote') else []:
            atlas(f"emote_{emote['id']}", [emotes[emote['id']]['atlas']] + ICONS, emotes[emote['id']]['pic'], 128)
        for group in sorted({key.split('_')[0] for key, *_ in out}):
            _save_group(f'assets/cosmetics/{group}', [e for e in out if e[0].split('_')[0] == group])
        print('Missing:', missing)
    finally:
        if apk_zip is not None:
            apk_zip.close()


if __name__ == '__main__':
    main()
