#!/usr/bin/env python3
"""
ZR:Reference Zero-Mod Account Capture & Parser Companion (v1)
Works with the stock official Z Route: Redemption app — no modified APK, no root,
no TLS interception, and no synthetic tap automation.

Modes:
  --adb              Interactive read-only `adb exec-out screencap -p` capture
  --folder <dir>     Run local tesseract OCR across PNG/JPG/WEBP screenshots
  --text <path>      Parse plain text / iOS Live Text / Google Lens output files
  --watch            Keep watching --folder for new screenshots until Ctrl+C
"""
import argparse
import datetime
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

BASE_DATA_URL = "https://jeffxlabs.github.io/zrouteredemption/data"
CATALOG_FILES = (
    "heroes_directory.json",
    "progression.json",
    "research_layout.json",
    "career_skills.json",
    "fighter.json",
    "equipment.json",
    "gear-guide.json",
    "exclusive_honor.json",
    "survivors.json",
)
BASE_BUILDING_IDS = [1002, 1004, 1006, 1007, 1010, 1020, 5006, 5013, 5031, 5044, 5045, 5046]
BASE_RESEARCH_IDS = [1001, 1008, 1015, 1022]

HERO_TYPO_MAP = {
    "luclan": "lucian",
    "v1ctor": "victor",
    "vlctor": "victor",
    "m0nroe": "monroe",
    "monr0e": "monroe",
    "k1m mina": "kim mina",
    "k1m": "kim mina",
    "kim": "kim mina",
    "t0xina": "toxina",
    "arn0ld": "arnold",
    "jacks0n": "jackson",
}

BUILDING_ALIASES = {
    1001: ["base", "hq", "command center", "headquarters"],
    1002: ["defense line", "wall"],
    1004: ["hospital", "medical bay"],
    1006: ["radar", "radar station"],
    1007: ["alpha research division", "research division", "institute", "research lab"],
    1010: ["alliance center", "alliance hall"],
    1020: ["soldier training camp", "training camp", "barracks"],
    5006: ["drill ground", "drill grounds"],
    5013: ["squad 1", "squad i", "first squad"],
    5031: ["engineering department", "engineering dept"],
    5044: ["warrior training center", "warrior center"],
    5045: ["assault training center", "assault center"],
    5046: ["tactical training center", "tactical center"],
}


def resolve_catalog_dir(explicit: str | None) -> Path:
    if explicit:
        p = Path(explicit).expanduser().resolve()
        if not p.is_dir():
            raise SystemExit(f"Catalog directory not found: {p}")
        return p

    here = Path(__file__).resolve().parent
    for candidate in (here.parent / "data", Path.cwd() / "data"):
        if (candidate / "career_skills.json").is_file() and (candidate / "heroes_directory.json").is_file():
            return candidate

    cache_dir = Path.home() / ".cache" / "zr-capture"
    cache_dir.mkdir(parents=True, exist_ok=True)
    for fname in CATALOG_FILES:
        dst = cache_dir / fname
        if not dst.is_file():
            url = f"{BASE_DATA_URL}/{fname}"
            print(f"Downloading public ZR catalog {fname} -> {dst}", file=sys.stderr)
            with urllib.request.urlopen(url, timeout=20) as resp:
                dst.write_bytes(resp.read())
    return cache_dir


def load_catalogs(cat_dir: Path) -> dict:
    cats = {}
    for fname in CATALOG_FILES:
        p = cat_dir / fname
        if p.is_file():
            cats[fname] = json.loads(p.read_text(encoding="utf-8"))
        else:
            cats[fname] = {}
    return cats


