#!/usr/bin/env python3
"""Extract unmined deep gameplay, economy, PvE, HQ roadmap, matchmaking, and patch-diff datasets into data/deep_systems.json."""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import lua54_tables as lt  # noqa: E402

BACKUP = Path("/home/jeff/backups/zroute-post-launch-V202612221423")
LIVE = BACKUP / "extracted-live"
CFG = LIVE / "Lua" / "Ability" / "Config"
JSON_DIR = LIVE / "Json"
OUT = ROOT / "data" / "deep_systems.json"

ROMAN_MAP = str.maketrans({
    "\u2160": "I", "\u2161": "II", "\u2162": "III", "\u2163": "IV",
    "\u2164": "V", "\u2165": "VI", "\u2166": "VII", "\u2167": "VIII",
    "\u2168": "IX", "\u2169": "X", "\u216a": "XI", "\u216b": "XII",
})
TAG_RE = re.compile(r"</?(?:color|link|u|b|i|size)(?:\s*=[^>]*)?>", re.IGNORECASE)
CJK_RE = re.compile(r"[\u4e00-\u9fff\u3400-\u4dbf]+")
PH_RE = re.compile(r"\{\d+\}")

SPECIAL_RES_NAMES = {
    1: "Food",
    2: "Metal",
    3: "Oil",
    4: "Diamonds",
    5: "Hero EXP",
    6: "VIP Points",
    7: "Alliance Points",
    8: "Stamina",
    9: "Skill Points",
    209: "Alloy",
}


def clean_str(s):
    if s is None:
        return ""
    s = str(s).translate(ROMAN_MAP)
    s = TAG_RE.sub("", s)
    s = s.replace("\r\n", "\n").replace("\r", "\n").strip()
    s = CJK_RE.sub("", s).strip()
    return s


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
    if not cand.exists():
        return []
    raw = lt.restore(cand.read_bytes())
    parsed = lt.parse(raw)
    obj = parsed[name] if isinstance(parsed, dict) and name in parsed else parsed
    r = lt.rows(obj)
    if isinstance(r, dict):
        return [v for v in r.values() if isinstance(v, dict)]
    return [x for x in r if isinstance(x, dict)]


def resolve_rewards(rew_dict, items_by_id, en):
    out = []
    if not isinstance(rew_dict, dict):
        return out
    for k in sorted(rew_dict.keys(), key=lambda x: int(x) if str(x).isdigit() else 0):
        entry = rew_dict[k]
        if not isinstance(entry, dict):
            continue
        cnt = entry.get("count", 0) or 0
        if cnt <= 0:
            continue
        rtype = entry.get("type", 99)
        rid = str(entry.get("id") or "")
        if rtype == 99 and rid:
            it = items_by_id.get(rid, {})
            nm = en.get(str(it.get("name", "")), "") or rid
            q = int(it.get("quality", 0) or 0)
            out.append({"id": rid, "name": clean_str(nm), "quality": q, "count": cnt})
        else:
            rname = SPECIAL_RES_NAMES.get(rtype, f"Currency #{rtype}")
            key_id = rid or f"res_{rtype}"
            out.append({"id": key_id, "name": rname, "quality": 3 if rtype == 4 else 1, "count": cnt})
    return out


