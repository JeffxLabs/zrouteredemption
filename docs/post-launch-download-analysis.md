# Post-Launch Download Analysis (`P1_V202612130146`)

## 1. How Z Route Downloads Content After Launch

The global Android client (**1.44.05, build `362`**) ships a bundled **YooAsset 2.3.1** catalog (`P1_V202611261500`, `19,521` assets across `9,370` bundles) inside `base_assets.apk`, where only `5,554` bundles are listed in `BuildinCatalog.json` (`builtin`, `prelogin`, `assembly`, and subset `season1` bundles). After launch, the client checks for live hot-update manifests (`ManifestFiles/P1_<version>.bytes`) and downloads both:

1. **On-demand / deferred `patch` and `season1` bundles** that are referenced in the catalog but omitted from the APK split (`3,924` pure post-launch bundles, `787.3 MB`, `4,285` assets never present in `BuildinCatalog.json`).
2. **Hot-updated `builtin` bundles** whose `hash` changed after `V202611261500` (`951` bundles, `186.1 MB`, including `113` `Lua/Ability/Config/*` bundles, `342` `Json/lang_*` localization bundles, `184` Lua code bundles, `180` UI panels, and `4` managed assemblies).

On `2026-12-13`, live `P1.version` on the verified build-362 device was **`V202612130146`** (`19,736` assets across `9,475` bundles, `1,734.7 MB` total catalog size). Across the two-week window from `2026-12-01` to `2026-12-13`, `16` distinct catalog versions were observed in `ManifestFiles/` (`V202611261500` → `V202612011651` → … → `V202612130146`).

| Segment (`V202612130146`) | Bundles | Size | Notes |
| --- | ---: | ---: | --- |
| Total live catalog | 9,475 | 1,734.7 MB | `19,736` assets (`5,493` `builtin`, `4,953` `patch`, `775` `season1`, `24` `prelogin`, `13` `assembly` tags) |
| Post-launch downloaded total (not in APK `BuildinCatalog`) | 4,875 | 973.4 MB | `BundleFiles/` + `UnpackBundleFiles/` |
| — Pure post-launch bundles (never in APK) | 3,924 | 787.3 MB | `4,285` assets (`ui_sprite` `2,655`, `prefab` `724`, `other` `486`, `ui_panel` `31`, `worldmap` `11`, `audio` `7`, `lua_code` `5`, `lua_config` `5`) |
| — Hot-updated `builtin` bundles (changed since `V202611261500`) | 951 | 186.1 MB | Includes `113` Lua config tables, `342` lang JSONs, `184` Lua scripts, `180` UI panels, `4` assemblies |

## 2. Backup & Verification Provenance

- **Raw archive (outside git)**: All `BuiltinFiles/P1` downloads and the matching build-362 APK reference are archived locally outside the repository (`9,474 / 9,475` bundles verified by exact MD5 and byte size against the pristine stock `P1_V202612130146` manifest SHA-256 `e22c081fa21ff73f499d5fd109acb14acdb3055a9c433c08efb3bb86715e4ba7`, CRC32-LE `233d181a`). The single uncached bundle (`p1_assets_gameassets_aa_asset_lua_ability_tools_device.bundle`, `8,494` bytes, `Lua/Ability/Tools/Device/*`) is Lua code superseded on-device and contains no config or localization assets.
- **Derived JSON backup (in git)**: [`data/post-launch-catalog-V202612130146.json`](../data/post-launch-catalog-V202612130146.json) records the full bundle/asset composition, historical manifest timeline, all `110` parsed value-changed + `5` new Lua config tables, all `19` changed English localization files, extracted highlights, and the `757`-table coverage audit.
- **Reproducible extractor**: [`tools/prepare_live_inputs.py`](../tools/prepare_live_inputs.py) extracts allowlisted `planner` (`123` inputs) and `expanded` (`74` inputs) payloads verified against [`data/build-362-sources.json`](../data/build-362-sources.json) and [`data/build-362-expanded-sources.json`](../data/build-362-expanded-sources.json) using local `ZR_TABLE_KEY`.

## 3. What Changed Between `V202611261500` and `V202612130146`

