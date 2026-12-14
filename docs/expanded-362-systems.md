# Expanded Build 362 Systems

All six expanded datasets and five interactive tools come from the verified global Android client **1.44.05 (build 362)** and its live post-launch downloaded catalog `P1_V202612130146` (base bundled catalog `P1_V202611261500`; pinned in [`data/build-362-expanded-sources.json`](../data/build-362-expanded-sources.json)). Play Store later listed `1.45.01`, which was not retrieved locally; all values here reflect build `362` + `V202612130146` and may differ from server-side switches or later APK releases.

## Datasets & Generators

| Dataset | Source tables | Tool |
| --- | --- | --- |
| [`data/season_tables.json`](../data/season_tables.json) | `SeasonAllianceBuildingLevel`, `VirusResistanceLowDamage`, `SeasonVirusLayer` | [Season 1](../season-1/#resistance) & [Season 2](../season-2/#furnace-table) |
| [`data/survivors.json`](../data/survivors.json) | `Worker` (383), `WorkerStar` (5,658), `VipRadarWorkerInfo` (6) | [Survivors Directory](../survivors/) |
| [`data/exclusive_honor.json`](../data/exclusive_honor.json) | `HeroExclusive` (3), `HeroExclusiveGearLevel` (30), `HeroExclusiveGearStrengthen` (900), `HonorWall` (600) | [Exclusive Weapons & Honor Wall](../gear/exclusive.html) |
| [`data/base_systems.json`](../data/base_systems.json) | `SoldierAttr`, `SoldierRestraint`, `VipInfo`, `VipPrivilege`, `VipLogin`, `DecorateUpgrade` (46 buildings), `DecorateBuy` | [Troops, VIP & Decorations](../troops/) |
| [`data/alliance_systems.json`](../data/alliance_systems.json) | `AllianceCompetitionStage`/`Reward`/`Parameters`, `ActivityTarget`, `TargetReward`, `PointSource`, `UnionTechType`, `UnionTech` (58), `UnionTechUpgrade` (319), `UnionGiftLevelCfg` (40), `UnionGiftCfg` (14) | [VS Duel & Alliance Tech](../alliance/) |
| [`data/world_systems.json`](../data/world_systems.json) | `ActivityTempleBattleTitle`/`KingDecree`, `MechCityLevel`/`MechCity` (486), `RadarLevel`/`ChallengeLv`/`DigSpeed`/`Task`, `NewCardsPool`/`Info` | [World, Capitol & Odds](../world/) |

## Verified Client Rules & Boundaries

- **Survivors (`WorkerData.GetBenefitValueByBuildAndBenefitId`)**: Assigned survivor buffs sum all `WorkerStar.benefit` entries of matching `Type` at that survivor's star (`0..25`, where `5★ = 25`). `DefineBenefit.paramType = 3` (including `20006` Free Building Speedup Time `+`) is stored in **seconds** in `WorkerStar`; the Survivors tool converts `20006` seconds to minutes (`seconds / 60`) when passing `?sFood=&sMetal=&sOil=&sFree=` to Producer ROI.
- **Exclusive Weapons & Wall of Honor (`HonorWallUIUtil`)**: Exclusive weapons require 50 matching shards to unlock Lv.1 (`HeroExclusive`), then upgrade through Lv.30 (`HeroExclusiveGearLevel`); All-Squad Strengthen tracks (`ATK`, `HP`, `DEF`, Lv.1–300) report both `all_heroes_value` (`Source 707`) and `owner_value` (`Source 708`). `HonorWallUIUtil.quality2benefitIndex` maps Hero quality `3 → 1` (SR), `4 → 2` (SSR), and `5 → 3` (UR).
- **Decorations (`DecorateUpgrade`)**: Cost on row `i` is paid to advance to row `i+1`; the final row has `cost = 0`. Both base `benefit` and star-milestone `extrabenefit` are summed at the target state.
- **VS Duel (`ActivityTarget` + `PointSource`)**: Global `Points Buff` (`6004`) applies to every action carrying `6004` in `benefitIds` and excludes Diamond pack purchases (`PointSource` `1366`). Daily chests `4–6` and `7–9` are gated behind `CollegeTech` `9004` and `9010`.
- **Alliance Tech (`UnionTech`)**: `UnionTechType` defines 4 categories (`General`, `Resources`, `Troops`, `Battle`), with 58 technologies across the first 3 trees and 0 technologies under `Battle` in build 362.
- **Capitol Decrees (`ActivityTempleBattleKingDecree`)**: 6 active localized decrees are published; IDs 8–9 lack English localization in build 362 and are excluded.

## Reproduce & Verify

With the matching private local archive and `ZR_TABLE_KEY` outside the repository:

```sh
uv run --with UnityPy==1.25.4 --with pycryptodome python tools/prepare_live_inputs.py expanded /private/zroute-archive /private/expanded-live
python3 tools/build_expanded_362.py /private/expanded-live
node tools/check_expanded_362.mjs
```
