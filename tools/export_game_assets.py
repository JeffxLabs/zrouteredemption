#!/usr/bin/env python3
"""Export expanded WebP game assets from SpriteAtlases and UI_Sprite with SHA-256 provenance.

Usage:
  uv run --with UnityPy==1.25.4 --with Pillow python3 tools/export_game_assets.py /path/to/archive [--group troops]

Each --group writes its own folder, so separate groups can run in parallel.
"""
import argparse
import collections
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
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
SOURCE = json.loads((ROOT / 'data/post-launch-systems-sources.json').read_text())['source']

GROUPS = ('svs', 'troops', 'capitol', 'events', 'cosmetics', 'badges', 'items')

SVS_DIRECT_SPRITES = {
    'volcano-explosion': ('UI_Sprite/Bg/Activity/Volcano_bg_explosion.png', 640),
    'volcano-guide-1': ('UI_Sprite/Bg/Activity/Volcano_bg_guide01.png', 480),
    'volcano-guide-2': ('UI_Sprite/Bg/Activity/Volcano_bg_guide02.png', 480),
    'volcano-guide-3': ('UI_Sprite/Bg/Activity/Volcano_bg_guide03.png', 480),
    'volcano-guide-4': ('UI_Sprite/Bg/Activity/Volcano_bg_guide04.png', 480),
    'capitol-banner': ('UI_Sprite/Banner/Temple/congressional_battle_window_banner01.png', 640),
    'warzone-expedition': ('UI_Sprite/Bg_Act/WarzoneExpedition_banner.png', 640),
    'pandora-banner': ('UI_Sprite/Others/Activity/BurstBattle/BurstBattle_banner_01.png', 640),
    'rust-badge-mvp': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_MVP.png', 128),
    'rust-badge-svp': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_SVP.png', 128),
    'rust-badge-red1': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Red01.png', 128),
    'rust-badge-red2': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Red02.png', 128),
    'rust-badge-red3': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Red03.png', 128),
    'rust-badge-purple1': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Purple01.png', 128),
    'rust-badge-purple2': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Purple02.png', 128),
    'rust-badge-purple3': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Purple03.png', 128),
    'rust-badge-purple4': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Purple04.png', 128),
    'rust-badge-blue1': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Blue01.png', 128),
    'rust-badge-blue2': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Blue02.png', 128),
    'rust-badge-blue3': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Blue03.png', 128),
    'rust-badge-blue4': ('UI_Sprite/Others/Activity/SquadBattle/Arena_5V5_Badge_Blue04.png', 128),
    'goldleague-bg': ('UI_Sprite/Bg/Activity/Goldleague_bg_01.png', 640),
    'goldleague-silver': ('UI_Sprite/Others/Activity/GoldenLeague/Goldleague_icon_silver.png', 128),
    'goldleague-gold': ('UI_Sprite/Others/Activity/GoldenLeague/Goldleague_icon_gold.png', 128),
    'goldleague-diamond': ('UI_Sprite/Others/Activity/GoldenLeague/Goldleague_icon_diamond.png', 128),
    'champion-banner': ('UI_Sprite/Others/ChampionsDuel/Champion_banner_01.png', 640),
    'armsrace-build': ('UI_Sprite/Banner/ArmaRace/Banner_armaRace_build.png', 480),
    'armsrace-disassemble': ('UI_Sprite/Banner/ArmaRace/Banner_armaRace_disassemble.png', 480),
    'armsrace-hero': ('UI_Sprite/Banner/ArmaRace/Banner_armaRace_hero.png', 480),
    'armsrace-science': ('UI_Sprite/Banner/ArmaRace/Banner_armaRace_science.png', 480),
    'armsrace-soldiers': ('UI_Sprite/Banner/ArmaRace/Banner_armaRace_soldiers.png', 480),
    'radiation-legion': ('UI_Sprite/Bg_Act/BloodyLegion_bg.png', 640),
    'city-contest': ('UI_Sprite/Bg_Act/City_bg_Competition.png', 640),
    'alliance-boss': ('UI_Sprite/Banner/Activity/Banner_AllianceBoss.png', 640),
    'dawn-break': ('UI_Sprite/Bg/Activity/Dawn_bg_background.png', 640),
    'weekend-boss': ('UI_Sprite/Bg/WeekendBoss/WeekendBoss_bg_01.png', 640),
    'queens-revenge': ('UI_Sprite/Bg_Act/Revenge_bg_02.png', 640),
}