def normalize_text(raw: str) -> str:
    trans = str.maketrans({
        "\u2160": "I", "\u2161": "II", "\u2162": "III", "\u2163": "IV", "\u2164": "V",
        "\u2165": "VI", "\u2166": "VII", "\u2167": "VIII", "\u2168": "IX", "\u2169": "X",
        "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"',
        "\u2605": "★", "\u2606": "★", "\u272f": "★", "\u2b50": "★",
    })
    s = str(raw or "").translate(trans).replace("\r\n", "\n").replace("\r", "\n")
    s = re.sub(r"[|¦]", " ", s)
    s = re.sub(r"\b(?:Lv|LV|Level|LVL)\.?\s*[:.]?\s*(\d+)", r"Lv.\1", s, flags=re.I)
    s = re.sub(r"(?m)(^|\s)([OlI])/(\d{1,2})\b", lambda m: f"{m.group(1)}{'0' if m.group(2) == 'O' else '1'}/{m.group(3)}", s)
    return s


def parse_compact_number(token: str) -> int | None:
    m = re.match(r"^\s*(\d+(?:\.\d+)?)\s*([KMB])?\s*$", token.replace(",", ""), re.I)
    if not m:
        return None
    mult = {"k": 1000, "m": 1_000_000, "b": 1_000_000_000}.get((m.group(2) or "").lower(), 1)
    return int(round(float(m.group(1)) * mult))


def clean_match_str(s: str) -> str:
    s = s.lower().replace("'", "").replace('"', "")
    s = re.sub(r"[^a-z0-9\s.+\-★/γ]", " ", s)
    return " ".join(s.split()).strip()


def trailing_suffix(s: str) -> str:
    m = re.search(r"(?:^|\s)(i|ii|iii|iv|v|\d+)$", s.strip(), re.I)
    return m.group(1).upper() if m else ""


def levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + (0 if ca == cb else 1)))
        prev = cur
    return prev[-1]


def fuzzy_find(query: str, entries: list[dict], key: str = "name", min_score: float = 0.78):
    q = clean_match_str(query)
    if len(q) < 3:
        return None
    q_suf = trailing_suffix(q)
    best, best_sc = None, 0.0
    for ent in entries:
        t = clean_match_str(ent[key])
        if not t:
            continue
        t_suf = trailing_suffix(t)
        if t_suf and q_suf and t_suf != q_suf:
            continue
        if q == t:
            return ent
        if t in q and len(t) >= 5:
            if 0.94 > best_sc:
                best, best_sc = ent, 0.94
            continue
        sc = 1.0 - levenshtein(q, t) / max(len(q), len(t))
        if sc > best_sc:
            best, best_sc = ent, sc
    return best if best and best_sc >= min_score else None


def empty_bundle(cats: dict) -> dict:
    buildings = {b["id"]: b for b in cats.get("progression.json", {}).get("buildings", [])}
    return {
        "format": "zr-account-bundle",
        "version": 1,
        "updatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z"),
        "source": "zr_capture.py",
        "profile": {
            "hq": 25,
            "troopTier": 8,
            "squadPowerM": 12.0,
            "vip": 8,
            "giftLevel": 15,
            "season": "S1",
            "serverDay": 60,
            "buildSpeed": 50,
            "researchSpeed": 50,
            "trainSpeed": 50,
        },
        "base": {
            "schema": "zroute-base-planner",
            "version": 1,
            "clientVersion": "1.44.05",
            "mode": "building-levels",
            "currentBase": 25,
            "targetBase": 30,
            "builderSlots": 1,
            "vipLevel": 8,
            "researchLevels": {str(r): 0 for r in BASE_RESEARCH_IDS},
            "freeFinishMinutes": 0,
            "otherBuildingSpeedPercent": 50,
            "buildingLevels": {str(bid): buildings.get(bid, {}).get("initial_level", 0) for bid in BASE_BUILDING_IDS},
            "buildingOverrides": {},
        },
        "heroes": {"squad": [0, 0, 0, 0, 0], "roster": {}},
        "research": {"tree": 1, "speed": 50, "scope": "tree", "plan": {}},
        "career": {"activeClass": "engineer", "classLevel": 1, "season": "S1", "skills": {}},
        "fighter": {
            "format": "zroute-fighter-plan",
            "version": 1,
            "name": "zr_capture.py",
            "state": {
                "current": {"level": 1, "components": [0, 0, 0, 0, 0, 0], "evolution": 0, "modules": [{"id": 0, "star": 0} for _ in range(4)]},
                "target": {"level": 1, "components": [0, 0, 0, 0, 0, 0], "evolution": 0, "modules": [{"id": 0, "star": 0} for _ in range(4)]},
                "exp": 0,
                "other": [0, 0, 0],
                "holdings": {"chips": 0, "parts": 0},
            },
        },
        "gear": {
            "planner": {"lines": [], "owned": {}},
            "armory": {
                "team": [{"id": 0, "focus": "normal"} for _ in range(5)],
                "settings": {"goal": "balanced", "physical": 50, "enemy": "players", "faction": "unknown"},
                "inv": [],
            },
            "exclusive": {
                "selectedHeroId": 50011,
                "exFrom": "0", "exTo": "10",
                "strTrack": "10002", "strFrom": "0", "strTo": "20",
                "hwQuality": "5", "hwExtra": False, "hwFrom": "0", "hwTo": "20",
            },
        },
        "survivors": [],
        "cosmetics": [],
    }


