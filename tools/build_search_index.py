#!/usr/bin/env python3
"""Build unified cross-site search index at data/search_index.json from repo data JSONs."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = DATA / "search_index.json"


def load_json(name):
    p = DATA / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def add_item(items, seen, category, title, subtitle, url, icon="", quality=0, keywords=""):
    title = str(title or "").strip()
    if not title:
        return
    dedupe_key = (category, title.lower(), url)
    if dedupe_key in seen:
        return
    seen.add(dedupe_key)
    entry = {"c": category, "t": title, "s": str(subtitle or "").strip(), "u": url}
    if icon:
        entry["i"] = icon
    if quality:
        entry["q"] = int(quality)
    if keywords:
        entry["k"] = str(keywords).strip()
    items.append(entry)


def main():
    items = []
    seen = set()

    # 1. Tools & Key Sections
    tools = [
        ("Tool", "Home Dashboard", "All ZR:Reference planners and field guides", "index.html", "assets/ui/chips.webp", 0, "home main menu"),
        ("Tool", "Base Planner & Producer ROI", "Base Lv.1-30 upgrade path & payback time", "base/index.html", "assets/buildings/1001.webp", 0, "hq castle farm metal oil"),
        ("Tool", "Heroes Directory & Squads", "Skills at every star, stats, outfits & squads", "heroes/index.html", "assets/heroes/heads/50001.webp", 5, "roster skills stars lineup"),
        ("Tool", "Hero EXP Calculator", "Lv.1-175 EXP curve, HQ caps & chest budget", "hero-exp/index.html", "assets/ui/hero_exp.webp", 0, "xp level cap"),
        ("Tool", "Research Tech Planner", "All 15 Institute research trees & time budgets", "research/index.html", "assets/ui/research_data.webp", 0, "tech institute laboratory"),
        ("Tool", "Sky Fighter & Wingmen", "Fighter upgrade costs, loadouts & wingman chips", "fighter/index.html", "assets/fighter/UVA_icon_skin_01.webp", 5, "drone uav wingman jet"),
        ("Tool", "Season 1: Radiated Land", "Virus Resistance, Class skills & outposts", "season-1/index.html", "assets/season-1/virus.webp", 0, "s1 season1 engineer war leader"),
        ("Tool", "Season 1 Class Skills", "Full War Leader & Engineer skill trees", "season-1/skills/index.html", "assets/season-1/icons/class-war-leader.webp", 0, "s1 skills points"),
        ("Tool", "Season 2: Polar Storm", "Alliance Furnace, Combustible Ice & Rare Earth", "season-2/index.html", "assets/season-2/class-exp.webp", 0, "s2 ice coal thermal"),
        ("Tool", "Hero Gear Budget & Allocator", "LR/UR/MR gear costs & squad distribution", "gear/index.html", "assets/gear/100501.webp", 5, "equipment blueprints"),
        ("Tool", "Squad Gear Allocator", "Distribute blueprints & plates across squads", "gear/squad.html", "assets/gear/100301.webp", 5, "loadout allocator"),
        ("Tool", "Exclusive Weapons & Honor Wall", "Lv.1-30 weapon shards, Strengthen 300 & Honor 600", "gear/exclusive.html", "assets/heroes/ui/weapon_50011.webp", 5, "monroe leah yana arnold becca vittore"),
        ("Tool", "Survivors Directory", "383 survivors, star buffs & VIP radar workers", "survivors/index.html", "assets/survivors/Pic_WorkerHalf_01.webp", 4, "workers station factory"),
        ("Tool", "Troops, VIP & Decorations", "T1-T10 costs, VS training points, VIP 1-18 & decos", "troops/index.html", "assets/troops/T10.webp", 5, "soldiers barracks"),
        ("Tool", "VS Duel, Alliance Tech & Gifts", "VS matchmaking, Alliance Gift odds & Ambush boss", "alliance/index.html", "assets/ui/duel.webp", 0, "union chest drop rate boss"),
        ("Tool", "World Map, Capitol & Radar", "Interactive 486 Mech Cities map, Capitol & odds", "world/index.html", "assets/season-1/field-guide/world-geographic.webp", 0, "mech city nerfed title decree"),
        ("Tool", "SvS & Cross-State War Events", "Mad Vein, Capitol, Pandora 30v30, Rust City 5v5 & Gold League", "svs/index.html", "assets/svs/volcano-explosion.webp", 5, "volcano tactical map"),
        ("Tool", "Events, Battle Passes & Shops", "64 Battle Passes, Slot/FlipCard odds, 42 shops & trigger packs", "events/index.html", "assets/events/black-market-key.webp", 5, "black market turntable escort"),
        ("Tool", "PvE, Monsters & Expeditions", "Doomsday 360, FrontLine 150, AFK HangUp & Frostforge 180", "pve/index.html", "assets/pve/Pic_zombie_01.webp", 4, "boss rally idle"),
        ("Tool", "Codex, Formulas & HQ Roadmap", "63 formulas, HQ 1-30 unlock roadmap & patch hotfix diff", "codex/index.html", "assets/world/city-warfare.webp", 0, "faq cosmetics badges changelog"),
        ("Tool", "Active Promo Codes", "Official gift codes tracker & reward alerts", "promo-codes/index.html", "assets/ui/chips.webp", 0, "redeem code"),
        ("Tool", "Account Sync & Scanner", "Screenshot, video, Live Text, ADB & JSON account importer (no mod APK)", "sync/index.html", "assets/season-1/icons/class-shared.webp", 5, "export import backup ocr adb scan sync"),
    ]
    for row in tools:
        add_item(items, seen, *row)

    # 2. Heroes (live + unreleased + UR Aria)
    heroes = load_json("heroes.json").get("playable_heroes", [])
    army_map = {1: "Warrior", 2: "Assault", 3: "Tactical"}
    q_names = {3: "SR", 4: "SSR", 5: "UR"}
    for h in heroes:
        hid = h.get("id")
        add_item(
            items, seen, "Hero",
            h.get("name", f"Hero {hid}"),
            f"{q_names.get(h.get('quality'), 'Hero')} · {army_map.get(h.get('army_type'), '')} · Max Lv.{h.get('max_level', 150)}",
            f"heroes/index.html#hero-{hid}",
            f"assets/heroes/heads/{hid}.webp",
            h.get("quality", 4),
            f"hero {hid}",
        )

    deep = load_json("deep_systems.json")
    item_icons = load_json("item_icons.json")

    unrel = deep.get("unreleased_and_previews", {})
    aria_ur = unrel.get("ur_aria_promotion", {})
    if aria_ur:
        add_item(items, seen, "Hero", aria_ur.get("name", "Aria (UR Promoted)"),
                 f"Datamined SSR -> UR Promotion · Max Honor Lv.{aria_ur.get('max_honor_level', 600)}",
                 "gear/exclusive.html#unreleased-intel", aria_ur.get("ur_head", ""), 5, "promotion medal aria 31003")
    for uh in unrel.get("unreleased_heroes", []):
        if uh.get("is_named"):
            add_item(items, seen, "Hero", f"{uh['name']} (Unreleased Stub)",
                     f"UR Q{uh['quality']} · {uh['army_type']} · Client ID {uh['id']}",
                     "gear/exclusive.html#unreleased-intel", "", 5, f"unreleased {uh['id']}")
    for ew in unrel.get("upcoming_exclusive_weapons", []):
        add_item(items, seen, "Exclusive Weapon", f"{ew['hero_name']} Exclusive Weapon (Stub)",
                 ew.get("status", "Upcoming"), "gear/exclusive.html#unreleased-intel", ew.get("head_icon", ""), 5, ew.get("item_id", ""))

    # Exclusive Weapons (live)
    ex = load_json("exclusive_honor.json")
    for w in ex.get("exclusive_weapons", []):
        hid = w.get("hero_id")
        add_item(items, seen, "Exclusive Weapon", f"{w.get('hero_name', 'Hero')} Exclusive Weapon",
                 f"Lv.1-30 (2,880 shards total)", f"gear/exclusive.html#weapon-{hid}",
                 f"assets/heroes/ui/weapon_{hid}.webp", 5, "exclusive weapon shards")

    # 3. SvS Events & Fortresses
    svs = load_json("svs_events.json")
    add_item(items, seen, "SvS Event", "Mad Vein (Volcano)", "5 stages · 150-tile ring & 100-tile Dark Zone", "svs/index.html#mad-vein", "assets/svs/volcano-explosion.webp", 5, "dark zone ore crystal")
    for f in svs.get("pandora", {}).get("forts", []):
        add_item(items, seen, "SvS Event", f"Pandora 30v30: {f['name']}", f"Coords ({f['x']}, {f['y']}) · {f['player_per_sec']} pts/s player", "svs/index.html#pandora", "", 4, "pandora fort")
    for f in svs.get("rust_city", {}).get("forts", []):
        add_item(items, seen, "SvS Event", f"Rust City 5v5: {f['name']}", f"Coords ({f['x']}, {f['y']}) · Shield {f['shield_sec']}s", "svs/index.html#rust-city", "", 4, "rust city 5v5 fort")
    for b in svs.get("capitol_and_warzone", {}).get("buildings", []):
        add_item(items, seen, "SvS Event", f"Capitol War: {b['name']}", f"Coords ({b['x']}, {b['y']}) · Tier {b['level']}", "svs/index.html#capitol", "", 5, "capitol battery")
    add_item(items, seen, "SvS Event", "Clash of Eight Nations", "8-server conquest & temple round scoring (100/10/1)", "svs/index.html#eight-nations", "", 5, "zonecontest")
    add_item(items, seen, "SvS Event", "Alliance Gold League", "Multi-tier warzone ladder & daily/settlement rewards", "svs/index.html#gold-league", "", 5, "gold league")
    add_item(items, seen, "SvS Event", "Champion Duel & Betting Odds", "8 phases, 21 matchup odds multipliers & tasks", "svs/index.html#champion-duel", "", 5, "champion duel bet")

    # 4. World Map: 486 Mech Cities (dedupe by name+template, keep all nerfed individually)
    wmap = load_json("world_maps.json")
    for c in wmap.get("cities", []):
        tag = f" [NERFED from {c['nerfed_from']:,}]" if c.get("nerfed_from") else ""
        t_lbl = "S1" if c["t"] == 1 else "Std"
        add_item(
            items, seen, "Mech City",
            f"{c['name']} (Lv.{c['lv']} {t_lbl})",
            f"({c['x']}, {c['y']}) · HP {c['hp']:,} · Rec {c['rec_power']:,}{tag}",
            f"world/index.html#city-{c['id']}",
            "",
            5 if c.get("nerfed_from") else min(5, c["lv"]),
            f"mech city area {c['area']} {'nerfed' if c.get('nerfed_from') else ''} {c['benefit']}",
        )

    # Capitol Titles
    ws = load_json("world_systems.json")
    for t in ws.get("capitol", {}).get("titles", []):
        add_item(items, seen, "Capitol", t["name"], "Capitol Official Title", "world/index.html#capitol",
                 f"assets/world/capitol/{t['icon']}" if t.get("icon") else "", 4, "title buff")

    # 5. Buildings & Research Trees
    prog = load_json("progression.json")
    for b in prog.get("buildings", []):
        nm = str(b.get("name", ""))
        if nm and not nm.startswith("Bld"):
            bid = b["id"]
            icon = f"assets/buildings/{bid}.webp" if (ROOT / "assets" / "buildings" / f"{bid}.webp").exists() else ""
            add_item(items, seen, "Building", nm, f"{b.get('class', 'Base')} · Max Lv.{b.get('max_level', 30)}",
                     f"base/index.html", icon, 3, f"building {bid}")
    for tr in load_json("research_layout.json").get("trees", []):
        add_item(items, seen, "Research", tr.get("name", "Tech Tree"),
                 f"{len(tr.get('techs', []))} technologies", f"research/index.html",
                 "assets/ui/research_data.webp", 4, "research tech")

    # 6. Shops & Battle Passes
    ev = load_json("events_shops.json")
    for sh in ev.get("shops", []):
        cur = sh.get("currency")
        cur_name = cur.get("name", "Currency") if isinstance(cur, dict) else str(cur or sh.get("cost_name") or "Shop Currency")
        add_item(items, seen, "Shop", sh.get("name", "Exchange Shop"),
                 f"{len(sh.get('items', []))} items · {cur_name}",
                 "events/index.html#shops", "", 3, "shop exchange")
    for bp in deep.get("economy_deep", {}).get("battle_passes", []):
        add_item(items, seen, "Battle Pass", f"{bp['title']} (#{bp['id']})",
                 f"{bp['type_label']} · {bp['tiers']} tiers", "events/index.html#battle-passes", "", 4, "battle pass bp")

    # 7. Alliance Gifts & Ambush
    for ch in deep.get("alliance_gifts", {}).get("chests", []):
        add_item(items, seen, "Alliance", f"Alliance Gift: {ch['name']}",
                 f"Quality Q{ch['quality']} · +{ch['exp']} Gift EXP", "alliance/index.html#gift-odds", "", ch["quality"], "gift chest drop rate")
    for ab in deep.get("alliance_ambush", {}).get("levels", []):
        add_item(items, seen, "Alliance", f"Alliance Ambush Boss Lv.{ab['lv']}",
                 f"Day {ab['server_open_day']}+ · {ab['score_multiplier']}x score multiplier", "alliance/index.html#ambush-calc", "", 4, "alliance boss ambush")

    # 8. Formulas (all 63) & HQ Roadmap
    for f in deep.get("formulas_full", []):
        add_item(items, seen, "Formula", f"[{f['id']}] {f['title']}",
                 f"{f['category']} · {f['formula']}", f"codex/index.html#formula-{f['id']}", "", 5 if not f["legacy_engine"] else 2, f["explanation"])
    for hq in deep.get("hq_roadmap", {}).get("levels", []):
        if hq["milestones"] or hq["buildings"]:
            add_item(items, seen, "HQ Roadmap", f"HQ Level {hq['hq']}",
                     f"Hero Cap Lv.{hq['hero_lv_cap']} · Help {hq['help_max_count']} · {', '.join(hq['milestones'][:2])}",
                     f"codex/index.html#hq-roadmap", "assets/buildings/1001.webp", 4, " ".join(b["name"] for b in hq["buildings"]))

    # 9. PvE Highlights & Survivors
    pve = load_json("pve_systems.json")
    for db in pve.get("dawn_break", []):
        add_item(items, seen, "PvE", f"Dawn Break: {db.get('name', 'Stage')}", f"Stage #{db.get('id')} · Rec {db.get('rec_power', 0):,}", "pve/index.html", "", 4, "dawn break")
    for ab in pve.get("abyss_boss", []):
        add_item(items, seen, "PvE", f"Abyss Boss Lv.{ab.get('lv', ab.get('id'))}", f"Boss Tier {ab.get('id')}", "pve/index.html", "", 4, "abyss")
    add_item(items, seen, "PvE", "Doomsday Expedition (360 Stages)", "Recommended power curve & 1.2x quick-clear threshold", "pve/index.html#doomsday-curve", "assets/pve/Pic_zombie_01.webp", 5, "doomsday expedition")
    add_item(items, seen, "PvE", "AFK HangUp Idle Calculator (647 Stages)", "8h idle loot cap & hourly Food/Metal/Oil/EXP", "pve/index.html#afk-hangup", "assets/ui/hero_exp.webp", 4, "afk idle hangup")
    add_item(items, seen, "PvE", "Frostforge Legion (180 Waves)", "Season 2 Alliance Furnace defense wave schedule & rewards", "pve/index.html#frostforge", "assets/season-2/crisis.webp", 5, "season 2 frostforge bloodpool")

    for s in load_json("survivors.json").get("survivors", []):
        if int(s.get("quality", 1) or 1) >= 4:
            add_item(items, seen, "Survivor", f"{s.get('name', 'Survivor')} ({s.get('post', '')})",
                     f"Q{s.get('quality')} · {s.get('post', 'Base')}", "survivors/index.html", "", s.get("quality", 4), "survivor")

    # 10. Career Skills (80 S1/S2)
    career = load_json("career_skills.json")
    s1_ids = set([*range(1101, 1119), *range(1201, 1210), *range(2101, 2119)])
    for sk in career.get("skills", []):
        sid = sk["id"]
        target_u = f"season-1/skills/index.html#skill-{sid}" if sid in s1_ids else "sync/index.html#career"
        add_item(
            items, seen, "Career Skill", sk["name"],
            f"{sk['tree']} · Req Class Lv.{sk['require_level']} · {sk['max_rank']} rank(s)",
            target_u, sk["icon"], 4, f"career class skill {sk['tree']} s1 s2"
        )

    # 10b. Season 2 Polar Storm systems
    polar = load_json("season2_polar.json")
    add_item(items, seen, "Season 2", "High-Temperature Furnace (Lv.1-30)",
             "Titanium Alloy build costs, +°C warmth, Combustible Ice burn & resistance",
             "season-2/index.html#polar-systems", "assets/season-2/titanium.webp", 5, "personal furnace s2 polar storm")
    add_item(items, seen, "Season 2", "Titanium Alloy Factories #1-#4 & Weekly",
             "Lv.1-30 output/hr, storage caps & unlock requirements",
             "season-2/index.html#polar-systems", "assets/season-2/titanium.webp", 5, "titanium alloy factory s2")
    add_item(items, seen, "Season 2", "Polar Blizzard Waves & Cold States",
             f"{len(polar.get('blizzards', {}).get('waves', []))} blizzard waves, 7 city cold zones & freeze/burn thresholds",
             "season-2/index.html#polar-systems", "assets/season-2/geographic-s2.webp", 5, "blizzard snow freeze cold state s2")
    add_item(items, seen, "Season 2", "Restart Nuclear Furnace (31 Tasks)",
             "Personal, Alliance & Server-group clearance milestones & Mutant Lizard targets",
             "season-2/index.html#polar-systems", "assets/season-2/geographic-s2.webp", 5, "nuclear furnace radiation clearance s2")
    add_item(items, seen, "Season 2", "Camp Contest & S2 Radar Survival",
             f"Camp Contest scoring/achievements & {polar.get('radar_survival', {}).get('total_events', 467)} S2 Radar survival events",
             "season-2/index.html#polar-systems", "assets/season-2/geographic-s2.webp", 5, "camp contest radar survival s2")

    # 10c. Season 2 guide sections and What's New
    guide, text = load_json("live_guide.json"), load_json("live_guide_text/en.json")
    for rule in guide["season2"]["rules"][:-1]:
        add_item(items, seen, "Season 2", f"Season rule: {text[rule['name']]}", text[rule["desc"]][:110],
                 "season-2/index.html#rules", f"assets/season-2/polar/{rule['art']}.webp", 5, "s2 polar rules " + " ".join(text[p["title"]] for p in rule["points"]))
    add_item(items, seen, "Season 2", "Temperature manual", "What warms or cools your base, and the burn and freeze limits",
             "season-2/index.html#manual", "", 5, "burn freeze 50 -20 temperature s2")
    for event in guide["new_year"]["events"]:
        add_item(items, seen, "What's New", text[event["name"]], "New Year 2027 event", "updates/index.html#new-year", f"assets/updates/{event['art']}.webp", 5, "new year 2027 event")
    add_item(items, seen, "What's New", text[guide["decoration"]["name"]], "New base decoration: 152 copies to Lv.5", "updates/index.html#decoration",
             "assets/updates/cryo-conductor.webp", 5, "cryo conductor decoration")
    add_item(items, seen, "What's New", "Changed values, 22 December 2026", "Rally joiner drops, UR Aria, Clash of Eight Nations and more", "updates/index.html#changes", "", 5, "patch notes changelog update hotfix")

    # 11. Pet Dog & Nora Awakening & Patch Diff
    add_item(items, seen, "Preview", "Camp Pet Dog: Dinki", "10h Rest / 6h Wild Supply Search (-30m per interaction)", "gear/exclusive.html#unreleased-intel", "", 5, "petdog dinki")
    add_item(items, seen, "Preview", "Nora Awakening Event", "5 memory items & infection-rescue event", "gear/exclusive.html#unreleased-intel", "", 5, "nora nuola awaken")
    add_item(items, seen, "Patch Diff", "Live Hotfix Diff (V202612130146 -> V202612161817)", "UR Toxina #31001, Arnold/Bekka/Victor Exclusive Weapons, S2 Polar Storm, 80 Career Skills", "codex/index.html#patch-diff", "", 5, "changelog diff bug")

    # Also resolve hero/item icons from item_icons where helpful
    cats = sorted(set(x["c"] for x in items))
    payload = {
        "count": len(items),
        "categories": cats,
        "items": items,
    }
    OUT.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size / 1024.0:.1f} KB) | items={len(items)} | categories={len(cats)}")


if __name__ == "__main__":
    main()