SVS_ATLAS_SPRITES = {
    'volcano-ore-fragment': ('SpriteAtlas/UI_Volcano.spriteatlas', 'Volcano_pic_illustration03', 160),
    'volcano-ore-raw': ('SpriteAtlas/UI_Volcano.spriteatlas', 'Volcano_pic_illustration04', 160),
    'volcano-ore-crystal': ('SpriteAtlas/UI_Volcano.spriteatlas', 'Volcano_pic_illustration05', 160),
    'volcano-box-1': ('SpriteAtlas/UI_Volcano.spriteatlas', 'Volcano_pic_box01', 128),
    'volcano-box-2': ('SpriteAtlas/UI_Volcano.spriteatlas', 'Volcano_pic_box02', 128),
    'volcano-box-3': ('SpriteAtlas/UI_Volcano.spriteatlas', 'Volcano_pic_box03', 128),
    'volcano-box-4': ('SpriteAtlas/UI_Volcano.spriteatlas', 'Volcano_pic_box04', 128),
    'volcano-map': ('SpriteAtlas/UI_Volcano.spriteatlas', 'worldMap_img_Volcano', 256),
    'champion-icon': ('SpriteAtlas/S1_UI_ChampionDuelIcon.spriteatlas', 'Champion_icon_contest', 128),
}


class BundleReader:
    def __init__(self, p1_root, apk_zip, apk_idx, manifest):
        self.p1_root = p1_root
        self.apk_zip = apk_zip
        self.apk_idx = apk_idx
        self.manifest = manifest
        self.by_addr = {a['address']: a for a in manifest['assets']}
        self.env_cache = {}
        self.atlas_cache = {}

    def load_bundle_env(self, bid):
        if bid not in self.env_cache:
            b = self.manifest['bundles'][bid]
            raw = _load_bundle_bytes(self.p1_root, self.apk_zip, self.apk_idx, b['hash'])
            if b['encrypted']:
                raw = raw.translate(XOR16)
            self.env_cache[bid] = (b['hash'], UnityPy.load(raw))
        return self.env_cache[bid]

    def load_atlas(self, atlas_addr):
        if atlas_addr in self.atlas_cache:
            return self.atlas_cache[atlas_addr]
        asset = self.by_addr.get(atlas_addr)
        if not asset:
            raise KeyError(f'Missing atlas {atlas_addr}')
        b = self.manifest['bundles'][asset['bundle_id']]
        env = UnityPy.Environment()
        dep_hashes = []
        for bid in [asset['bundle_id']] + list(b['deps']):
            bd = self.manifest['bundles'][bid]
            raw = _load_bundle_bytes(self.p1_root, self.apk_zip, self.apk_idx, bd['hash'])
            if bd['encrypted']:
                raw = raw.translate(XOR16)
            env.load_file(raw, name=bd['hash'])
            dep_hashes.append(bd['hash'])
        mapping = {}
        primary_hash = '+'.join(dep_hashes[:2]) if len(dep_hashes) > 1 else dep_hashes[0]
        for obj in env.objects:
            if obj.type.name == 'Sprite':
                nm = obj.peek_name() or obj.read().m_Name
                if nm and nm not in mapping:
                    mapping[nm] = (primary_hash, obj)
        self.atlas_cache[atlas_addr] = mapping
        return mapping

    def get_direct_sprite(self, addr):
        asset = self.by_addr.get(addr)
        if not asset:
            raise KeyError(f'Missing direct asset {addr}')
        bhash, env = self.load_bundle_env(asset['bundle_id'])
        container_path = 'assets/gameassets/aa_asset/' + addr.lower()
        obj = env.container.container_dict.get(container_path)
        if obj is None:
            for k, v in env.container.container_dict.items():
                if k.lower().endswith(addr.lower()):
                    obj = v
                    break
        if obj is None:
            stem = Path(addr).stem.lower()
            for o in env.objects:
                if o.type.name in ('Sprite', 'Texture2D') and (o.peek_name() or '').lower() == stem:
                    obj = o
                    break
        if obj is None:
            raise KeyError(f'Direct sprite not found in bundle: {addr}')
        return bhash, obj.read().image.convert('RGBA')

    def get_atlas_sprite(self, atlas_addrs, sprite_name):
        for atlas_addr in atlas_addrs:
            mapping = self.load_atlas(atlas_addr)
            if sprite_name in mapping:
                bhash, obj = mapping[sprite_name]
                return bhash, atlas_addr, obj.read().image.convert('RGBA')
        return None, None, None