Across all `757` live `Lua/Ability/Config/*.lua` tables (`752` in the bundled catalog):
- **5 brand-new config tables**: `DrawItem` (`16` rows), `EquipmentUpgradePack` (`1` row), `Fireworks` (`3` rows), `ReplacementRewards` (`30` rows), `RewardReplacementButtonDisplayRules` (`5` rows).
- **112 byte-changed tables**: `110` parsed value-changed tables via `tools/lua54_tables.py`, `1` metadata-only bytecode change (`MonopolyAreaEffect`), and `1` nonliteral bytecode change (`DialogNpc`, `44,129` → `44,842` bytes). `SlgArmyAttr` and `SlgMonsterAttr` are unchanged in bytes; `WorldPlayerBirthS2` changed bundle hash with identical payload.
- **19 English localization files changed** (notably `lang_hmi_en.json` `+514 / ~97`, `lang_annou_en.json` `+67 / ~47`, `lang_item_en.json` `+46 / ~29`, `lang_client_en.json` `+36 / ~8`, `lang_pack_en.json` `+32 / ~1`, `lang_mail_en.json` `+25 / ~14`, `lang_building_en.json` `+20 / -13 / ~10`, `lang_hero_en.json` `+4 / ~1`).

### Live Changes Refreshed in Existing ZR:Reference Datasets

In this pass, `70 / 123` pinned `planner` inputs and `24 / 74` pinned `expanded` inputs updated under `V202612130146`:

1. **Mech City HP reductions (`world/` → `data/world_systems.json`)**: `MechCity` updated `8` cities on the Season 1 map:
   - `5` Lv.5 **Fortress Arsenals** (`10149`, `10173`, `10187`, `10233`, `10249`): `500,000` → `450,000` HP.
   - `3` Lv.6 cities — **Military Airfield** (`10171`), **Nuclear Power Plant** (`10209`), **Missile Launch Base** (`10231`): `1,000,000` → `500,000` HP.
   - *(Note: `MechCityLevel` aggregate thresholds did not change, so `world/` currently renders the aggregate level table rather than individual nerfed cities.)*
2. **UR Aria Skill 2 Cooldown (`heroes/` → `data/heroes.json`, `data/heroes_directory.json`)**: `NewHeroSkill` rows `3100320`–`3100325` (**Barrage Storm**) changed `cdTime` from `9000` ms (`9.0s`) to `10000` ms (`10.0s`). Note that `HeroSkillDes[310032].skillCD` (the client tooltip display number) remained `9.1`, so `cooldown_ms` reflects `10000` while `cooldown` stays `"9.1s"` unless `HeroSkillDes` is later patched.
3. **Monroe Sprite Renames (`HeroInfo` + `HeroAppearance`)**: `HeroInfo` rows `30006`, `30010`, `700010` and `HeroAppearance` `300061`–`300063` renamed `Icon_Hero_MarilynMonroe*` / `Pic_Hero_SuperMonroe*` to `Icon_Hero_Monroe*` / `Pic_Hero_Monroe_Weapons*`, and added `300064` (**Monroe-Wilderness Hunter**). Existing `assets/heroes/heads/30006.webp` portraits remain valid.
4. **Season 1 Unit Base Upgrade Order (`BuildingUpgrade`, `621002`–`621004`)**: `93` rows (`31` levels × `3` buildings: **Warrior Base** `20011`, **Assault Base** `20012`, **Tactical Base** `20013`) swapped resource array order between **Uranium** (type `211`) and **Antibody** (type `212`) without changing quantities.
5. **Items, Drops, Points & Localization**: `Item` added `38` items (Christmas event currency/chests, Black Market Treasure items, Castle/Palace/Gatehouse/Obelisk/Torii Insignia badges, Arnold & Monroe hero outfit items) and added field `itemStartTime`; `RadarTask` (`1,004` rows), `SlgMonsterInfo` (`633` rows), and `SlgRallyInfo` (`585` rows) switched seasonal event drops (`500028`/`500026`/`500027` → `500031`/`500032`/`500033`); `PointSource` `1590`–`1594` and `ActivityTarget` `101001` rebalanced the Equipment Upgrade leaderboard; `HeroBenefitDisplay` added `9` rows (`4042`–`4132`); `Parameter` added `Firework*` and `notice_switch_*` keys and changed `armyCountReductionPara` from `1` to `0.6`.
6. **Verified Unchanged Core Curves**: Base `1`–`30` (`Building`/`BuildingLevel`/`BuildingUpgrade` ID `1001`), all `332` Institute research nodes (`CollegeTech*`), Hero EXP `1`–`175` (`HeroLevel`), Equipment (`EquipmentBase`/`Strengthen`/`Promotion`), Sky Fighter (`UAV*`), Survivors (`Worker`/`WorkerStar`), Soldiers/VIP/Decorations, Exclusive Weapons/Honor Wall, VS Duel (`AllianceCompetition*`), Alliance Tech (`UnionTech*`), Capitol Titles/Decrees (`ActivityTempleBattle*`, decrees `8`–`9` still unlocalized), and Recruitment odds (`NewCardsPool*`) had zero value changes.

