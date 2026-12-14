#!/usr/bin/env python3
"""Build data/career_skills.json from live Season 1 / Season 2 Profession Lua tables."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / "tools"
sys.path.insert(0, str(TOOLS))

import lua54_tables as L

LIVE_ROOT = Path("/home/jeff/backups/zroute-post-launch-V202612130146/extracted-live")
CFG_DIR = LIVE_ROOT / "Lua" / "Ability" / "Config"
LANG_HMI = LIVE_ROOT / "Json" / "lang_hmi_en.json"
OUT_PATH = ROOT / "data" / "career_skills.json"

TAG_RE = re.compile(r"</?(?:color|link|u|b|i|size)(?:\s*=[^>]*)?>", re.IGNORECASE)
ROMAN_TRANS = str.maketrans({
    "\u2160": "I", "\u2161": "II", "\u2162": "III", "\u2163": "IV",
    "\u2164": "V", "\u2165": "VI", "\u2166": "VII", "\u2167": "VIII",
    "\u2168": "IX", "\u2169": "X", "\u216a": "XI", "\u216b": "XII",
})
CJK_RE = re.compile(r"[\u4e00-\u9fff\u3400-\u4dbf]")
PH_RE = re.compile(r"\{\d+\}")


def clean_str(text: str) -> str:
    s = str(text or "").translate(ROMAN_TRANS)
    s = TAG_RE.sub("", s)
    s = " ".join(s.split()).strip()
    if CJK_RE.search(s):
        raise ValueError(f"CJK leaked in career skill string: {s}")
    if PH_RE.search(s):
        raise ValueError(f"Unfilled placeholder in career skill string: {s}")
    return s


def load_lua_table(filename: str, key: str):
    raw = (CFG_DIR / filename).read_bytes()
    return L.rows(L.parse(L.restore(raw))[key])


def normalize_seq(val):
    if isinstance(val, dict):
        return [val[k] for k in sorted(val.keys(), key=lambda x: int(x) if str(x).isdigit() else str(x))]
    if isinstance(val, list):
        return val
    return []


def resolve_tree(belong_raw) -> str:
    vals = {int(v) for v in normalize_seq(belong_raw) if str(v).isdigit()}
    if vals == {1}:
        return "engineer"
    if vals == {2}:
        return "war-leader"
    if 1 in vals and 2 in vals:
        return "shared"
    return "engineer" if 1 in vals else "war-leader"


def main():
    hmi_rows = json.loads(LANG_HMI.read_text(encoding="utf-8")).get("datas", [])
    en_map = {str(r["id"]): str(r.get("en", "")) for r in hmi_rows if isinstance(r, dict) and r.get("id")}

    prof_skills = load_lua_table("ProfessionSkill.lua", "ProfessionSkill")
    prof_levels = load_lua_table("ProfessionSkillLevel.lua", "ProfessionSkillLevel")
    season_info = load_lua_table("SeasonProfessionInfo.lua", "SeasonProfessionInfo")
    class_xp = load_lua_table("ProfessionLevel.lua", "ProfessionLevel")

    ranks_by_skill = {}
    for row in prof_levels.values():
        sid = int(row["skillID"])
        ranks_by_skill.setdefault(sid, []).append(row)

    tree_order = {"engineer": 0, "war-leader": 1, "shared": 2}
    skills_out = []

    for sid, row in prof_skills.items():
        sid = int(sid)
        tree = resolve_tree(row.get("belong"))
        name_key = str(row.get("name", ""))
        name = clean_str(en_map.get(name_key, name_key))

        icon_rel = f"assets/season-1/icons/{sid}.webp"
        if not (ROOT / icon_rel).is_file():
            if tree == "war-leader":
                icon_rel = "assets/season-1/icons/class-war-leader.webp"
            elif tree == "shared":
                icon_rel = "assets/season-1/icons/class-shared.webp"
            else:
                icon_rel = "assets/season-1/icons/class-engineer.webp"

        rank_rows = sorted(ranks_by_skill.get(sid, []), key=lambda r: int(r["level"]))
        ranks_out = []
        for rr in rank_rows:
            desc_key = str(rr.get("description", ""))
            tmpl = en_map.get(desc_key, desc_key)
            vals = normalize_seq(rr.get("descriptionValue"))
            for i, val in enumerate(vals):
                tmpl = tmpl.replace(f"{{{i}}}", str(val))
            ranks_out.append({
                "rank": int(rr["level"]),
                "effect": clean_str(tmpl),
            })

        skills_out.append({
            "id": sid,
            "tree": tree,
            "valid_season": int(row.get("validSeason", 0)),
            "require_level": int(row.get("requireLevel", 1)),
            "max_rank": len(ranks_out) if ranks_out else 1,
            "active": bool(int(row.get("useType", 0)) > 0 or int(row.get("cd", 0)) > 0),
            "cooldown_sec": int(row.get("cd", 0)),
            "name": name,
            "icon": icon_rel,
            "ranks": ranks_out,
        })

    skills_out.sort(key=lambda s: (tree_order.get(s["tree"], 9), s["require_level"], s["id"]))

    s1_cap = int(season_info.get(1, {}).get("professionLevelMax", 40))
    s2_cap = int(season_info.get(2, {}).get("professionLevelMax", 70))

    level_exp = [
        {"level": int(r["id"]), "exp": int(r["exp"])}
        for _, r in sorted(class_xp.items(), key=lambda kv: int(kv[0]))
    ]

    doc = {
        "source": "V202612130146",
        "season_caps": {"S1": s1_cap, "S2": s2_cap},
        "classes": [
            {"id": "engineer", "name": "Engineer", "icon": "assets/season-1/icons/class-engineer.webp"},
            {"id": "war-leader", "name": "War Leader", "icon": "assets/season-1/icons/class-war-leader.webp"},
            {"id": "shared", "name": "Shared Season 1", "icon": "assets/season-1/icons/class-shared.webp"},
        ],
        "level_exp": level_exp,
        "skills": skills_out,
    }

    OUT_PATH.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_PATH.relative_to(ROOT)}: {len(skills_out)} skills (S1 cap {s1_cap}, S2 cap {s2_cap})")


if __name__ == "__main__":
    main()