def _resize(img, max_dim):
    w, h = img.size
    scale = min(1.0, max_dim / max(w, h)) if max_dim else 1.0
    if scale < 1.0:
        img = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)
    return img


def _same_picture(path, image):
    # Encoder versions differ, so compare pixels: an unchanged sprite keeps its committed bytes.
    if not path.is_file():
        return False
    with Image.open(path) as old:
        if old.size != image.size:
            return False
        old_pixels = old.convert('RGBA')
    background = Image.new('RGBA', image.size, (64, 64, 64, 255))
    a = Image.alpha_composite(background, old_pixels).convert('RGB')
    b = Image.alpha_composite(background, image.convert('RGBA')).convert('RGB')
    return max(ImageStat.Stat(ImageChops.difference(a, b)).mean) < 12


def _save_group(out_rel, entries, quality=82):
    out_dir = ROOT / out_rel
    out_dir.mkdir(parents=True, exist_ok=True)
    receipt = {'catalog': SOURCE['catalog_version'], 'count': len(entries), 'sprites': {}}
    for key, src_desc, bhash, img, max_dim in sorted(entries, key=lambda x: x[0]):
        resized = _resize(img, max_dim)
        out_path = out_dir / f'{key}.webp'
        if not _same_picture(out_path, resized):
            resized.save(out_path, 'WEBP', quality=quality, method=6)
        receipt['sprites'][key] = {
            'source': src_desc,
            'bundle': bhash,
            'size': list(resized.size),
            'webp_sha256': hashlib.sha256(out_path.read_bytes()).hexdigest(),
        }
    (out_dir / 'sources.json').write_text(json.dumps(receipt, indent=2) + '\n')
    print(f'Exported {len(entries):3d} sprites -> {out_rel}')