## 4. Prioritized Proposals for Further GitHub Pages Updates

ZR:Reference currently mines **`79` of `757`** Lua config tables (`~10.4%`) and relies largely on artwork from `BuiltinFiles` in the APK. The post-launch downloads unlock both major artwork gaps on existing pages and several unmined game systems:

### Tier 1 — High-Value Upgrades to Existing Pages

1. **Post-Launch Artwork Integration (Zero New Pages Needed)**
   - **`survivors/` (`UI_Sprite/Others/WorkerHalf`, `70` post-launch portraits)**: Currently the Survivors directory shows no survivor portraits; exporting `Pic_WorkerHalf_*.png` gives every survivor card in-game art.
   - **`fighter/` (`UI_Sprite/Others/UAVSkillChip`, `30` post-launch sprites)**: Add chip-base frames (`Fighterjet_chip_base_*`) and fighter instruction/background art alongside existing drone/component icons.
   - **`heroes/` (`UI_Sprite/Others/HeroCard`, `70` post-launch sprites)**: Add hero trial/avatar variants and **Hero Outfits** (`HeroAppearance`: **Monroe — Wilderness Hunter** `300064`, **Arnold — Freedom Sentinel** `100074`, plus weapon skins `*_Weapons` and `HeroBenefitDisplay` all-hero outfit bonuses).
   - **`season-1/` & `season-2/` (`UI_Sprite/Others/Season` `71` + `UI_Sprite/Banner/Season` `33`)**: Enrich Season 1 settlement cups/banners and Season 2 preview visuals with the downloaded official banners.
   - **`world/` (`UI_Sprite/Others/CityWarfare` `33` + `UI_Sprite/Banner/Radar` `27`)**: Add Mech City / city-warfare and Radar banner art.
2. **Expose Individual Mech City HP & Nerfs on `world/`**: `world/` currently renders aggregate `MechCityLevel` power/death-rate rows. Adding a filterable/expandable table of the `486` `MechCity` nodes (grouped by level and name, highlighting the `8` newly nerfed Season 1 Lv.5/Lv.6 cities) surfaces the `V202612130146` balance change directly to players.
3. **Season 1 Unit Base Curves (`season-1/`)**: `BuildingUpgrade` `621001`–`621004` contain exact Lv.0–30 Uranium (`211`) / Antibody (`212`) curves for Unit Type Base (`20010`), Warrior Base (`20011`), Assault Base (`20012`), and Tactical Base (`20013`) (already loaded in `data/progression.json`).

### Tier 2 — Candidate New Reference Pages & Planners

4. **Recurring Events, Shops & Odds Hub (`events/` or `shops/`)**:
   - **Black Market Treasure** (`BlackMarketTreasureBase`/`Combine`/`DailyReward`/`Symbol` — newly populated from `0` rows in `V202611261500` to live rows with exact symbol weights and combo probabilities).
   - **Draw Odds & Replacement Rules** (`DrawItem` `16` rows with exact weights/grand-prize flags, `ReplacementRewards` `30` rows showing `1:1` Universal Hero Shard → Universal Exclusive Weapon Shard conversion tiers, `ActivityMagicBoxTurntable` `120` rows).
   - **Event Shops & Passes** (`BattlePass` `64` / `BattlePassTask` `839` / `BattlePassReward` `1,616`, `ExchangeShop` `810`, `ArenaActivityShop` `42`, `EscortReward` `409` / `EscortCartPersonal` `180`, `EquipmentUpgradePack`).
5. **PvE Combat, Monsters, Rallies & Dawn Break (`pve/` or `monsters/`)**:
   - `SlgMonsterInfo` (`1,291`), `SlgRallyInfo` (`1,002`), `DropInfo` (`1,991` + `DropOpen` `89`), `DawnBreakLevel` (`15`, updated with `oneTimeSoldier: 99`), `ZombieAttCityWave`/`Reward` (`180`/`111`), `QueenRevenge*`, `AbyssBossDamageReward` (`18`), and `UI_Sprite/Others/MonsterHalf` (`53` post-launch monster portraits).
