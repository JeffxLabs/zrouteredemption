#!/usr/bin/env python3
"""Build data/season2_polar.json from verified V202612221423 Polar Storm tables."""
import collections
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import lua54_tables as lt  # noqa: E402

BACKUP = Path("/home/jeff/backups/zroute-post-launch-V202612221423")
LIVE = BACKUP / "extracted-live"
CFG = LIVE / "Lua" / "Ability" / "Config"
JSON_DIR = LIVE / "Json"
OUT = ROOT / "data" / "season2_polar.json"

ROMAN_MAP = str.maketrans({
    "\u2160": "I", "\u2161": "II", "\u2162": "III", "\u2163": "IV",
    "\u2164": "V", "\u2165": "VI", "\u2166": "VII", "\u2167": "VIII",
    "\u2168": "IX", "\u2169": "X", "\u216a": "XI", "\u216b": "XII",
})
TAG_RE = re.compile(r"</?(?:color|link|u|b|i|size)(?:\s*=[^>]*)?>", re.IGNORECASE)
PH_RE = re.compile(r"\{\d+\}")
CJK_RE = re.compile(r"[\u4e00-\u9fff\u3400-\u4dbf]+")

S2_RES_NAMES = {
    1: "Food",
    2: "Metal",
    3: "Oil",
    5: "Hero EXP",
    209: "Profession EXP",
    232: "Combustible Ice",
    233: "Titanium Alloy",
}


def clean_str(val):
    s = str(val or "")
    s = TAG_RE.sub("", s)
    s = s.translate(ROMAN_MAP)
    s = CJK_RE.sub("", s)
    s = s.replace("\u3000", " ").replace("\xa0", " ").strip()
    return re.sub(r"[ \t]{2,}", " ", s)


def as_list(v):
    if isinstance(v, list):
        return v
    if isinstance(v, dict):
        return [v[k] for k in sorted(v, key=lambda x: int(x) if str(x).isdigit() else str(x))]
    return []


def load_tbl(name):
    raw = (CFG / f"{name}.lua").read_bytes()
    parsed = lt.parse(lt.restore(raw))
    tbl = parsed.get(name) if isinstance(parsed, dict) else None
    if tbl is None:
        tbl = next(iter(parsed.values()))
    return lt.rows(tbl)


def load_en():
    en = {}
    for p in sorted(JSON_DIR.glob("lang_*_en.json")):
        obj = json.loads(p.read_text(encoding="utf-8"))
        for row in obj.get("datas", []):
            if isinstance(row, dict) and "id" in row and "en" in row:
                en[row["id"]] = row["en"]
    return en


def fmt_cost(c):
    tid = c.get("type")
    return {
        "type": tid,
        "name": S2_RES_NAMES.get(tid) or c.get("type_name") or f"Resource {tid}",
        "count": int(c.get("count", 0) or 0),
    }


def fmt_rewards(raw_rew, items_by_id, en):
    out = []
    for r in as_list(raw_rew):
        if not isinstance(r, dict):
            continue
        iid = r.get("id") or ""
        cnt = int(r.get("count", 0) or 0)
        if iid:
            nm = clean_str(en.get(str(items_by_id.get(iid, {}).get("name", "")), iid))
            out.append({"id": iid, "name": nm, "count": cnt})
        elif r.get("type"):
            tid = int(r["type"])
            out.append({"id": f"res_{tid}", "name": S2_RES_NAMES.get(tid, f"Resource {tid}"), "count": cnt})
    return out


def format_task_desc(template, target):
    s = clean_str(template)
    s = re.sub(r"\s*\(\{0\}/\{1\}\)\s*$", "", s)
    s = s.replace("{1}", str(target)).replace("{0}", str(target))
    s = PH_RE.sub(str(target), s)
    return s.strip()


