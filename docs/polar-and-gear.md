# Polar Storm and Hero Gear Planner

Both pages use the global 1.44.05 / 362 data refreshed from live catalog `P1_V202612221423` (with base sprite assets exported from bundled `P1_V202611261500`). The new guides are in English. The landing-page links also appear in the existing localized directories.

## Polar Storm

[Season 2 field guide](../season-2/). The English families `S2_Cold_Function_Des_*`, `S2_CityWar_Text_*` (especially 008), `S2_Alliance_Season_Milestones_*`, `S2_seasonExclusive_text_*`, `S2_SeasonAchievements_*` and world-situation 66–90 supply the mechanics, and `SeasonAllianceBuildingLevel` supplies the exact Lv.1–20 Alliance Furnace parameters (`buildingId` 201) and Lv.1 secondary building (`202`). They do not establish a release schedule, final targets, monster stats, or promoted Toxina stats. The 344→362 `SlgMonsterInfo` comparison matched all 198 added IDs to previous rows on name key, level and recommended power; it does not prove every combat attribute is equal.

The position diagram plots consecutive `(x,y)` pairs from `WorldPlayerBirthS2.allianceBirth`, colored by the row’s `level`. There are 56 groups and 400 distinct pairs, not 400 confirmed active alliances. The furnace landscape is an original diagram, not a client render. `geographic_img_s2`, the class tokens, and the artwork assigned to the unpacked titanium-alloy item are from build 362; the crystal graphic is reused by the client. Recon, excavation and Behemoth artwork is shared UI imagery. Toxina’s existing card uses the hero directory’s earlier artwork provenance. No art for a promoted form or an undocumented new boss was inferred.

## Regular hero gear

[Open planner](../gear/). `EquipmentBase`, `EquipmentStrengthen` and `EquipmentPromotion` feed [equipment.json](../data/equipment.json). Plan all 16 pieces: R stays at Lv.0 and cannot be crafted; SR ends at 15, SSR at 30, UR at 40. UR promotion has 25 paid transitions from 0★/0 to 5★/0 (MR). The blueprint descriptions require Lv.40 gear; the pinned `Parameter.equip_promotion_need_buildinglv` requires Gear Craft Center Lv.20. Ordinary gear can be assigned to a hero; this is not a planner for hero-specific exclusive weapons.

- Pay each **destination** row’s `costs` once. Only include manufacturing if creating a new piece. Never subtract or add the dismantling `client_reward`, and keep Oil separate from item counts. Building prerequisites and time discounts are not implied purchases.
- Stats at a state use that enhancement row and promotion row’s base benefits, plus milestone `additional_benefits` reached on the path. Format percentages via `DefineBenefit.parameter_type` (1 = fraction shown as a percentage); do not combine percent ATK with flat ATK.
- As a check: an owned UR rifle at Lv.0 costs 195,000 Refined Stones and 28,600,000 Oil to enhance to 40. Promotion from there to MR also costs 500,000 stones, 5,975 Conductive Crystals, 50 UR and 10 MR blueprints, and 740,000,000 Oil. These are total costs **before** subtracting your inventory.
- Slot order is editorial advice for a typical deployed hero. Examples use actual directory roles, unmodified base ATK or HP and named skills, not a simulated DPS ranking. Account investment and incoming damage type change the best choice. Saved targets are per hero/slot and stay in browser storage.

The [Squad Gear Allocator](../gear/squad.html) is separate from the materials budget: saved targets do not create owned equipment. [Allocation method, weights and limitations](gear-allocation.md).

## Rebuild and verify

From the repository root with the verified private inputs linked as `.i18n-src`, run `python3 tools/build_gear_guide.py`. This is also part of `refresh362.py --site`. For artwork and the position schematic, set the private `ZR_TABLE_KEY` locally and run `uv run --with UnityPy==1.25.4 --with pycryptodome python tools/export_polar_gear.py /private/base_assets.apk`. The script checks the split hash, reads only selected bundles, and checks each lossless WebP against its extracted RGBA pixels. See [sprite and table hashes](../data/polar-gear-provenance.json). No APK, raw client tables, or full atlas is distributed. Run `node tools/check_gear_polar.mjs` for cost, stat, link, art and map checks.