def main():
    en = load_en()
    item_icons = json.loads((ROOT / "data" / "item_icons.json").read_text(encoding="utf-8"))
    world_sys = json.loads((ROOT / "data" / "world_systems.json").read_text(encoding="utf-8"))
    prog = json.loads((ROOT / "data" / "progression.json").read_text(encoding="utf-8"))
    items_rows = load_rows("Item")
    items_by_id = {str(r["id"]): r for r in items_rows if r.get("id")}
    params = {str(r["id"]): r.get("value") for r in load_rows("Parameter")}

    # 1. Alliance Gifts (1,034 drop rates)
    gift_cfgs = sorted(load_rows("UnionGiftCfg"), key=lambda r: r.get("id", 0))
    chests = []
    for g in gift_cfgs:
        nm = en.get(str(g.get("name", "")), "") or f"Chest #{g['id']}"
        chests.append({
            "id": g["id"],
            "name": clean_str(nm),
            "quality": int(g.get("quality", 1) or 1),
            "exp": int(g.get("exp", 0) or 0),
        })

    gift_levels = [
        {"level": r["id"], "exp": int(r.get("exp", 0) or 0)}
        for r in sorted(load_rows("UnionGiftLevelCfg"), key=lambda x: x.get("id", 0))
    ]

    ug_raw = load_rows("UnionGiftRewardCfg")
    ug_buckets = defaultdict(list)
    for r in ug_raw:
        glv = r.get("giftLevel") or {}
        lv_min = int(glv.get(1, 1) or 1)
        lv_max = int(glv.get(2, 999) or 999)
        ug_buckets[(int(r["giftId"]), lv_min, lv_max)].append(r)

    drop_rates = {}
    for (gid, lv_min, lv_max), rows in sorted(ug_buckets.items()):
        total_rate = sum(int(x.get("rate", 0) or 0) for x in rows) or 1
        entries = []
        for x in sorted(rows, key=lambda z: -(z.get("rate", 0) or 0)):
            rate = int(x.get("rate", 0) or 0)
            rews = resolve_rewards(x.get("reward"), items_by_id, en)
            if not rews:
                continue
            entries.append({
                "rate": rate,
                "pct": round(rate * 100.0 / total_rate, 3),
                "rewards": rews,
            })
        drop_rates.setdefault(str(gid), []).append({
            "min_lv": lv_min,
            "max_lv": lv_max,
            "total_rate": total_rate,
            "entries": entries,
        })

    # 2. Alliance Ambush Lv.1-12
    ab_levels_raw = sorted(load_rows("AllianceBoss"), key=lambda x: x.get("lv", 0))
    ab_rt_raw = load_rows("AllianceBossRewardTimes")
    ab_rt_by_grp = defaultdict(list)
    for r in ab_rt_raw:
        ab_rt_by_grp[int(r["rewardTimesGroup"])].append({
            "chests": int(r["rewardTimes"]),
            "damage": int(r["targetDmg"]),
        })
    for g in ab_rt_by_grp.values():
        g.sort(key=lambda x: x["chests"])

    formulas_raw = {r["id"]: r for r in load_rows("Formula")}
    ab_levels = []
    for r in ab_levels_raw:
        lv = int(r["lv"])
        f_id = 1042000 + lv
        expr = str((formulas_raw.get(f_id) or {}).get("formula", ""))
        mult = 1.0
        m = re.search(r"n1\*([0-9.]+)", expr)
        if m:
            mult = float(m.group(1))
        grp = int(r["rewardTimesGroup"])
        ab_levels.append({
            "lv": lv,
            "name": f"Ambush Boss Lv.{lv}",
            "next_lv_dmg": int(r.get("nextLvNeedDamage", 0) or 0),
            "server_open_day": int(r.get("serverOpenDay", 0) or 0),
            "season": int(r.get("season", 0) or 0),
            "score_multiplier": mult,
            "breakpoints": ab_rt_by_grp.get(grp, []),
        })

    # 3. Matchmaking & Hidden Constants
    matchmaking_and_rules = {
        "vs_duel": {
            "troop_power_weight": params.get("alliance_competition_rank_weight_troop_power", 10),
            "active_weight": params.get("alliance_competition_rank_weight_active", 0),
            "pay_weight": params.get("alliance_competition_rank_weight_pay", 0),
            "power_weight": params.get("alliance_competition_rank_weight_power", 0),
            "score_weight": params.get("alliance_competition_rank_weight_score", 0),
            "troop_power_range_pct": round(float(params.get("alliance_competition_troop_power_range", 0.2)) * 100, 1),
            "ban_cycles": params.get("alliance_competition_rank_match_ban_list", 3),
            "activity_day_weight": params.get("alliance_competition_rank_weight_troop_power_activity_day", 4),
            "daily_score_weight": params.get("alliance_competition_rank_weight_troop_power_daily_score", 60),
            "recommended_tech_bonus_pct": round(float(params.get("unionTech_RecExtraReward", 0.1)) * 100, 1),
        },
        "clash_eight_nations": {
            "alliance_login_weight": params.get("zonecontest_rank_weight_rank_alliance_login", 8),
            "top3_alliance_login_weight": params.get("zonecontest_rank_weight_rank_top3_alliance_login", 8),
            "server_pay_money": params.get("zonecontest_server_pay_money", 2000),
            "temple_round_wins": [
                params.get("zonecontest_temple_1round_win", 100),
                params.get("zonecontest_temple_2round_win", 10),
                params.get("zonecontest_temple_3round_win", 1),
            ],
            "season_badge_num": params.get("zonecontest_season_badge_num", 11),
            "diamond_mine_refresh_count": params.get("warzone_diamond_mine_refresh_count", 400),
        },
        "mad_vein": {
            "early_entry_sec": params.get("volcano_move_advance_time", 300),
            "move_cd_sec": params.get("volcano_activity_move_cd", 5),
            "radius_tiles": params.get("volcano_radius", 150),
            "dark_zone_tiles": params.get("volcano_black_area", 100),
            "major_wave_cd_sec": params.get("volcano_refresh_cd", 180),
            "sub_wave_cd_sec": params.get("volcano_refresh_cd2", 30),
            "rock_damage": params.get("volcano_refresh_damage", 50),
            "rob_num": params.get("volcano_rob_num", 1),
            "min_collect_sec": params.get("volcano_min_collection_time", 10),
            "stay_income": params.get("volcano_stay_income", 40),
            "join_limit": params.get("volcano_join_limit", 12),
            "durability_scale": params.get("volcano_durablity_scale", 100),
            "soldier_scale": params.get("volcano_soldier_scale", 10),
        },
        "combat_and_world": {
            "army_count_reduction_para": params.get("armyCountReductionPara", 0.6),
            "base_critical_damage": params.get("baseCriticalDamage", 2),
            "min_critical_rate": params.get("minCriticalRate", 0.05),
            "min_shield_rate": params.get("minShieldRate", 0.05),
            "max_damage_reduce_floor": params.get("maxDamageReduce", 0.1),
            "black_soil_march_speed": params.get("black_soil_marching_speed_coefficient", 0.5),
            "gray_soil_march_speed": params.get("gray_soil_marching_speed_coefficient", 0.25),
            "join_rally_daily_limit": params.get("join_rally_reward_dailyLimit", 20),
            "mutant_zombie_rally_limit": params.get("join_rally_reward_dailyLimit_MutantZombie", 40),
            "daily_plunder_limit": params.get("daily_plunder_limit", 5),
            "plundered_times_limit": params.get("plundered_times_limit", 3),
            "auto_rally_left_sec": params.get("auto_rally_can_auto_join_left_time", 20),
            "auto_join_wait_sec": params.get("auto_join_rally_wait_go_time", 60),
            "hero_reset_diamonds": params.get("hero_reset_cost", 150),
            "vip_diamond_point_limit": params.get("vip_diamond_point_limit", 30000),
            "alliance_boss_open_members": params.get("alliance_boss_open_activity_member_count", 20),
            "alliance_boss_join_wait_hr": params.get("alliance_boss_join_alliance_less_hour", 24),
            "alliance_boss_duration_sec": params.get("alliance_boss_challenge_duration_second", 1800),
            "alliance_boss_auto_join_daily": params.get("alliance_boss_auto_join_daily_times", 5),
            "s2_frozen_temp": params.get("Radar_S2_Survivor_FrozenTemperature", -15),
            "s2_unfreeze_stamina": params.get("Radar_S2_Survivor_UnfrozenStamina", 5),
            "s2_unfreeze_sec": params.get("Radar_S2_Survivor_UnfrozenTime", 180),
        },
    }

    # 4. Complete 63 Formulas with clean English metadata
    FORMULA_META = {
        1: ("Economy", "Speedup / Remaining Time Diamond Cost", "Diamond cost to instantly finish a remaining timer of n1 seconds."),
        2: ("Economy", "Food Deficit Diamond Cost", "Diamonds per missing Food: ceil(n1 / 1,000)."),
        3: ("Economy", "Metal Deficit Diamond Cost", "Diamonds per missing Metal: ceil(n1 / 1,000)."),
        4: ("Economy", "Steel / Rare Resource Diamond Cost", "Diamonds per missing secondary resource: ceil(n1 / 400)."),
        5: ("Economy", "Oil Deficit Diamond Cost", "Diamonds per missing Oil: ceil(n1 / 50)."),
        11801: ("Capitol & SvS", "Cross-Server Expedition Totem Occupation Score", "Stepwise bonuses at 10K, 30K, 50K, 100K, 200K, 300K thresholds up to 15,000 pts."),
        15001: ("Alliance", "Alliance Member Capacity", "50 base slots + 5 slots per Alliance Tech level n1."),
        22001: ("Economy", "Merchant Ship Item Quantity", "Ceil((n1 * n2) / n3) item quantity scaling."),
        22002: ("Economy", "Merchant Ship Resource Discount Deduction", "Proportional resource cost reduction factor for trade ship."),
        22003: ("Economy", "Merchant Ship Speedup Deduction", "80h (288,000s) scaled time deduction factor."),
        27011: ("World & War", "Scout March Resource Cost", "Base 1,000 + 100 * target level n1."),
        32001: ("World & War", "NPC Wall Combat Power Override", "Evaluates to 0 for NPC wall placeholders."),
        36001: ("Heroes & Squads", "Quick-Preset Squad Slots", "Total preset slots from base + unlock count."),
        40001: ("Capitol & SvS", "Multi-Fortress Buff Stacking", "Geometric halving sum n1 * (1 - 0.5^n2) / 0.5 (asymptotes at 2x base buff)."),
        40002: ("Capitol & SvS", "Multi-Server President King Bonus Buff", "Additional Sovereign Fortress buff beyond first server via geometric halving."),
        42001: ("VIP & Growth", "VIP Consecutive Login Points", "Capped at 600 points per streak scaling step."),
        54001: ("Heroes & Squads", "Hero Base Level Power Curve", "Piecewise hero power growth across Lv.1-10, 11-40, and 41+ tiers."),
        58001: ("Legacy Engine", "Legacy Dragon King Power", "Engine-heritage formula from Dragon SLG lineage (exponential 1.7^n2 growth)."),
        63002: ("Legacy Engine", "Legacy Dragon Rally Streak Bonus", "+14% per consecutive dragon hit."),
        63003: ("Legacy Engine", "Legacy Lv.1 Dragon Damage Score", "Sub-linear n1^0.5 + 5,000 score curve."),
        63004: ("Legacy Engine", "Legacy Lv.2 Dragon Damage Score", "Sub-linear n1^0.57 + 5,000 score curve."),
        63005: ("Legacy Engine", "Legacy Lv.3 Dragon Damage Score", "Sub-linear n1^0.61 + 5,000 score curve."),
        63006: ("Legacy Engine", "Legacy Lv.4 Dragon Damage Score", "Sub-linear n1^0.638 + 5,000 score curve."),
        63007: ("Legacy Engine", "Legacy Lv.5 Dragon Damage Score", "Sub-linear n1^0.642 + 5,000 score curve."),
        69001: ("Arena & PvP", "Arena Type-Disadvantage Attack Factor", "0.9x multiplier when countered in Arena."),
        69002: ("Arena & PvP", "Arena Type-Advantage Defense Factor", "1.2x defense scaling under matchup advantage."),
        74001: ("PvE & Stamina", "Hunt Stamina Score Conversion", "floor(n1 / 0.1) event score per stamina spent."),
        74002: ("Legacy Engine", "Legacy Dragon Hunt Stamina Score", "floor(n1 / 10) stamina score conversion."),
        100301: ("PvE & Stamina", "Instance Over-Power Damage Bonus", "+2% damage per tier lead above enemy, capped at +50%."),
        100302: ("PvE & Stamina", "Instance Over-Power Damage Reduction", "-1% damage taken per tier lead, capped at 50%."),
        102501: ("Legacy Engine", "Legacy Dragon Island Win Trophies", "Trophy gain scaled by rating gap, floored at 50%."),
        102502: ("Legacy Engine", "Legacy Dragon Island Loss Trophies", "Trophy penalty scaled by rating gap, capped at 150%."),
        103501: ("Capitol & SvS", "Local Warzone Totem Capture Score", "Stepwise bonuses at 10K, 30K, 50K, 100K, 200K, 300K occupation power."),
        104301: ("Heroes & Squads", "Enhancement EXP Conversion", "Converts excess enhancement EXP into items (floor(n1 / 10))."),
        129001: ("Boss & Events", "Damage-to-Score Soft Cap", "Linear up to 20,000, then diminishing 20,000 + (dmg - 20,000)^0.8."),
        200101: ("Legacy Engine", "Legacy Match-3 Tile Damage", "Match-3 combo tile damage formula retained in shared combat library."),
        200102: ("Combat Core", "Hit Rate Check", "max(0.5, 1 + Accuracy - Evasion) with 50% minimum hit floor."),
        200103: ("Combat Core", "Net Critical Chance", "max(0, CritRate - CritResist)."),
        200104: ("Combat Core", "Hero Skill Damage", "100 * ((ATK * SkillMult) / (DEF * 1.2))^1.2 with level/rage/suppression modifiers."),
        200105: ("Combat Core", "Attacker Rage Gain", "ceil(base * (1 + rageBonus) * (2 - suppression))."),
        200106: ("Combat Core", "Defender Hit Rage Gain", "ceil(base * (1 + rageBonus)) when taking damage."),
        200107: ("Combat Core", "Net Block Rate", "max(0, TargetBlock - AttackerPierce)."),
        200108: ("Combat Core", "Trap Explosion Damage", "Non-negative base trap detonation output."),
        200109: ("Legacy Engine", "Legacy Dragon Skill Damage", "Mirrors skill damage formula for dragon companion entities."),
        200110: ("Legacy Engine", "Legacy Dragon Attack Calculation", "Combines companion offensive stats into effective ATK."),
        300101: ("PvE & Stamina", "King's Tower Damage Bonus", "+2% damage per power delta step, capped at +50%."),
        300102: ("PvE & Stamina", "King's Tower Damage Reduction", "-1% damage taken per power delta step, capped at 50%."),
        1001001: ("Heroes & Squads", "Total Hero Combat Power", "Exponential star scaling (1.25^max(0, stars - 5)) atop level, skill, and tier weights."),
        1008001: ("Arena & PvP", "Arena Victory Rating Gain", "ceil(20 + (OpponentPts - SelfPts) / 13)."),
        1008002: ("Arena & PvP", "Arena Defeat Rating Loss", "ceil(20 - (OpponentPts - SelfPts) / 19.5)."),
        1048001: ("Boss & Events", "Scaled Time / Progress Factor", "n1 * (2 - n2 / n3) efficiency multiplier."),
    }
    for lv in range(1, 13):
        fid = 1042000 + lv
        mult = [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.55, 1.6, 1.65, 1.7, 1.8, 1.9][lv - 1]
        FORMULA_META[fid] = (
            "Boss & Events",
            f"Alliance Ambush Lv.{lv} Damage Score",
            f"Multiplies raw Ambush Boss damage by {mult}x (floor at 1).",
        )

    formulas_full = []
    for fid in sorted(formulas_raw.keys()):
        row = formulas_raw[fid]
        cat, title, expl = FORMULA_META.get(fid, ("Other", f"Formula #{fid}", "Client formula expression."))
        formulas_full.append({
            "id": fid,
            "category": cat,
            "title": title,
            "explanation": expl,
            "formula": str(row.get("formula", "")),
            "legacy_engine": (cat == "Legacy Engine"),
        })

    # 5. HQ 1-30 Progression & Feature Unlock Roadmap
    castle_rows = {int(r["id"]): r for r in load_rows("BFCastleBase")}
    fu_rows = load_rows("FunctionUnlock")
    hq_gate_counts = Counter()
    for r in fu_rows:
        cond = r.get("condition")
        if isinstance(cond, dict):
            for v in cond.values():
                if isinstance(v, dict) and v.get("id") == 20103 and str(v.get("param1")) == "1001":
                    hlv = int(v.get("param2") or 0)
                    if 1 <= hlv <= 30:
                        hq_gate_counts[hlv] += 1

    bld_unlocks = defaultdict(list)
    for b in prog.get("buildings", []):
        lvs = b.get("levels") or []
        req_hq = 1
        # Check count_limits or level 1 req
        sc = b.get("show_conditions") or []
        for c in sc:
            if isinstance(c, dict) and str(c.get("building_id")) == "1001":
                req_hq = max(req_hq, int(c.get("level", 1) or 1))
        if lvs:
            for req in (lvs[0].get("requirements") or []):
                if isinstance(req, dict) and str(req.get("building_id")) == "1001":
                    req_hq = max(req_hq, int(req.get("level", 1) or 1))
        if 1 <= req_hq <= 30 and not str(b.get("name", "")).startswith("Bld"):
            bld_unlocks[req_hq].append({"id": b["id"], "name": clean_str(b["name"])})

    fl_rows = load_rows("FrontLinePushLevel")
    fl_chapters_by_hq = defaultdict(list)
    seen_ch = set()
    for r in sorted(fl_rows, key=lambda x: (x.get("chapter", 0), x.get("sortId", 0))):
        ch = int(r.get("chapter", 0) or 0)
        hlv = int(r.get("limitBaseLevel", 1) or 1)
        if (ch, hlv) not in seen_ch:
            seen_ch.add((ch, hlv))
            fl_chapters_by_hq[hlv].append(ch)

    KNOWN_HQ_MILESTONES = {
        1: ["Core Base, Basic Farms & Barrack Operations", "Radar Exploration & Early Story Chapters"],
        3: ["In-Game Store / Mall Access", "Basic Base Construction Expansion"],
        4: ["Alliance System Unlock (Join / Create Alliance)", "New Hero Talent Hint"],
        5: ["Shielded Peace Mode Protection Window"],
        6: ["Community Sharing Rewards Stage 1", "Mid-Early Rally & Event Loops"],
        8: ["Beginner Peace Shield Automatically Ends", "Secondary Feature Panels Unlock"],
        10: ["Hero Lv.50 Cap Unlocked", "Expanded Alliance Help Capacity"],
        16: ["Squad Front/Backline Formation Tips", "FrontLine Push Ch.1 Unlocks"],
        20: ["Hero Lv.100 Cap", "High-Tier Combat Camp Upgrades (Lv.20)"],
        24: ["Hero Lv.120 Cap", "Endgame Production & Material Scaling"],
        27: ["T9 Troop Barracks Prerequisite Tier"],
        30: ["Max HQ Lv.30 Cap", "T10 Soldiers & Hero Lv.150 / Honor Extensions"],
    }

    hq_roadmap_levels = []
    for lv in range(1, 31):
        cb = castle_rows.get(lv, {})
        blds = sorted({b["id"]: b for b in bld_unlocks.get(lv, [])}.values(), key=lambda x: x["id"])[:8]
        notes = list(KNOWN_HQ_MILESTONES.get(lv, []))
        for ch in fl_chapters_by_hq.get(lv, []):
            notes.append(f"FrontLine Push Chapter {ch}")
        hq_roadmap_levels.append({
            "hq": lv,
            "hero_lv_cap": int(cb.get("heroLvCap", lv * 5) or lv * 5),
            "help_max_count": int(cb.get("helpMaxCount", 0) or 0),
            "hero_hp_bonus": int(cb.get("heroLife", 0) or 0),
            "hero_atk_bonus": int(cb.get("heroAttack", 0) or 0),
            "hero_def_bonus": int(cb.get("heroDefend", 0) or 0),
            "ui_unlocks": int(hq_gate_counts.get(lv, 0)),
            "buildings": blds,
            "milestones": notes,
        })

    server_day_milestones = [
        {"day": 0, "label": "Server Launch", "detail": "Alliance Ambush Lv.1-2, Pandora & early Capitol preparation."},
        {"day": 3, "label": "Season 1 Day 3", "detail": "Monroe Exclusive Weapon unlocks (50 shards + up to 2,830 shards for Lv.30)."},
        {"day": 7, "label": "Day 7", "detail": "Alliance Ambush Lv.3 opens; First-week Hero & VIP milestones."},
        {"day": 14, "label": "Day 14", "detail": "Alliance Ambush Lv.4 opens; Return Gift cycles activate from Day 15."},
        {"day": 17, "label": "Season 1 Day 17", "detail": "Leah Exclusive Weapon unlocks."},
        {"day": 21, "label": "Day 21", "detail": "Alliance Ambush Lv.5 opens."},
        {"day": 30, "label": "Day 30", "detail": "Alliance Ambush Lv.6 opens (460M damage for 10 chests)."},
        {"day": 38, "label": "Season 1 Day 38", "detail": "Yana Exclusive Weapon unlocks."},
        {"day": 45, "label": "Day 45", "detail": "Alliance Ambush Lv.7 opens."},
        {"day": 60, "label": "Day 60", "detail": "Alliance Ambush Lv.8 opens."},
        {"day": 90, "label": "Day 90", "detail": "Alliance Ambush Lv.9 opens."},
        {"day": 120, "label": "Day 120+", "detail": "Alliance Ambush Lv.10-12 open (Lv.11-12 require Season 1+; Lv.12 10-chest cap is 4.0B damage)."},
    ]

    # 6. Unreleased & Previews (Weapons, UR Aria, 6 Hero Stubs, Pet Dog Dinki, Nora Awakening)
    hero_rows = {int(h["id"]): h for h in load_rows("HeroInfo") if isinstance(h.get("id"), int)}
    army_map = {1: "Warrior", 2: "Assault", 3: "Tactical"}

    heg = sorted(load_rows("HeroExclusiveGearLevel"), key=lambda x: x["id"])
    ew_unlock = 50
    ew_1_10 = sum(x["consumeCount"] for x in heg if x["id"] < 10)
    ew_10_20 = sum(x["consumeCount"] for x in heg if 10 <= x["id"] < 20)
    ew_20_30 = sum(x["consumeCount"] for x in heg if 20 <= x["id"] < 30)

    live_ew_hids = {r.get("heroID") for r in load_rows("HeroExclusive")}
    upcoming_weapons = []
    for hid in [10007, 50004, 50012]:
        if hid in live_ew_hids:
            continue
        h = hero_rows.get(hid, {})
        it_id = f"item_exclusiveWeapon_{hid}"
        it = items_by_id.get(it_id, {})
        upcoming_weapons.append({
            "hero_id": hid,
            "hero_name": clean_str(en.get(str(h.get("name", "")), f"Hero {hid}")),
            "item_id": it_id,
            "item_name": clean_str(en.get(str(it.get("name", "")), it_id)),
            "head_icon": f"assets/heroes/heads/{hid}.webp",
            "army_type": army_map.get(h.get("armyType"), "Special"),
            "status": "Stubbed in live Item.lua (description empty)",
        })

    aria_ur = hero_rows.get(31003, {})
    ur_aria_promotion = {
        "ur_id": 31003,
        "replaces_ssr_id": 30003,
        "name": "Aria (UR Promoted)",
        "army_type": army_map.get(aria_ur.get("armyType"), "Tactical"),
        "max_level": aria_ur.get("maxLevel", 150),
        "max_honor_level": aria_ur.get("maxHonorLevel", 600),
        "base_stats": {
            "hp": aria_ur.get("base_php", 6207),
            "atk": aria_ur.get("base_patk", 14204),
            "def": aria_ur.get("base_pdef", 9159),
        },
        "promotion_item": "Promotion Medal (item_heroPromote)",
        "note": "Promotes SSR Aria directly to UR and refunds Mythic Hall shards spent prior to promotion.",
        "ssr_head": "assets/heroes/heads/30003.webp",
        "ur_head": "assets/heroes/heads/31003.webp",
    }

    toxina_ur = hero_rows.get(31001, {})
    ur_toxina_promotion = {
        "ur_id": 31001,
        "replaces_ssr_id": 30001,
        "name": "Toxina (UR Promoted)",
        "army_type": army_map.get(toxina_ur.get("armyType"), "Warrior"),
        "max_level": toxina_ur.get("maxLevel", 150),
        "max_honor_level": toxina_ur.get("maxHonorLevel", 600),
        "base_stats": {
            "hp": toxina_ur.get("base_php", 13242),
            "atk": toxina_ur.get("base_patk", 8240),
            "def": toxina_ur.get("base_pdef", 10496),
        },
        "promotion_item": "Promotion Medal (item_heroPromote)",
        "note": "Season 2 promotion: upgrades SSR Toxina (#30001) directly to UR (#31001) with Venom Spray and Agile Evasion (20% all-damage reduction).",
        "ssr_head": "assets/heroes/heads/30001.webp",
        "ur_head": "assets/heroes/heads/31001.webp",
    }

    unreleased_heroes = []
    for hid in [10009, 10010, 20008, 40004, 40011, 40012, 40003, 40005, 40007]:
        h = hero_rows.get(hid)
        if not h:
            continue
        nm = clean_str(en.get(str(h.get("name", "")), ""))
        if not nm or nm == "0":
            nm = f"Unnamed Q5 Stub #{hid}"
        unreleased_heroes.append({
            "id": hid,
            "name": nm,
            "quality": int(h.get("quality", 5) or 5),
            "army_type": army_map.get(h.get("armyType"), "Special"),
            "max_level": int(h.get("maxLevel", 150) or 150),
            "base_hp": int(h.get("base_php", 0) or 0),
            "base_atk": int(h.get("base_patk", 0) or 0),
            "base_def": int(h.get("base_pdef", 0) or 0),
            "is_named": not nm.startswith("Unnamed"),
        })

    pdog = load_rows("PetDog")
    pdog_ev = load_rows("PetDogEvent")
    pet_dog_dinki = {
        "name": "Dinki",
        "source_event": "Expedition Frenzy / Second Recharge Gift",
        "rest_duration_sec": int((pdog[0] if pdog else {}).get("restTime", 36000)),
        "search_duration_sec": 21600,
        "drop_id": int((pdog[0] if pdog else {}).get("dropId", 820101)),
        "interactions": [
            {"id": e["id"], "bark": clean_str(en.get(str(e.get("tips", "")), "Woof~")), "reduce_rest_sec": int(e.get("reduceTime", 1800))}
            for e in pdog_ev
        ],
    }

    nora_items = []
    for idx in range(1, 6):
        iid = f"item_nuola_awaken_{idx}"
        it = items_by_id.get(iid, {})
        nora_items.append({
            "id": iid,
            "name": clean_str(en.get(str(it.get("name", "")), f"Memory Item {idx}")),
            "icon": item_icons.get(iid, ""),
        })

    unreleased_and_previews = {
        "exclusive_weapon_costs": {
            "unlock": ew_unlock,
            "lv1_to_10": ew_1_10,
            "lv10_to_20": ew_10_20,
            "lv20_to_30": ew_20_30,
            "total_with_unlock": ew_unlock + ew_1_10 + ew_10_20 + ew_20_30,
        },
        "upcoming_exclusive_weapons": upcoming_weapons,
        "ur_aria_promotion": ur_aria_promotion,
        "ur_toxina_promotion": ur_toxina_promotion,
        "unreleased_heroes": unreleased_heroes,
        "pet_dog_dinki": pet_dog_dinki,
        "nora_awakening": {
            "hero_id": int(params.get("nuolaawaken_hero", 10011)),
            "items": nora_items,
            "note": clean_str(en.get("helpnuola_desc1", "Nora will join your team after the healing is complete.")),
        },
    }

    # 7. Deep Economy: 64 Battle Passes, Casino/FlipCard/Monopoly, 900 Trigger Gifts, 436 Return Gifts
    bp_raw = sorted(load_rows("BattlePass"), key=lambda x: x.get("id", 0))
    bpr_raw = load_rows("BattlePassReward")
    bpt_raw = load_rows("BattlePassTask")
    bpr_by_grp = defaultdict(list)
    for r in bpr_raw:
        bpr_by_grp[int(r["rewardGroupID"])].append(r)
    bpt_cnt = Counter(int(r["taskGroupID"]) for r in bpt_raw)

    def summarize_bp_track(rows, field):
        totals = {}
        for r in rows:
            for item in resolve_rewards(r.get(field), items_by_id, en):
                k = item["id"]
                if k not in totals:
                    totals[k] = dict(item)
                else:
                    totals[k]["count"] += item["count"]
        return sorted(totals.values(), key=lambda x: (-x["quality"], -x["count"]))[:8]

    BP_TYPE_NAMES = {1: "Seasonal / Event Pass", 2: "Hero / Weapon Pass", 3: "Growth / Weekly Pass"}
    battle_passes = []
    for bp in bp_raw:
        rg = int(bp.get("rewardGroupID", 0) or 0)
        tg = int(bp.get("taskGroupID", 0) or 0)
        rows = sorted(bpr_by_grp.get(rg, []), key=lambda x: x.get("lv", 0))
        if not rows:
            continue
        desc_txt = clean_str(en.get(str(bp.get("desc", "")), ""))
        if not desc_txt:
            desc_txt = f"Pass #{bp['id']}"
        battle_passes.append({
            "id": bp["id"],
            "title": desc_txt,
            "type_label": BP_TYPE_NAMES.get(bp.get("battlepassType"), f"Type {bp.get('battlepassType')}"),
            "tiers": len(rows),
            "max_points": max((int(r.get("point", 0) or 0) for r in rows), default=0),
            "task_count": int(bpt_cnt.get(tg, 0)),
            "free_top": summarize_bp_track(rows, "freeReward"),
            "epic_top": summarize_bp_track(rows, "chargeReward1"),
            "legendary_top": summarize_bp_track(rows, "chargeReward2"),
        })

    # Casino SlotCombineReward + FlipCard + Monopoly
    slot_raw = load_rows("SlotCombineReward")
    slot_by_type = defaultdict(list)
    for r in slot_raw:
        slot_by_type[int(r.get("comboType", 1))].append(r)
    slot_combos = []
    for ctype, rows in sorted(slot_by_type.items()):
        tot_w = sum(int(x.get("weight", 0) or 0) for x in rows) or 1
        for x in rows:
            w = int(x.get("weight", 0) or 0)
            slot_combos.append({
                "id": x["id"],
                "combo_type": ctype,
                "main_symbol": int(x.get("mainSymbol", 1)),
                "weight": w,
                "pct": round(w * 100.0 / tot_w, 3),
                "is_box": int(x.get("isBox", 0) or 0),
                "rewards": resolve_rewards(x.get("reward"), items_by_id, en),
            })

    flip_raw = load_rows("FlipCard")
    flip_groups = []
    for sg in sorted(set(r["setGroup"] for r in flip_raw)):
        sub = [r for r in flip_raw if r["setGroup"] == sg]
        flip_groups.append({
            "set_group": sg,
            "floor_count": len(sub),
            "max_floor": max(r.get("floor", 0) for r in sub),
            "optional_floors": sum(1 for r in sub if r.get("optional", 0)),
        })
    flip_basic = []
    fb_raw = load_rows("FlipBasicRewards")
    fb_by_pool = defaultdict(list)
    for r in fb_raw:
        fb_by_pool[int(r.get("pool", 1))].append(r)
    for pool_id, rows in sorted(fb_by_pool.items()):
        tot = sum(int(x.get("weight", 0) or 0) for x in rows) or 1
        for x in rows:
            w = int(x.get("weight", 0) or 0)
            flip_basic.append({
                "pool": pool_id,
                "weight": w,
                "pct": round(w * 100.0 / tot, 3),
                "rewards": resolve_rewards(x.get("rewardItem"), items_by_id, en),
            })
    flip_optional = [
        {"id": r["id"], "pool": r["pool"], "recommended": bool(r.get("recommend")), "rewards": resolve_rewards(r.get("rewardItem"), items_by_id, en)}
        for r in load_rows("FlipOptionalRewards")
    ]

    monopoly_tiles = []
    for r in sorted(load_rows("ActivityMonopolyTiles"), key=lambda x: x["id"]):
        monopoly_tiles.append({
            "id": r["id"],
            "type": r.get("type"),
            "name": clean_str(en.get(str(r.get("name", "")), f"Tile #{r['id']}")),
            "desc": clean_str(en.get(str(r.get("des", "")), "")),
        })
    monopoly_stages = [
        {"id": r["id"], "score": int(r.get("score", 0) or 0), "rewards": resolve_rewards(r.get("reward"), items_by_id, en)}
        for r in sorted(load_rows("ActivityMonopolyStageReward"), key=lambda x: x.get("score", 0))
    ]

    # TriggerGift & ReturnGift summaries
    tg_raw = load_rows("TriggerGift")
    gb_by_id = {int(r["id"]): r for r in load_rows("GiftBase") if isinstance(r.get("id"), int)}
    tg_by_dur = Counter(int(r.get("duration", 0) or 0) for r in tg_raw)
    tg_samples = []
    seen_cycles = set()
    for r in tg_raw:
        gb = gb_by_id.get(int(r.get("giftBaseID", 0) or 0), {})
        gname = clean_str(en.get(str(gb.get("giftName", "")), ""))
        cyc = str(r.get("cycle", ""))
        key = (gname, cyc)
        if gname and key not in seen_cycles and len(tg_samples) < 40:
            seen_cycles.add(key)
            tg_samples.append({
                "id": r["id"],
                "name": gname,
                "cycle": cyc,
                "duration_sec": int(r.get("duration", 0) or 0),
                "popup": bool(r.get("popup")),
                "rewards": resolve_rewards(gb.get("item"), items_by_id, en)[:5],
            })

    rg_raw = load_rows("ReturnGift")
    rg_cycles = Counter(str(r.get("cycle", "")) for r in rg_raw)
    rg_samples = []
    for r in rg_raw[:25]:
        set_ids = list((r.get("targetSetID") or {}).values())
        gb = gb_by_id.get(int(set_ids[0]), {}) if set_ids else {}
        rg_samples.append({
            "id": r["id"],
            "cycle": str(r.get("cycle", "")),
            "frequency": int(r.get("frequency", 0) or 0),
            "name": clean_str(en.get(str(gb.get("giftName", "")), "")) or f"Return Pack #{r['id']}",
            "rewards": resolve_rewards(gb.get("item"), items_by_id, en)[:4],
        })

    economy_deep = {
        "battle_passes": battle_passes,
        "casino_and_boards": {
            "slot_coin_item": str(next((r["value"] for r in load_rows("SlotActivityParm") if r.get("id") == "coin_item_id"), "item_Christmas_lucky_coin")),
            "slot_combos": slot_combos,
            "flip_groups": flip_groups,
            "flip_basic": flip_basic,
            "flip_optional": flip_optional,
            "monopoly_tiles": monopoly_tiles,
            "monopoly_stages": monopoly_stages,
        },
        "trigger_gifts": {
            "total_rows": len(tg_raw),
            "popup_enabled_count": sum(1 for r in tg_raw if r.get("popup")),
            "top_durations": [{"duration_sec": d, "count": c} for d, c in tg_by_dur.most_common(6)],
            "samples": tg_samples,
        },
        "return_gifts": {
            "total_rows": len(rg_raw),
            "top_cycles": [{"cycle": k, "count": v} for k, v in rg_cycles.most_common(6)],
            "samples": rg_samples,
        },
    }

    # 8. PvE Deep: Doomsday (360), FrontLine (150), HangUp (647), Expedition Summary, Radar Summary, Frostforge Legion (180 waves)
    dd_raw = sorted(load_rows("DoomsdayExpeditionLevel"), key=lambda x: int(x.get("levelOrder", 0) or 0))
    dd_stages = [
        [int(r["levelOrder"]), int(r.get("recommendedPower", 0) or 0), round(float(r.get("quickClearRate", 1.2) or 1.2), 2)]
        for r in dd_raw
    ]

    fl_by_ch = defaultdict(list)
    for r in fl_rows:
        fl_by_ch[int(r.get("chapter", 1))].append(r)
    fl_chapters = []
    for ch, rows in sorted(fl_by_ch.items()):
        tot_rews = {}
        for x in rows:
            for item in resolve_rewards(x.get("reward"), items_by_id, en):
                k = item["id"]
                if k not in tot_rews:
                    tot_rews[k] = dict(item)
                else:
                    tot_rews[k]["count"] += item["count"]
        fl_chapters.append({
            "chapter": ch,
            "stages": len(rows),
            "min_hq": min(int(x.get("limitBaseLevel", 1) or 1) for x in rows),
            "rewards": sorted(tot_rews.values(), key=lambda z: -z["count"])[:6],
        })

    hu_raw = sorted(load_rows("HangUpLevelReward"), key=lambda x: int(x.get("id", 0) or 0))
    hu_stages = []
    for idx, r in enumerate(hu_raw, start=1):
        rmap = {e.get("type"): int(e.get("count", 0) or 0) for e in (r.get("reward") or {}).values() if isinstance(e, dict)}
        hu_stages.append([idx, rmap.get(2, 0), rmap.get(1, 0), rmap.get(3, 0), rmap.get(5, 0)])

    exp_raw = load_rows("ExpeditionLevel")
    exp_camps = Counter(int(r.get("campType", 0) or 0) for r in exp_raw)
    exp_max_power = max((int(r.get("enemyAbility", 0) or 0) for r in exp_raw), default=0)

    radar_raw = load_rows("RadarEvent")
    radar_by_grp = Counter(int(r.get("group", 0) or 0) for r in radar_raw)
    radar_samples = []
    seen_rg = set()
    for r in radar_raw:
        grp = int(r.get("group", 0) or 0)
        nm = clean_str(en.get(str(r.get("name", "")), ""))
        if nm and grp not in seen_rg and len(radar_samples) < 20:
            seen_rg.add(grp)
            radar_samples.append({
                "group": grp,
                "name": nm,
                "desc": clean_str(en.get(str(r.get("description", "")), ""))[:160],
                "nodes": radar_by_grp[grp],
            })

    ff_waves = load_rows("SeasonBloodPoolLegionWave")
    ff_rews = {(int(r["Group"]), int(r["guardWave"])): r for r in load_rows("SeasonBloodPoolLegionReward")}
    ff_by_grp = defaultdict(list)
    for w in ff_waves:
        ff_by_grp[int(w["Group"])].append(w)
    frostforge_groups = []
    for grp, waves in sorted(ff_by_grp.items()):
        waves_sorted = sorted(waves, key=lambda x: int(x.get("waveEnemies", 0)))
        milestones = []
        for w in waves_sorted:
            wnum = int(w.get("waveEnemies", 0))
            if wnum in (1, 5, 10, 15, 20) or wnum == len(waves_sorted):
                rw_row = ff_rews.get((grp, wnum), {})
                milestones.append({
                    "wave": wnum,
                    "interval_sec": int(w.get("Interval", 60)),
                    "rewards": resolve_rewards(rw_row.get("reward"), items_by_id, en),
                })
        frostforge_groups.append({
            "group": grp,
            "wave_count": len(waves_sorted),
            "milestones": milestones,
        })

    pve_deep = {
        "doomsday_stages": dd_stages,
        "frontline_chapters": fl_chapters,
        "hangup_constants": {
            "tick_sec": int(params.get("hangup_one_reward_time", 3600) or 3600),
            "max_ticks": int(params.get("hangup_max_reward_count", 8) or 8),
            "max_hours": 8,
            "road_abyss_cap_sec": int(params.get("road_abyss_idle_rewards_limit_h", 28800) or 28800),
        },
        "hangup_stages": hu_stages,
        "expedition_summary": {
            "total_stages": len(exp_raw),
            "by_camp": [{"camp": army_map.get(c, f"Camp {c}"), "stages": n} for c, n in sorted(exp_camps.items())],
            "max_enemy_power": exp_max_power,
        },
        "radar_narrative_summary": {
            "total_nodes": len(radar_raw),
            "story_groups": len(radar_by_grp),
            "samples": radar_samples,
        },
        "frostforge_groups": frostforge_groups,
    }

    # 9. Patch Diff & AB Test Intel
    ab_groups = load_rows("ABTestGroup")
    ab_labels = load_rows("ABTestLabel")
    ab_ads = load_rows("ABTestAd")
    nerfed_cities = []
    for g in world_sys.get("mech_cities", {}).get("city_groups", []):
        if g.get("nerfed_from_hp"):
            nerfed_cities.append({
                "name": g["name"],
                "level": g["level"],
                "count": g["count"],
                "old_hp": g["nerfed_from_hp"],
                "new_hp": g["hp"],
                "city_ids": g["sample_ids"],
            })

    patch_diff = {
        "old_catalog": "V202612130146",
        "live_catalog": "V202612161817",
        "highlights": [
            {
                "tag": "UR HERO",
                "title": "UR Toxina (#31001) Live for Season 2",
                "detail": "HeroInfo[30001] now promotes via seasonUpId=2 to UR Toxina (#31001) with Venom Spray (491.5% ATK), Corrosive Venom Torrent (1,183.7% ATK), and Agile Evasion (+20% all-DMG reduction).",
            },
            {
                "tag": "EXCLUSIVE",
                "title": "Arnold, Bekka & Victor Exclusive Weapons Live (3 -> 6)",
                "detail": "HeroExclusive[4..6] activated Season 2 Exclusive Weapons for Arnold (#10007), Bekka (#50004), and Victor (#50012), plus 7 new HeroAppearance weapon/freedom skins.",
            },
            {
                "tag": "SEASON 2",
                "title": "Polar Storm Systems & 43 New Config Tables",
                "detail": "Added BFPersonalFurnace (#20016 Lv.1-30), BFTitaniumAlloyFactory (#20017-20021 Lv.1-30), S2 Unit Bases (#20022-20025), Blizzard schedule, Restart Nuclear Furnace, Camp Contest, and S2 Radar Survival.",
            },
            {
                "tag": "SKILLS",
                "title": "Career Skills Expanded from 53 to 80 (+27)",
                "detail": "ProfessionSkill added 27 War Leader/Engineer and Season 2 skills (#1119-1130, #1210-1220, #2119-2130) across Engineer, War Leader, and Polar Storm trees.",
            },
            {
                "tag": "WORLDS",
                "title": "Season 2 Matchmaking, Gold League & Capitol Fort Badges",
                "detail": "WorldSeason added 6 Season 2 matchmaking brackets, AllianceGoldLeague expanded to 3 server groups, and Badge added Capitol Fort badges #301 and #302.",
            },
            {
                "tag": "A/B TEST",
                "title": f"{len(ab_groups)} Active Experiment Groups & Geo Ad Buckets",
                "detail": f"ABTestLabel tracks {len(ab_labels)} slices including RU_01-RU_04 creatives, a US iOS-only bucket (group 1009), and Monster Crisis 2 (group 2009).",
            },
        ],
        "nerfed_cities": nerfed_cities,
        "ab_summary": {
            "group_count": len(ab_groups),
            "label_count": len(ab_labels),
            "ad_campaigns": [
                {"ad_group": r.get("adGroup"), "ad_name": r.get("adName")}
                for r in ab_ads
            ],
            "notable_buckets": [
                {"group": 1007, "target": "RU (RU_01-RU_04 Android/iOS)", "purpose": "Ad creative attribution buckets"},
                {"group": 1009, "target": "US iOS", "purpose": "Targeted US iOS feature experiment"},
                {"group": 2009, "target": "Global", "purpose": "Monster Crisis 2 rollout flag"},
            ],
        },
    }

    payload = {
        "source": world_sys.get("source", {}),
        "alliance_gifts": {
            "chests": chests,
            "levels": gift_levels,
            "drop_rates": drop_rates,
        },
        "alliance_ambush": {
            "levels": ab_levels,
            "constants": {
                "open_member_count": params.get("alliance_boss_open_activity_member_count", 20),
                "join_less_hour": params.get("alliance_boss_join_alliance_less_hour", 24),
                "challenge_duration_sec": params.get("alliance_boss_challenge_duration_second", 1800),
                "auto_join_daily_times": params.get("alliance_boss_auto_join_daily_times", 5),
                "auto_join_distance": params.get("alliance_boss_auto_join_distance", 100),
                "double_damage_num": params.get("world_boss_double_damage_num", 200),
            },
        },
        "matchmaking_and_rules": matchmaking_and_rules,
        "formulas_full": formulas_full,
        "hq_roadmap": {
            "levels": hq_roadmap_levels,
            "server_days": server_day_milestones,
        },
        "unreleased_and_previews": unreleased_and_previews,
        "economy_deep": economy_deep,
        "pve_deep": pve_deep,
        "patch_diff": patch_diff,
    }

    OUT.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")
    size_kb = OUT.stat().st_size / 1024.0
    print(f"Wrote {OUT} ({size_kb:.1f} KB)")
    print(
        f"  gift_chests={len(chests)} drop_groups={sum(len(v) for v in drop_rates.values())}"
        f" | ambush={len(ab_levels)} | formulas={len(formulas_full)} | hq={len(hq_roadmap_levels)}"
        f" | battle_passes={len(battle_passes)} | doomsday={len(dd_stages)} | hangup={len(hu_stages)}"
    )


if __name__ == "__main__":
    main()