def _load_lua(inp_dir, name):
    raw = (inp_dir / f'{name}.lua').read_bytes()
    t = parse(restore(raw))
    return rows(t[name] if name in t else next(iter(t.values())))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_dir', type=Path)
    parser.add_argument('--group', choices=GROUPS, action='append')
    args = parser.parse_args()
    groups = set(args.group or GROUPS)

    arch = args.archive_dir.resolve()
    p1_root = _find_p1_root(arch)
    mf_raw, _ = _find_manifest(p1_root, SOURCE['catalog_version'], SOURCE['catalog_sha256'])
    manifest = _parse_yoo_manifest(mf_raw)
    apk_zip, apk_idx = _open_apk_index(arch)

    inp_exp = arch / 'inputs-expanded'
    inp_pl = arch / 'inputs-post-launch'
    bld_tbl = _load_lua(inp_exp, 'Building')
    sol_tbl = _load_lua(inp_exp, 'SoldierAttr')
    title_tbl = _load_lua(inp_exp, 'ActivityTempleBattleTitle')
    dec_tbl = _load_lua(inp_exp, 'ActivityTempleBattleKingDecree')
    bm_tbl = _load_lua(inp_pl, 'BlackMarketTreasureSymbol')
    skin_tbl = _load_lua(inp_pl, 'MapSkinInfo')
    badge_tbl = _load_lua(inp_pl, 'Badge')
    item_tbl = _load_lua(inp_pl, 'Item')

    try:
        reader = BundleReader(p1_root, apk_zip, apk_idx, manifest)

        # 1. assets/svs/
        if 'svs' in groups:
            svs_entries = []
            for key, (addr, max_dim) in SVS_DIRECT_SPRITES.items():
                bhash, img = reader.get_direct_sprite(addr)
                svs_entries.append((key, addr, bhash, img, max_dim))
            for key, (atlas, sname, max_dim) in SVS_ATLAS_SPRITES.items():
                bhash, used_atlas, img = reader.get_atlas_sprite([atlas], sname)
                assert img is not None, f'Missing {sname} in {atlas}'
                svs_entries.append((key, f'{used_atlas}#{sname}', bhash, img, max_dim))
            _save_group('assets/svs', svs_entries)

        # 2. assets/troops/ (T1-T10 soldiers + 47 decorations)
        if 'troops' in groups:
            troop_entries = []
            for r in [x for x in sol_tbl.values() if x['type'] == 1]:
                key = f'T{r["level"]}'
                bhash, used_atlas, img = reader.get_atlas_sprite(['SpriteAtlas/UI_SoldierIcon.spriteatlas'], r['icon'])
                assert img is not None, f'Missing soldier sprite {r["icon"]}'
                troop_entries.append((key, f'{used_atlas}#{r["icon"]}', bhash, img, 128))
            base_sys = json.loads((ROOT / 'data/base_systems.json').read_text())
            for d in base_sys['decorations']['items']:
                bid = d['id']
                menu_icon = bld_tbl.get(bid, {}).get('buildMenuIcon', '')
                if not menu_icon:
                    continue
                bhash, used_atlas, img = reader.get_atlas_sprite([
                    'SpriteAtlas/UI_BuildingIcon.spriteatlas',
                    'SpriteAtlas/UI_Icon.spriteatlas',
                    'SpriteAtlas/UI_Decoration.spriteatlas',
                ], menu_icon)
                if img is not None:
                    troop_entries.append((f'deco_{bid}', f'{used_atlas}#{menu_icon}', bhash, img, 128))
            _save_group('assets/troops', troop_entries)

        # 3. assets/world/capitol/
        if 'capitol' in groups:
            cap_entries = []
            for r in title_tbl.values():
                sname = r.get('icon') or r.get('titleIcon')
                if not sname:
                    continue
                bhash, used_atlas, img = reader.get_atlas_sprite(['SpriteAtlas/UI_Temple.spriteatlas'], sname)
                if img is not None:
                    cap_entries.append((f'title_{r["id"]}', f'{used_atlas}#{sname}', bhash, img, 96))
            for r in dec_tbl.values():
                sname = r.get('image')
                if not sname:
                    continue
                bhash, used_atlas, img = reader.get_atlas_sprite(['SpriteAtlas/UI_Temple.spriteatlas'], sname)
                if img is not None:
                    cap_entries.append((f'decree_{r["id"]}', f'{used_atlas}#{sname}', bhash, img, 96))
            _save_group('assets/world/capitol', cap_entries)

        # 4. assets/events/
        if 'events' in groups:
            evt_entries = []
            for key, (addr, max_dim) in {
                'black-market-banner': ('UI_Sprite/Banner/Activity/activity_banner_popup_WastelandBazaar.png', 640),
                'black-market-key': ('UI_Sprite/GiftIcon/Activity/Shop_icon_WastelandBazaar_key1.png', 160),
                'escort-train': ('UI_Sprite/Others/Escort/activity_window_escort_train02.png', 240),
            }.items():
                bhash, img = reader.get_direct_sprite(addr)
                evt_entries.append((key, addr, bhash, img, max_dim))
            for r in bm_tbl.values():
                sname = r['iconResource']
                bhash, used_atlas, img = reader.get_atlas_sprite(['SpriteAtlas/UI_Icon.spriteatlas'], sname)
                assert img is not None, f'Missing BM symbol {sname}'
                evt_entries.append((f'symbol_{r["id"]}', f'{used_atlas}#{sname}', bhash, img, 96))
            for rarity in range(2, 7):
                sname = f'Escort_icon_truck_0{rarity}'
                bhash, used_atlas, img = reader.get_atlas_sprite(['SpriteAtlas/UI_Escort.spriteatlas'], sname)
                if img is not None:
                    evt_entries.append((f'truck_{rarity}', f'{used_atlas}#{sname}', bhash, img, 128))
            _save_group('assets/events', evt_entries)

        # 5. assets/codex/cosmetics/
        if 'cosmetics' in groups:
            cos_entries = []
            cos_icon_by_id = {}
            codex_data = json.loads((ROOT / 'data/codex_systems.json').read_text())
            for c in codex_data['cosmetics']:
                row = skin_tbl.get(c['id'], {})
                pic = row.get('pic', '')
                if not pic:
                    continue
                bhash, used_atlas, img = reader.get_atlas_sprite([
                    'SpriteAtlas/UI_Icon.spriteatlas',
                    'SpriteAtlas/UI_Common.spriteatlas',
                    'SpriteAtlas/UI_Main.spriteatlas',
                ], pic)
                if img is not None:
                    cos_entries.append((f'skin_{c["id"]}', f'{used_atlas}#{pic}', bhash, img, 96))
                    cos_icon_by_id[c['id']] = f'skin_{c["id"]}.webp'
            _save_group('assets/codex/cosmetics', cos_entries)

        # 6. assets/codex/badges/
        if 'badges' in groups:
            badge_entries = []
            for r in badge_tbl.values():
                sname = r.get('iconName')
                if not sname:
                    continue
                bhash, used_atlas, img = reader.get_atlas_sprite(['SpriteAtlas/UI_WarDuel.spriteatlas'], sname)
                if img is not None:
                    badge_entries.append((f'badge_{r["id"]}', f'{used_atlas}#{sname}', bhash, img, 96))
            _save_group('assets/codex/badges', badge_entries)

        # 7. assets/items/ + data/item_icons.json
        if 'items' in groups:
            item_freq = collections.Counter()
            for fn in ['svs_events.json', 'events_shops.json', 'pve_systems.json', 'alliance_systems.json', 'world_matchmaking.json', 'codex_systems.json']:
                obj = json.loads((ROOT / 'data' / fn).read_text())
                def walk(x):
                    if isinstance(x, dict):
                        iid = x.get('id')
                        if isinstance(iid, str) and iid.startswith('item_'):
                            item_freq[iid] += 1
                        for v in x.values():
                            walk(v)
                    elif isinstance(x, list):
                        for v in x:
                            walk(v)
                walk(obj)

            item_entries = []
            exported_sprite_keys = set()
            item_icons_map = {
                'res_1': 'assets/ui/food.webp',
                'res_2': 'assets/ui/metal.webp',
                'res_3': 'assets/ui/oil.webp',
                'res_5': 'assets/ui/hero_exp.webp',
                'res_9': 'assets/ui/duel.webp',
                'res_11': 'assets/ui/chips.webp',
            }
            for iid, _count in item_freq.most_common():
                sprite_name = item_tbl.get(iid, {}).get('icon', '')
                if not sprite_name:
                    continue
                safe_key = sprite_name.lower().replace(' ', '_')
                if safe_key in exported_sprite_keys:
                    item_icons_map[iid] = f'assets/items/{safe_key}.webp'
                    continue
                bhash, used_atlas, img = reader.get_atlas_sprite(['SpriteAtlas/UI_Icon.spriteatlas'], sprite_name)
                if img is not None:
                    item_entries.append((safe_key, f'{used_atlas}#{sprite_name}', bhash, img, 64))
                    exported_sprite_keys.add(safe_key)
                    item_icons_map[iid] = f'assets/items/{safe_key}.webp'
            _save_group('assets/items', item_entries, quality=80)
            (ROOT / 'data/item_icons.json').write_text(json.dumps(item_icons_map, indent=2, sort_keys=True) + '\n')
            print(f'Wrote data/item_icons.json ({len(item_icons_map)} mappings)')
    finally:
        if apk_zip is not None:
            apk_zip.close()


if __name__ == '__main__':
    main()