6. **Season Matchmaking, Server Brackets & Gold League (`season-2/` or `world/`)**:
   - `WorldSeason` (`14` rows, including newly added bracket `10010` for servers `145`–`160`), `AllianceGoldLeague` (`9` rows with live server groups and `silverForcedSorting`), `ZoneSeasonReward`, and `UnionCityColor` (`240` rows).

### Tier 3 — Long-Tail Reference & Visual Guides

7. **In-Game FAQ Visual Guides (`FAQInformationSpecial` `108` + `FAQInformationStep` `62` + `UI_Sprite/Banner/FAQ` `76`)**: Client-authored tutorial banners and step text for Arms Race, City Warfare, and seasonal mechanics.
8. **Cosmetics, Skins & Badges (`MapSkinInfo` `106`, `MarchSkin` `6`, `Badge` `24`, `Fireworks` `3`)** and **Class Card Pool (`ProfessionCardsPool` `530`)** / **Combat Formulas (`Formula` `63`)**.

## 5. Implementation Status (Tier 1–3 Complete)

All Tier 1–3 post-launch artwork exports, existing-page upgrades, and new interactive hubs from Section 4 are implemented and verified in `V202612130146`:

- **Artwork exports (`119` lossless WebP sprites, `tools/export_post_launch_art.py`)**: [`assets/survivors/sources.json`](../assets/survivors/sources.json) (`39` portraits), [`assets/heroes/outfits/sources.json`](../assets/heroes/outfits/sources.json) (`8` hero/weapon sprites), [`assets/world/sources.json`](../assets/world/sources.json) (`2` banners), [`assets/pve/sources.json`](../assets/pve/sources.json) (`25` `MonsterHalf` portraits), and [`assets/codex/faq/sources.json`](../assets/codex/faq/sources.json) (`45` FAQ banners).
- **Datasets (`tools/build_post_launch_systems.py`, pinned in [`data/post-launch-systems-sources.json`](../data/post-launch-systems-sources.json))**: [`data/hero_outfits.json`](../data/hero_outfits.json), [`data/world_matchmaking.json`](../data/world_matchmaking.json), [`data/events_shops.json`](../data/events_shops.json), [`data/pve_systems.json`](../data/pve_systems.json), [`data/codex_systems.json`](../data/codex_systems.json), plus `portrait` and `mech_cities.city_groups` additions in `tools/build_expanded_362.py`.
- **Upgraded pages**: [`survivors/`](../survivors/) (383 portraits mapped to `assets/survivors/`), [`heroes/`](../heroes/) (**Outfits & Weapons** tab + 9-locale `data/ui_i18n/heroes.json`), [`world/`](../world/) (banners, 486 Mech City filter + 8 live HP nerfs, Server Matchmaking & Gold League lookup), and [`season-2/`](../season-2/) (Rare Earth Scramble & Furnace Battery rules).
- **New pages**: [`svs/`](../svs/) (Mad Vein, Capitol Conquest, Clash of Eight Nations, Retake the War Zone, Pandora 30v30, Rust City 5v5, Gold League, Champion Duel, Arms Race, Arena, Season 2 Factions/Frostforge, Alliance Boss, Secret Commands), [`events/`](../events/) (Black Market Treasure + key EV estimator, Prize Draw/Turntable 50%/90% odds calculator, 30 Replacement tiers, 42 shops, 180 Escort Trucks + 4-cart yields), [`pve/`](../pve/) (1,081 Monsters, 1,002 Rallies with stamina efficiency & squad power comparison, Dawn Break, Abyss Boss, Zombie Siege, Queen’s Revenge), and [`codex/`](../codex/) (16 visual FAQ guides, 99 cosmetics permanent bonus calculator with icons, March Skins, 24 War Duel Badges, Fireworks, 19 GameFormula calculators, Profession Card Pools), verified by [`tools/check_post_launch_pages.mjs`](../tools/check_post_launch_pages.mjs) and [`tools/check_svs_and_assets.mjs`](../tools/check_svs_and_assets.mjs).
- **Expanded asset suite (`469` additional lossless WebP sprites, `tools/export_game_assets.py`)**: [`assets/svs/sources.json`](../assets/svs/sources.json) (`46` SvS/event banners, Jutium ores & Rust City badges), [`assets/troops/sources.json`](../assets/troops/sources.json) (`10` T1–T10 soldier portraits + `46` decoration icons), [`assets/world/capitol/sources.json`](../assets/world/capitol/sources.json) (`10` Capitol title emblems + `8` President decree icons), [`assets/events/sources.json`](../assets/events/sources.json) (`17` Black Market symbols, banners & Escort trucks), [`assets/codex/cosmetics/sources.json`](../assets/codex/cosmetics/sources.json) (`98` cosmetic icons), [`assets/codex/badges/sources.json`](../assets/codex/badges/sources.json) (`24` War Duel Badges), [`assets/items/sources.json`](../assets/items/sources.json) (`210` item icons mapped via [`data/item_icons.json`](../data/item_icons.json)), and [`data/svs_events.json`](../data/svs_events.json) (pinned in [`data/svs-events-sources.json`](../data/svs-events-sources.json)).

