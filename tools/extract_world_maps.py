#!/usr/bin/env python3
"""Extract all 486 Mech Cities, adjacency links, rally/defense monsters, and 60 guard squad profiles into data/world_maps.json."""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import lua54_tables as lt  # noqa: E402

BACKUP = Path("/home/jeff/backups/zroute-post-launch-V202612130146")
LIVE = BACKUP / "extracted-live"
CFG = LIVE / "Lua" / "Ability" / "Config"
JSON_DIR = LIVE / "Json"
OUT = ROOT / "data" / "world_maps.json"

TAG_RE = re.compile(r"</?(?:color|link|u|b|i|size)(?:\s*=[^>]*)?>", re.IGNORECASE)
CJK_RE = re.compile(r"[\u4e00-\u9fff\u3400-\u4dbf]+")


def clean_str(s):
    if s is None:
        return ""
    s = TAG_RE.sub("", str(s)).strip()
    return CJK_RE.sub("", s).strip()


def load_en():
    en = {}
    for p in sorted(JSON_DIR.glob("lang_*_en.json")):
        data = json.loads(p.read_text(encoding="utf-8"))
        for row in data.get("datas", []):
            if isinstance(row, dict) and row.get("id"):
                en[str(row["id"])] = clean_str(row.get("en", ""))
    return en


def load_rows(name):
    cand = CFG / f"{name}.lua"
    raw = lt.restore(cand.read_bytes())
    parsed = lt.parse(raw)
    obj = parsed[name] if isinstance(parsed, dict) and name in parsed else parsed
    r = lt.rows(obj)
    return list(r.values()) if isinstance(r, dict) else [x for x in r if isinstance(x, dict)]


def main():
    en = load_en()
    world_sys = json.loads((ROOT / "data" / "world_systems.json").read_text(encoding="utf-8"))

    nerfed_ids = {}
    for g in world_sys.get("mech_cities", {}).get("city_groups", []):
        if g.get("nerfed_from_hp"):
            for cid in g.get("sample_ids", []):
                nerfed_ids[int(cid)] = int(g["nerfed_from_hp"])

    benefits_map = {}
    for b in load_rows("DefineBenefit"):
        bid = b.get("id")
        if bid:
            nm = clean_str(en.get(str(b.get("name", "")), "")) or clean_str(en.get(f"benefit_{bid}", ""))
            benefits_map[int(bid)] = nm or f"Benefit #{bid}"

    mc_levels_raw = load_rows("MechCityLevel")
    levels = []
    lv_lookup = {}
    for r in mc_levels_raw:
        t = int(r.get("seasonTemplate", 0) or 0)
        lv = int(r.get("level", 1) or 1)
        row = {
            "season_template": t,
            "level": lv,
            "open_day": int(r.get("openDay", 0) or 0),
            "declare_need_power": int(r.get("declareNeedPower", 0) or 0),
            "recommend_power": int(r.get("recommendPower", 0) or 0),
            "soldier_death_rate": float(r.get("soldierDeathRate", 0.2) or 0.2),
            "rally_limit": int(r.get("rallyLimit", 5) or 5),
        }
        levels.append(row)
        lv_lookup[(t, lv)] = row

    rallies = {int(r["id"]): r for r in load_rows("SlgRallyInfo") if r.get("id")}
    monsters = {int(r["id"]): r for r in load_rows("SlgMonsterInfo") if r.get("id")}

    cities_raw = sorted(load_rows("MechCity"), key=lambda x: int(x.get("id", 0) or 0))
    cities = []
    for c in cities_raw:
        cid = int(c["id"])
        t = int(c.get("seasonTemplate", 0) or 0)
        lv = int(c.get("level", 1) or 1)
        nm = clean_str(en.get(str(c.get("name", "")), "")) or f"City #{cid}"
        adj = sorted(int(v) for v in (c.get("AdjacentCities") or {}).values() if v)
        rl_id = int(c.get("rallyId", 0) or 0)
        rl = rallies.get(rl_id, {})
        rl_name = clean_str(en.get(str(rl.get("name", "")), "")) or ""
        rec_pwr = int(rl.get("recAbility") or lv_lookup.get((t, lv), {}).get("recommend_power", 0) or 0)

        def_id = int(c.get("defenceNPCId", 0) or 0)
        def_rl = rallies.get(def_id, {})
        def_pwr = int(def_rl.get("recAbility", 0) or 0)

        ben_parts = []
        for entry in (c.get("benefit") or {}).values():
            if isinstance(entry, dict):
                bt = int(entry.get("Type", 0) or 0)
                bv = float(entry.get("Value", 0) or 0)
                bname = benefits_map.get(bt, f"Buff #{bt}")
                val_str = f"+{bv * 100:.1f}%" if 0 < bv < 10 else f"+{bv:g}"
                ben_parts.append(f"{bname} {val_str}")

        cities.append({
            "id": cid,
            "t": t,
            "lv": lv,
            "area": int(c.get("area", 0) or 0),
            "name": nm,
            "x": int(c.get("X", 0) or 0),
            "y": int(c.get("Y", 0) or 0),
            "hp": int(c.get("hp", 0) or 0),
            "nerfed_from": nerfed_ids.get(cid, 0),
            "adj": adj,
            "rec_power": rec_pwr,
            "def_power": def_pwr,
            "rally_name": rl_name,
            "benefit": "; ".join(ben_parts) if ben_parts else "Territory Control",
            "max_march": int(c.get("maxMarchNum", 10) or 10),
        })

    # Guard profiles (60 groups)
    guard_raw = load_rows("MechCityGuard")
    g_by_id = defaultdict(list)
    for r in guard_raw:
        g_by_id[int(r["group"])].append(r)

    guard_profiles = []
    for gid, sqs in sorted(g_by_id.items()):
        rec_powers = []
        v_nums = []
        sample_name = ""
        for sq in sqs:
            m = monsters.get(int(sq.get("slgMonsterID", 0) or 0), {})
            if not sample_name:
                sample_name = clean_str(en.get(str(m.get("name", "")), ""))
            if m.get("recAbility"):
                rec_powers.append(int(m["recAbility"]))
            if m.get("virusNum"):
                v_nums.append(int(m["virusNum"]))
        guard_profiles.append({
            "group": gid,
            "squads": len(sqs),
            "total_hp": sum(int(s.get("hp", 0) or 0) for s in sqs),
            "sample_monster": sample_name or f"Guard #{gid}",
            "min_rec_power": min(rec_powers) if rec_powers else 0,
            "max_rec_power": max(rec_powers) if rec_powers else 0,
            "virus_num": max(v_nums) if v_nums else 0,
        })

    payload = {
        "source": world_sys.get("source", {}),
        "bounds": {"minX": 0, "maxX": 1000, "minY": 0, "maxY": 1000},
        "levels": levels,
        "cities": cities,
        "guard_profiles": guard_profiles,
    }
    OUT.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size / 1024.0:.1f} KB) | cities={len(cities)} | guards={len(guard_profiles)}")


if __name__ == "__main__":
    main()