def extract_into_bundle(raw_text: str, cats: dict, bundle: dict) -> int:
    text = normalize_text(raw_text)
    lines = [ln.strip() for ln in text.split("\n") if ln.strip()]
    windows = []
    for i, ln in enumerate(lines):
        windows.append((ln, ln))
        if i + 1 < len(lines):
            windows.append((f"{ln} {lines[i + 1]}", ln))

    hits = 0
    prof = bundle["profile"]
    base = bundle["base"]

    for ln in lines:
        if m := re.search(r"\b(?:HQ|Base|Command Center)\s*(?:Lv\.?|Level)?\s*(\d{1,2})\b", ln, re.I):
            lv = int(m.group(1))
            if 1 <= lv <= 30:
                prof["hq"] = lv
                base["currentBase"] = lv
                hits += 1
        if m := re.search(r"\bVIP\s*(?:Lv\.?)?\s*(\d{1,2})\b", ln, re.I):
            v = int(m.group(1))
            if 0 <= v <= 18:
                prof["vip"] = v
                base["vipLevel"] = v
                hits += 1
        if m := re.search(r"\bAlliance\s*Gift\s*(?:Lv\.?)?\s*(\d{1,2})\b", ln, re.I):
            g = int(m.group(1))
            if 1 <= g <= 40:
                prof["giftLevel"] = g
                hits += 1
        if m := re.search(r"\bServer\s*(?:Age|Day)\s*[:.]?\s*(\d{1,3})\b", ln, re.I):
            prof["serverDay"] = min(999, int(m.group(1)))
            hits += 1
        if m := re.search(r"\b(?:Troop\s*Tier|Tier)\s*T?(\d{1,2})\b|\bT(10|[1-9])\s*(?:Troops|Soldiers)\b", ln, re.I):
            t = int(m.group(1) or m.group(2))
            if 1 <= t <= 10:
                prof["troopTier"] = t
                hits += 1
        if m := re.search(r"\b(?:Main\s*Squad|Squad\s*1)\s*(?:Power)?\s*[:.]?\s*([\d,.]+\s*[KMB]?)\b", ln, re.I):
            val = parse_compact_number(m.group(1))
            if val:
                mil = round(val / 1_000_000 if val >= 1000 else val, 2)
                if 0.05 <= mil <= 500:
                    prof["squadPowerM"] = mil
                    hits += 1
        for rx, key in (
            (r"\bBuild(?:ing)?\s*Speed\s*[:+]?\s*(\d+(?:\.\d+)?)\s*%", "buildSpeed"),
            (r"\bResearch\s*Speed\s*[:+]?\s*(\d+(?:\.\d+)?)\s*%", "researchSpeed"),
            (r"\bTrain(?:ing)?\s*Speed\s*[:+]?\s*(\d+(?:\.\d+)?)\s*%", "trainSpeed"),
        ):
            if m := re.search(rx, ln, re.I):
                pct = min(1000, int(round(float(m.group(1)))))
                prof[key] = pct
                if key == "buildSpeed":
                    base["otherBuildingSpeedPercent"] = pct
                elif key == "researchSpeed":
                    bundle["research"]["speed"] = pct
                hits += 1
        if m := re.search(r"\bSeason\s*(S?[012])\b", ln, re.I):
            sv = m.group(1).upper()
            prof["season"] = sv if sv.startswith("S") else f"S{sv}"
            hits += 1

    # Base buildings
    b_map = {b["id"]: b for b in cats.get("progression.json", {}).get("buildings", [])}
    for full, _ in windows:
        m = re.search(r"\bLv\.?\s*(\d{1,2})\b|\b(\d{1,2})\s*/\s*(?:30|1)\b", full, re.I)
        if not m:
            continue
        lv = int(m.group(1) or m.group(2))
        low = full.lower()
        for bid in BASE_BUILDING_IDS:
            aliases = list(BUILDING_ALIASES.get(bid, []))
            if bid in b_map:
                aliases.append(b_map[bid]["name"].lower())
            if any(re.search(rf"\b{re.escape(a)}\b", low) for a in aliases):
                max_lv = b_map.get(bid, {}).get("max_level", 30)
                if 0 <= lv <= max_lv:
                    base["buildingLevels"][str(bid)] = lv
                    hits += 1

    # Research techs
    trees = cats.get("research_layout.json", {}).get("trees", [])
    techs = [dict(t) for tr in trees for t in tr.get("techs", [])]
    for full, ln in windows:
        frac = re.search(r"\b(\d{1,2})\s*/\s*(\d{1,2})\b", full)
        if not frac:
            continue
        c_val, den = int(frac.group(1)), int(frac.group(2))
        cand = re.sub(r"\b\d{1,2}\s*/\s*\d{1,2}\b.*$", "", ln).strip()
        hit = fuzzy_find(cand, techs)
        if hit and den == hit["max_level"] and 0 <= c_val <= hit["max_level"]:
            bundle["research"]["plan"][str(hit["id"])] = {"c": c_val, "t": c_val}
            if hit["id"] in BASE_RESEARCH_IDS:
                base["researchLevels"][str(hit["id"])] = c_val
            hits += 1

    # Career skills
    if m := re.search(r"\b(War Leader|Engineer)\b", text, re.I):
        bundle["career"]["activeClass"] = "war-leader" if "war" in m.group(1).lower() else "engineer"
        hits += 1
    if m := re.search(r"\b(?:Class|Profession)\s*(?:Lv\.?|Level)\s*(\d{1,2})\b", text, re.I):
        clv = int(m.group(1))
        if 1 <= clv <= 70:
            bundle["career"]["classLevel"] = clv
            if clv > 40:
                bundle["career"]["season"] = "S2"
                prof["season"] = "S2"
            hits += 1

    c_skills = cats.get("career_skills.json", {}).get("skills", [])
    for full, ln in windows:
        frac = re.search(r"\b(\d)\s*/\s*(\d)\b", full)
        if not frac:
            continue
        r_val, den = int(frac.group(1)), int(frac.group(2))
        cand = re.sub(r"\b\d\s*/\s*\d\b.*$", "", ln).strip()
        hit = fuzzy_find(cand, c_skills)
        if hit and den == hit["max_rank"] and 1 <= r_val <= hit["max_rank"]:
            bundle["career"]["skills"][str(hit["id"])] = r_val
            hits += 1

    # Heroes & Squad
    hero_list = cats.get("heroes_directory.json", [])
    ex_ids = {w["hero_id"] for w in cats.get("exclusive_honor.json", {}).get("exclusive_weapons", [])}
    by_name = {}
    for h in hero_list:
        by_name.setdefault(h["name"].lower(), []).append(h)

    for full, ln in windows:
        matched = None
        low_ln = ln.lower()
        for nm, arr in by_name.items():
            if re.search(rf"\b{re.escape(nm)}\b", low_ln):
                matched = arr
                break
        if not matched:
            for typo, canon in HERO_TYPO_MAP.items():
                if re.search(rf"\b{re.escape(typo)}\b", low_ln) and canon in by_name:
                    matched = by_name[canon]
                    break
        if not matched:
            continue

        hero_obj = matched[0]
        if len(matched) > 1:
            is_ur = bool(re.search(r"\b(?:UR|31003|Terminator|Mythic|Promoted)\b", full, re.I))
            hero_obj = next((h for h in matched if h["quality"] == (5 if is_ur else 4)), hero_obj)

        lv_m = re.search(r"\bLv\.?\s*(\d{1,3})\b", full, re.I)
        st_m = re.search(r"(\d)\s*★|\b(\d)\s*stars?\b", full, re.I)
        ew_m = re.search(r"\b(?:Exclusive(?:\s*Weapon)?|EW|Weapon)\s*(?:Lv\.?)?\s*(\d{1,2})\b", full, re.I)
        if lv_m or st_m or ew_m:
            hid = str(hero_obj["id"])
            entry = bundle["heroes"]["roster"].get(hid, {
                "owned": True, "level": 1, "stars": 0, "starStep": 0, "skills": [1, 1, 1], "exclusiveLevel": 0, "power": 0,
            })
            if lv_m:
                entry["level"] = max(1, min(175, int(lv_m.group(1))))
            if st_m:
                entry["stars"] = min(5, int(st_m.group(1) or st_m.group(2)))
            if ew_m and hero_obj["id"] in ex_ids:
                entry["exclusiveLevel"] = min(30, int(ew_m.group(1)))
            bundle["heroes"]["roster"][hid] = entry
            hits += 1

    for ln in lines:
        if not re.search(r"\b(?:Squad|Formation|Team|Lineup)\b", ln, re.I):
            continue
        pos_hits = []
        for h in hero_list:
            m = re.search(rf"\b{re.escape(h['name'].lower())}\b", ln.lower())
            if m:
                pos_hits.append((m.start(), h["id"]))
        pos_hits.sort()
        seen_sq = []
        for _, hid in pos_hits:
            if hid not in seen_sq:
                seen_sq.append(hid)
        if len(seen_sq) >= 2:
            bundle["heroes"]["squad"] = [seen_sq[i] if i < len(seen_sq) else 0 for i in range(5)]
            hits += 1

    # Sky Fighter
    fighter = cats.get("fighter.json", {})
    f_cur = bundle["fighter"]["state"]["current"]
    f_tgt = bundle["fighter"]["state"]["target"]
    for full, _ in windows:
        if m := re.search(r"\b(?:Sky\s*)?Fighter\b[^\d\n]{0,20}\bLv\.?\s*(\d{1,3})\b(?:\s*[·•\-]?\s*Stage\s*(\d)\s*(?:/\s*5)?)?", full, re.I):
            if not re.search(r"\bparts?\b", full, re.I):
                flv = int(m.group(1))
                stg = int(m.group(2)) if m.group(2) is not None else None
                cands = [r for r in fighter.get("levels", []) if r["level"] == flv]
                if cands:
                    chosen = cands[0]
                    if stg is not None and len(cands) > 1:
                        chosen = next((r for r in cands if r["phase"] == stg + 1), cands[min(stg, len(cands) - 1)])
                    f_cur["level"] = chosen["id"]
                    f_tgt["level"] = max(f_tgt["level"], chosen["id"])
                    hits += 1

        if m := re.search(r"\bEvolution\s*(?:Lv\.?|Level)?\s*(\d{1,3})\b", full, re.I):
            evo = min(900, int(m.group(1)))
            if str(evo) in fighter.get("evolution", {}) or evo == 0:
                f_cur["evolution"] = evo
                f_tgt["evolution"] = max(f_tgt["evolution"], evo)
                hits += 1

        if m := re.search(r"\bCombat\s*Chips?\b[^\d\n]{0,16}([\d,.]+\s*[KMB]?)\b", full, re.I):
            val = parse_compact_number(m.group(1))
            if val is not None:
                bundle["fighter"]["state"]["holdings"]["chips"] = val
                hits += 1

        if m := re.search(r"\bFighter\s*Parts?\b[^\d\n]{0,16}([\d,.]+\s*[KMB]?)\b", full, re.I):
            val = parse_compact_number(m.group(1))
            if val is not None:
                bundle["fighter"]["state"]["holdings"]["parts"] = val
                hits += 1

        for slot_def in fighter.get("slots", []):
            sname = slot_def["name"]
            slot_i = slot_def["slot"]
            if cm := re.search(rf"\b{re.escape(sname)}\b[^\d\n]{{0,18}}\bLv\.?\s*(\d{{1,2}})(?:\s*\(?(\d{{1,2}})%\))?", full, re.I):
                clv = max(1, min(12, int(cm.group(1))))
                pct = max(0, min(99, int(cm.group(2)))) if cm.group(2) else 0
                comps = fighter.get("components", {}).values()
                comp = next((c for c in comps if c["slot"] == slot_i and c["level"] == clv and c["expPercentage"] == pct), None)
                if comp is None:
                    comp = next((c for c in fighter.get("components", {}).values() if c["slot"] == slot_i and c["level"] == clv and c["expPercentage"] == 0), None)
                if comp:
                    f_cur["components"][slot_i] = comp["id"]
                    f_tgt["components"][slot_i] = comp["id"]
                    hits += 1

        for mod in fighter.get("modules", {}).values():
            short = re.sub(r"^(?:Warrior|Tactical|Assault)\s*-\s*", "", mod["name"], flags=re.I)
            for nm in ([mod["name"]] if short == mod["name"] else [mod["name"], short]):
                if mm := re.search(rf"\b{re.escape(nm)}\b[^\d\n]{{0,18}}(?:(\d{{1,2}})\s*★|\b(\d{{1,2}})\s*stars?\b)", full, re.I):
                    star = min(10, int(mm.group(1) or mm.group(2)))
                    if str(star) in mod.get("stars", {}):
                        f_cur["modules"][mod["slot"]] = {"id": mod["id"], "star": star}
                        f_tgt["modules"][mod["slot"]] = {"id": mod["id"], "star": star}
                        hits += 1
                        break

    return hits