## 6. Scope & Uncertainty Boundaries

- All figures reflect **Android global build `362` (`1.44.05`)** plus its live downloaded YooAsset catalog **`P1_V202612130146`** captured on `2026-12-13`.
- Server-side feature switches, A/B tests (`ABTestGroup`/`ABTestLabel`), live server event calendars, and any future APK update (`1.45+`) remain external to this static catalog snapshot.
- `3` config tables (`SlgArmyAttr`, `SlgMonsterAttr`, `DialogNpc`) fall outside `tools/lua54_tables.py`'s bounded literal-table parser (`SlgArmyAttr`/`SlgMonsterAttr` exceed the chunk bound and are byte-identical to `V202611261500`; `DialogNpc` changed in bytes and uses opcode `9`).

## 6. Live Catalog `P1_V202612161817` Update (2026-12-16)

- **Snapshot JSON**: [`data/post-launch-catalog-V202612161817.json`](../data/post-launch-catalog-V202612161817.json) (`10,356` bundles, `21,181` assets, `800` Lua config tables: `+43` added tables, `206` table updates vs `V202612130146`).
- **Key Additions**: UR Toxina (`HeroInfo[31001]`), 3 new Season 2 Exclusive Weapons (`Arnold`, `Bekka`, `Victor`), Season 2 Polar Storm tables (`BFPersonalFurnace`, `BFTitaniumAlloyFactory`, `SeasonSnowActivity`, `RestartNuclearFurnaceTask`, `CampContest*`, `RadarEventSurvive`/`Chest`/`New`, buildings `20016`–`20025`), Career Skills expanded (`53 -> 80`), and Capitol Fort badges `301`/`302`.

## 7. Live Catalog `P1_V202612221423` Update (2026-12-22)

- **Snapshot JSON**: [`data/post-launch-catalog-V202612221423.json`](../data/post-launch-catalog-V202612221423.json) (`10,356` bundles, `21,181` assets, `800` Lua tables). `82` bundles changed since `V202612161817`; no asset address was added or removed.
- **App**: Google Play serves `1.47.09` (build `377`, updated 2026-12-21). Its bundled catalog is `V202612191231`, older than the live one, so all data on the site is pinned to the live catalog. The APK was read offline only.
- **Values**: decoration building `10050`; `SlgRallyInfo.joinDrop` filled for `665` rallies (resolved through `DropInfo.dropNo`; a pool with a `DropOpen.activityId` only pays out during that event); UR Aria `HeroInfo[31003].levelBenefit` `0.0025 -> 0.005`; `ZoneContestRewardGroup` lost row `1003` and servers `97-160`; `MapSkinInfo[11004]` has its own castle model.
- **Text**: `lang_hotUpdate_*` replaces same-ID rows in the other language files, so it must load last. It carries the New Year 2027 strings and the revised Season 2 wording.
- **Built from it**: `tools/build_live_guide.py` writes [`data/live_guide.json`](../data/live_guide.json) and `data/live_guide_text/` for the What’s New and Season 2 pages. `tools/export_live_art.py` writes `assets/covers`, `assets/updates` and `assets/season-2/polar`, each with a `sources.json` receipt.
- **Not available**: `469` bundles in this catalog are neither in the APK nor downloaded by the game yet. Most are Season 2 art, including the `S2_UI_HeatLevel` atlas with the temperature icons, so the temperature manual has no icons.

To move the pins to a later catalog, extract it and run `python3 tools/repin_live_inputs.py ARCHIVE_DIR CATALOG_VERSION MANIFEST_SHA256`, then `tools/prepare_live_inputs.py` for each mode, which re-derives every payload from the bundles.
