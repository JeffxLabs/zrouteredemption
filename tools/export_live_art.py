#!/usr/bin/env python3
"""Export page covers, Season 2 key art and New Year 2027 art as WebP with SHA-256 receipts.

Usage:
  uv run --with UnityPy==1.25.4 --with Pillow python tools/export_live_art.py ARCHIVE_DIR

Work can be limited with --group covers|season-2|updates, and separate groups can run in parallel.
Run tools/build_live_guide.py first: it lists the Season 2 icons and New Year items to export.
Crops are in source pixels and are recorded next to each sprite's address.
"""
import argparse
import json
from pathlib import Path

from PIL import Image

from export_game_assets import ROOT, SOURCE, BundleReader, _save_group
from prepare_live_inputs import _find_manifest, _find_p1_root, _open_apk_index, _parse_yoo_manifest

NY = 'UI_Sprite/Others/Event/ThemeEvent/NewYear/'
# key: (address, crop box or None, max width)
COVERS = {
    'troops': ('UI_Sprite/Banner/Activity/activity_banner_popup_equipment.png', (0, 250, 808, 860), 808),
    'pve': ('UI_Sprite/Bg_Act/BloodyLegion_bg.png', (0, 130, 922, 830), 860),
    'events': ('UI_Sprite/Banner/Activity/shop_bg_market_01.png', (0, 0, 1080, 640), 900),
    'survivors': ('UI_Sprite/Banner/Mall/Activity_banner_pic_value_building01.png', None, 860),
    'world': ('UI_Sprite/Bg_Act/WarzoneExpedition_banner01.png', None, 944),
    'alliance': ('UI_Sprite/Banner/Activity/AllianceConfrontate_banner01.png', (0, 0, 995, 640), 860),
    'svs': ('UI_Sprite/Bg_Act/WarzoneExpedition_window_bj01.png', (0, 40, 1080, 860), 900),
    'codex': ('UI_Sprite/Banner/Activity/Hunt_banner_1.png', None, 960),
    'gear': ('UI_Sprite/Banner/Mall/Activity_banner_pic_value_equipment.png', None, 800),
    'season-2': ('UI_Sprite/Banner/Season/ActEntry/season_banner_s2_main.png', (14, 14, 1024, 528), 1010),
    'cosmetics': ('UI_Sprite/Banner/CastleSkinShop/heroskin_shop_banner.png', None, 1080),
}
SEASON2 = {
    **{f'countdown-{n:02d}': (f'UI_Sprite/Bg/Season/foresight_bg_s2_{n:02d}.png', (0, 300, 922, 1220), 560) for n in range(1, 8)},
    **{f'rule-{n}': (f'UI_Sprite/Banner/Explanation/Rule_banner_S2_{n:03d}.png', None, 720) for n in range(1, 7)},
    'behemoth': ('UI_Sprite/Banner/Season/ActEntry/season_banner_s2_big002.png', None, 514),
}
NEW_YEAR = {
    'ny-board': (NY + 'NewYearsEve_monopoly_htp03.png', None, 640),
    'ny-collect': (NY + 'Thanksgiving_banner_Obtain.png', (0, 0, 1080, 560), 640),
    'ny-street': (NY + 'NewYearsEve_banner_normolbp.png', (0, 0, 1080, 540), 640),
    'ny-letter': (NY + 'NewYearsEve_banner_loginBP.png', (0, 0, 1080, 500), 640),
    'ny-party': (NY + 'NewYearsEve_banner_5DayMissions.png', (0, 0, 1080, 540), 640),
    'ny-shop': (NY + 'NewYearsEve_banner_shop.png', (0, 0, 1000, 520), 640),
    'ny-treasure': (NY + 'NewYearsEve_banner_TotalRecharge.png', (0, 0, 1080, 540), 640),
    'ny-globe': (NY + 'NewYearsEve_monopoly_random_img02.png', None, 260),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_dir', type=Path)
    parser.add_argument('--group', choices=('covers', 'season-2', 'updates'), action='append')
    args = parser.parse_args()
    arch, groups = args.archive_dir.resolve(), set(args.group or ('covers', 'season-2', 'updates'))
    p1 = _find_p1_root(arch)
    raw, _ = _find_manifest(p1, SOURCE['catalog_version'], SOURCE['catalog_sha256'])
    apk_zip, apk_idx = _open_apk_index(arch)
    reader = BundleReader(p1, apk_zip, apk_idx, _parse_yoo_manifest(raw))
    guide = json.loads((ROOT / 'data/live_guide.json').read_text())

    def direct(table):
        out = []
        for key, (address, box, width) in table.items():
            digest, image = reader.get_direct_sprite(address)
            image = image.convert('RGBA')
            source = address
            if box:
                image, source = image.crop(box), f'{address} (crop {",".join(map(str, box))})'
            out.append((key, source, digest, image, width))
        return out

    def atlas(names, atlases, width):
        out = []
        for key, name in names.items():
            digest, used, image = reader.get_atlas_sprite(atlases, name)
            if image is None:
                raise KeyError(f'{name} is in none of {atlases}')
            out.append((key, f'{used}#{name}', digest, image, width))
        return out

    try:
        if 'covers' in groups:
            covers = direct(COVERS)
            # The client draws this event header as two layers: night sky, then the countdown square.
            sky_hash, sky = reader.get_direct_sprite(NY + 'NewYearsEve_banner_RankingBP.png')
            top_hash, square = reader.get_direct_sprite(NY + 'NewYearsEve_banner_RankingBP_02.png')
            covers.append(('updates', f'{NY}NewYearsEve_banner_RankingBP.png + {NY}NewYearsEve_banner_RankingBP_02.png',
                           f'{sky_hash}+{top_hash}', Image.alpha_composite(sky.convert('RGBA'), square.convert('RGBA')), 1080))
            _save_group('assets/covers', covers)
        if 'season-2' in groups:
            icons = sorted({p['icon'] for r in guide['season2']['rules'] for p in r['points'] if p['icon']})
            _save_group('assets/season-2/polar', direct(SEASON2) + atlas({n: n for n in icons}, ['SpriteAtlas/UI_Icon.spriteatlas'], 96))
        if 'updates' in groups:
            icons = {i['icon']: i['icon'] for i in guide['new_year']['items']}
            _save_group('assets/updates', direct(NEW_YEAR) + atlas(icons, ['SpriteAtlas/UI_Icon.spriteatlas'], 112)
                        + atlas({'cryo-conductor': 'Icon_Item_Decoration_Daohan_Tower', 'frostbound': 'Icon_Item_Skin_Castle15'},
                                ['SpriteAtlas/UI_Icon.spriteatlas'], 160))
    finally:
        if apk_zip is not None:
            apk_zip.close()


if __name__ == '__main__':
    main()