def ocr_image_tesseract(image_path: Path) -> str:
    tess = shutil.which("tesseract")
    if tess:
        res = subprocess.run([tess, str(image_path), "stdout", "--psm", "6"], capture_output=True, text=True, check=False)
        if res.returncode == 0:
            return res.stdout
    try:
        import pytesseract
        from PIL import Image
        return pytesseract.image_to_string(Image.open(image_path))
    except ImportError:
        raise RuntimeError(
            "Local Tesseract OCR is not installed. Either install `tesseract-ocr` OR drag these screenshots straight into https://jeffxlabs.github.io/zrouteredemption/sync/ for 100% browser-based OCR!"
        )


def run_adb_capture(capture_dir: Path, serial: str | None) -> list[Path]:
    adb = shutil.which("adb")
    if not adb:
        raise SystemExit("`adb` binary was not found on PATH. Install Android Platform Tools or use screenshots directly.")

    cmd_base = [adb] + (["-s", serial] if serial else [])
    check = subprocess.run(cmd_base + ["get-state"], capture_output=True, text=True)
    if check.returncode != 0 or "device" not in check.stdout:
        raise SystemExit(f"No authorized ADB device detected ({check.stderr.strip() or check.stdout.strip()}).")

    capture_dir.mkdir(parents=True, exist_ok=True)
    print("\nRead-only ADB Screenshot Capture (Zero Mod APK · No synthetic input)")
    print("Open any game screen (Profile, Base, Heroes, Research, Career Skills, Sky Fighter) and press ENTER.")
    print("Type 'done' + ENTER when finished.\n")

    captured = []
    idx = 1
    while True:
        try:
            ans = input(f"[Shot {idx}] Press ENTER to capture (or 'done'): ").strip().lower()
        except EOFError:
            break
        if ans in ("done", "q", "quit", "exit"):
            break
        ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        out_png = capture_dir / f"zr_{ts}_{idx:03d}.png"
        proc = subprocess.run(cmd_base + ["exec-out", "screencap", "-p"], capture_output=True)
        if proc.returncode != 0 or len(proc.stdout) < 100:
            print("Warning: screencap failed; check device unlock state.", file=sys.stderr)
            continue
        out_png.write_bytes(proc.stdout)
        print(f"  Saved {out_png}")
        captured.append(out_png)
        idx += 1
    return captured