def main():
    en = load_en()
    sources = json.loads((ROOT / "data/build-362-sources.json").read_text())["source"]
    prog = json.loads((ROOT / "data/progression.json").read_text())
    prog_blds = {b["id"]: b for b in prog["buildings"]}
    items_by_id = load_tbl("Item")

    # 1. Personal High-Temperature Furnace (Building 20016 + BFPersonalFurnace Lv.1-30)
    pf_tbl = load_tbl("BFPersonalFurnace")
    pf_prog = {lv["level"]: lv for lv in prog_blds[20016]["levels"]}
    furnace_levels = []
    for lv in range(1, 31):
        r = pf_tbl.get(lv, {})
        pl = pf_prog.get(lv, {})
        bens = as_list(r.get("levelBenefit"))
        res_bonus = sum(int(b.get("Value", 0) or 0) for b in bens if int(b.get("Type", 0) or 0) == 50005)
        furnace_levels.append({
            "level": lv,
            "ability": int(pl.get("ability", 0) or 0),
            "base_time_seconds": int(pl.get("base_time_seconds", 0) or 0),
            "costs": [fmt_cost(c) for c in pl.get("costs", [])],
            "startup_temp_c": float(r.get("startupTemperature", 0) or 0),
            "overload_temp_c": float(r.get("overloadTemperature", 0) or 0),
            "normal_ice_per_min": int(r.get("normalConsumption", 0) or 0),
            "overload_ice_per_min": int(r.get("overloadConsumption", 0) or 0),
            "virus_resistance": res_bonus,
        })

    # 2. Titanium Alloy Factories (20017..20021 + BFTitaniumAlloyFactory Lv.1-30)
    taf_tbl = load_tbl("BFTitaniumAlloyFactory")
    tf_prog = {lv["level"]: lv for lv in prog_blds[20017]["levels"]}
    factory_levels = []
    for lv in range(1, 31):
        r = taf_tbl.get(lv, {})
        pl = tf_prog.get(lv, {})
        speed_per_h = int(r.get("speed", 0) or 0)
        max_sec = int(r.get("productMaxTime", 0) or 0)
        factory_levels.append({
            "level": lv,
            "speed_per_hour": speed_per_h,
            "max_storage_hours": round(max_sec / 3600.0, 2) if max_sec else 0,
            "max_storage": round(speed_per_h * (max_sec / 3600.0)) if max_sec else 0,
            "ability": int(pl.get("ability", 0) or 0),
            "base_time_seconds": int(pl.get("base_time_seconds", 0) or 0),
            "costs": [fmt_cost(c) for c in pl.get("costs", [])],
        })
    factory_buildings = [
        {
            "id": bid,
            "name": clean_str(prog_blds[bid]["name"]),
            "max_level": len(prog_blds[bid]["levels"]),
            "unlock": (
                f"Factory #{bid - 20017} Lv.15" if bid in (20018, 20019, 20020)
                else ("Season Weekly Card + HQ Lv.10" if bid == 20021 else "HQ Lv.10 + Alliance Furnace Lv.1")
            ),
        }
        for bid in range(20017, 20022)
    ]

    # 3. Season 2 Unit Bases (20022..20025)
    unit_bases = {
        "buildings": [
            {
                "id": bid,
                "name": clean_str(prog_blds[bid]["name"]),
                "max_level": len(prog_blds[bid]["levels"]),
            }
            for bid in range(20022, 20026)
        ],
        "faction_base_levels": [
            {
                "level": lv["level"],
                "ability": int(lv.get("ability", 0) or 0),
                "base_time_seconds": int(lv.get("base_time_seconds", 0) or 0),
                "costs": [fmt_cost(c) for c in lv.get("costs", [])],
            }
            for lv in prog_blds[20023]["levels"]
        ],
    }

    # 4. Blizzards, Cold States & City Temperature Zones
    snow_rows = [
        {
            "wave": int(r["id"]),
            "day": int(r["day"]),
            "level": int(r["level"]),
            "temperature_c": float(r["temperature"]),
            "notice_sec": int(r["notTime"]),
            "prep_sec": int(r["preTime"]),
            "duration_sec": int(r["startTime"]),
            "recovery_sec": int(r["endTime"]),
        }
        for r in sorted(load_tbl("SeasonSnowActivity").values(), key=lambda x: x["id"])
    ]
    cold_states = [
        {
            "id": int(r["id"]),
            "name": clean_str(en.get(r.get("name", ""), r.get("name", ""))),
            "transition_sec": int(r.get("time", 0) or 0),
            "ice_durability": int(r.get("ice", 0) or 0),
            "description": clean_str(en.get(r.get("des2", ""), r.get("des2", ""))),
        }
        for r in sorted(load_tbl("S2ColdBaseState").values(), key=lambda x: x["id"])
        if r.get("name")
    ]
    city_zones = [
        {
            "tier": int(r["id"]),
            "name": clean_str(en.get(r.get("des", ""), r.get("des", ""))),
            "blizzard_temp_c": float(r["temperature"]),
            "post_blizzard_delta_c": float(r["afterTemperature"]),
        }
        for r in sorted(load_tbl("S2ColdCityTemperature").values(), key=lambda x: x["id"])
    ]
    tp_raw = {k: v["value"] for k, v in load_tbl("TemperatureParameter").items()}
    temp_params = {
        "cold_away_ice_c": int(tp_raw.get("S2_Cold_Away_Ice", -20)),
        "cold_away_fire_c": int(tp_raw.get("S2_Cold_Away_Fire", 50)),
        "blackland_temp_c": int(tp_raw.get("S2_Cold_BlackLand_temperature", -80)),
        "freezing_threshold_c": int(tp_raw.get("S2_Cold_Temperature_Low", -30)),
        "burning_threshold_c": int(tp_raw.get("S2_Cold_Temperature_High", 50)),
        "clear_ice_stamina": int(tp_raw.get("S2_Cold_ClearIce_Cost", 5)),
        "clear_ice_durability": int(tp_raw.get("S2_Cold_ClearIce_Durable", 1000)),
        "overload_ice_cost": int(tp_raw.get("S2_Cold_Fire_Cost", 100)),
        "monster_battle_temp_c": int(tp_raw.get("S2_Cold_MonsterBattle", -5)),
        "monster_fail_temp_c": int(tp_raw.get("S2_Cold_MonsterBattle_Fail", -10)),
        "def_fail_drop_c": int(tp_raw.get("S2_Cold_Def_Fail", 10)),
    }

    # 5. Restart Nuclear Furnace
    nf_raw = {k: v["value"] for k, v in load_tbl("RestartNuclearFurnaceParameter").items()}
    nf_params = {k: v for k, v in sorted(nf_raw.items()) if isinstance(v, (int, float, str)) and not CJK_RE.search(str(v))}
    nf_tasks = [
        {
            "id": int(r["id"]),
            "type": int(r["type"]),
            "target": int(r["target"]),
            "description": format_task_desc(en.get(r["desc1"], r["desc1"]), r["target"]),
            "rewards": fmt_rewards(r.get("reward"), items_by_id, en),
        }
        for r in sorted(load_tbl("RestartNuclearFurnaceTask").values(), key=lambda x: x["id"])
    ]

    # 6. Camp Contest
    cc_stages = [
        {"id": int(r["id"]), "activity": int(r["activity"]), "type": int(r["type"])}
        for r in sorted(load_tbl("CampContestStage").values(), key=lambda x: x["id"])
    ]
    cc_scores = [
        {
            "id": int(r["id"]),
            "type": int(r["type"]),
            "score": int(r["score"]),
            "description": clean_str(en.get(r["desc"], r["desc"])),
        }
        for r in sorted(load_tbl("CampContestScore").values(), key=lambda x: x["id"])
    ]
    cc_rewards = [
        {
            "id": int(r["id"]),
            "type": int(r["type"]),
            "rewards": fmt_rewards(r.get("reward"), items_by_id, en),
        }
        for r in sorted(load_tbl("CampContestReward").values(), key=lambda x: x["id"])
    ]
    cc_achievements = [
        {
            "id": int(r["id"]),
            "description": clean_str(en.get(r["desc"], r["desc"])),
            "target": as_list(r.get("target")),
        }
        for r in sorted(load_tbl("CampContestAchievement").values(), key=lambda x: x["id"])
    ]

    # 7. Radar Survival & Chapters
    radar_meters = [
        {
            "id": int(r["id"]),
            "name": clean_str(en.get(r["name"], r["name"])),
            "initial": int(r["initialValue"]),
            "description": clean_str(en.get(r["description"], r["description"])),
            "fail_title": clean_str(en.get(r["failTitle"], r["failTitle"])),
            "fail_description": clean_str(en.get(r["failDescription"], r["failDescription"])),
        }
        for r in sorted(load_tbl("RadarEventSurvive").values(), key=lambda x: x["id"])
    ]
    radar_chests = [
        {
            "tier": int(r["id"]),
            "min_score": int(r["valueMin"]),
            "max_score": int(r["valueMax"]),
            "chest_upgrade": int(r["chestUpgrade"]),
            "duration_min": int(r["duration"]),
            "benefits": [
                {"type": int(b["Type"]), "value": float(b["Value"])}
                for b in as_list(r.get("benefit")) if isinstance(b, dict)
            ],
        }
        for r in sorted(load_tbl("RadarEventChest").values(), key=lambda x: x["id"])
    ]
    rn_by_group = collections.defaultdict(list)
    for r in load_tbl("RadarEventNew").values():
        rn_by_group[int(r["group"])].append(r)
    radar_chapters = []
    for gid, lst in sorted(rn_by_group.items()):
        sample_names = []
        for r in sorted(lst, key=lambda x: x["id"]):
            nm = clean_str(en.get(r.get("name", ""), ""))
            if nm and nm not in sample_names:
                sample_names.append(nm)
            if len(sample_names) >= 2:
                break
        radar_chapters.append({
            "group": gid,
            "event_count": len(lst),
            "titles": sample_names or [f"Chapter {gid}"],
        })

    # 8. Season Alliance Skill (Missile)
    sas_rows = []
    for r in sorted(load_tbl("SeasonAllianceSkill").values(), key=lambda x: x["id"]):
        sas_rows.append({
            "id": int(r["id"]),
            "union_job": int(r["unionJob"]),
            "cooldown_sec": int(r["cd"]),
            "prep_sec": int(r["preTime"]),
            "flight_sec": int(r["flyTime"]),
            "range_tiles": int(r["range"]),
            "damage": int(r["damage"]),
            "blast_delay_ms": int(r["blastTime"]),
            "scorch_duration_sec": int(r["blackTime"]),
        })

    payload = {
        "source": {
            "catalog": sources["catalog_version"],
            "catalog_sha256": sources["catalog_sha256"],
        },
        "personal_furnace": {
            "building_id": 20016,
            "name": clean_str(prog_blds[20016]["name"]),
            "levels": furnace_levels,
        },
        "titanium_factory": {
            "buildings": factory_buildings,
            "levels": factory_levels,
        },
        "unit_bases": unit_bases,
        "blizzards": {
            "waves": snow_rows,
            "base_states": cold_states,
            "city_zones": city_zones,
            "parameters": temp_params,
        },
        "nuclear_furnace": {
            "parameters": nf_params,
            "tasks": nf_tasks,
        },
        "camp_contest": {
            "stages": cc_stages,
            "scores": cc_scores,
            "rewards": cc_rewards,
            "achievements": cc_achievements,
        },
        "radar_survival": {
            "total_events": sum(c["event_count"] for c in radar_chapters),
            "meters": radar_meters,
            "chest_tiers": radar_chests,
            "chapters": radar_chapters,
        },
        "alliance_skill": sas_rows,
    }
    OUT.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size / 1024:.1f} KB) | furnace={len(furnace_levels)} | blizzards={len(snow_rows)} | nf_tasks={len(nf_tasks)} | radar_events={payload['radar_survival']['total_events']}")


if __name__ == "__main__":
    main()