def main():
    parser = argparse.ArgumentParser(description="ZR:Reference zero-mod account exporter & screenshot/text parser")
    parser.add_argument("--adb", action="store_true", help="Interactive read-only `adb exec-out screencap -p` capture")
    parser.add_argument("--serial", help="Specific ADB device serial")
    parser.add_argument("--capture-dir", default="./zr_captures", help="Where --adb saves PNGs (default ./zr_captures)")
    parser.add_argument("--folder", help="Folder of screenshots (.png/.jpg/.webp) to OCR with local tesseract")
    parser.add_argument("--watch", action="store_true", help="Continuously watch --folder for new images")
    parser.add_argument("--text", help="Plain text file or folder of OCR/Live Text captures to parse")
    parser.add_argument("--catalog-dir", help="Path to ZR:Reference data/*.json (auto-detected or cached)")
    parser.add_argument("--out", default="zr-account-bundle.json", help="Output ZR Account Bundle JSON path")
    args = parser.parse_args()

    if not (args.adb or args.folder or args.text):
        parser.print_help()
        raise SystemExit("\nSpecify at least one mode: --adb, --folder <dir>, or --text <file>.")

    cat_dir = resolve_catalog_dir(args.catalog_dir)
    cats = load_catalogs(cat_dir)
    bundle = empty_bundle(cats)
    out_path = Path(args.out).expanduser().resolve()

    images_to_scan: list[Path] = []
    if args.adb:
        images_to_scan.extend(run_adb_capture(Path(args.capture_dir).expanduser().resolve(), args.serial))
    if args.folder:
        fdir = Path(args.folder).expanduser().resolve()
        if not fdir.is_dir():
            raise SystemExit(f"Screenshot folder not found: {fdir}")
        images_to_scan.extend(sorted(p for p in fdir.iterdir() if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}))

    total_hits = 0
    if args.text:
        tpath = Path(args.text).expanduser().resolve()
        text_files = sorted(tpath.glob("*.txt")) if tpath.is_dir() else [tpath]
        for tf in text_files:
            if tf.is_file():
                hits = extract_into_bundle(tf.read_text(encoding="utf-8", errors="ignore"), cats, bundle)
                print(f"Parsed {tf.name}: {hits} matches")
                total_hits += hits

    seen_imgs: set[Path] = set()
    def process_batch(paths: list[Path]):
        nonlocal total_hits
        for img in paths:
            if img in seen_imgs:
                continue
            seen_imgs.add(img)
            try:
                txt = ocr_image_tesseract(img)
                hits = extract_into_bundle(txt, cats, bundle)
                print(f"OCR {img.name}: {hits} matches")
                total_hits += hits
            except RuntimeError as e:
                print(f"\nNotice: {e}", file=sys.stderr)
                return False
        return True

    ok = process_batch(images_to_scan)
    out_path.write_text(json.dumps(bundle, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nWrote {out_path} ({total_hits} total extracted fields). Import into ZR:Reference /sync/!")

    if ok and args.watch and args.folder:
        fdir = Path(args.folder).expanduser().resolve()
        print(f"Watching {fdir} for new screenshots (Ctrl+C to stop)...")
        try:
            while True:
                time.sleep(2)
                cur = sorted(p for p in fdir.iterdir() if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"} and p not in seen_imgs)
                if cur and process_batch(cur):
                    out_path.write_text(json.dumps(bundle, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        except KeyboardInterrupt:
            print("\nStopped watching.")


if __name__ == "__main__":
    main()
