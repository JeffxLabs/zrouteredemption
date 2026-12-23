#!/usr/bin/env python3
"""Build unified cross-site search index at data/search_index.json from repo data JSONs."""
import json
import re
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = DATA / "search_index.json"

TREES = {"war-leader": "War Leader", "engineer": "Engineer", "shared": "Shared"}
# (page, name, icon, more words to find it by)
PAGES = [
    ("index.html", "ZR:Reference", "assets/ui/chips.webp", "home main menu"),
    ("base/index.html", "Base planner", "assets/buildings/1001.webp", "hq castle farm metal oil producer roi"),
    ("heroes/index.html", "Heroes", "assets/heroes/heads/50001.webp", "roster skills stars lineup squad"),
    ("hero-exp/index.html", "Hero EXP", "assets/ui/hero_exp.webp", "xp level cap"),
    ("research/index.html", "Research", "assets/ui/research_data.webp", "tech institute laboratory"),
    ("fighter/index.html", "Sky Fighter planner", "assets/fighter/UVA_icon_skin_01.webp", "drone uav wingman jet chips"),
    ("season-1/index.html", "Season 1: Radiated Land", "assets/season-1/virus.webp", "s1 season1 engineer war leader"),
    ("season-1/skills/index.html", "Season 1 class skills", "assets/season-1/icons/class-war-leader.webp", "s1 skills points"),
    ("season-2/index.html", "Season 2: Polar Storm", "assets/season-2/class-exp.webp", "s2 ice coal thermal"),
    ("gear/index.html", "Hero Gear Planner", "assets/gear/100501.webp", "equipment blueprints"),
    ("gear/squad.html", "Squad Gear Allocator", "assets/gear/100301.webp", "loadout allocator"),
    ("gear/exclusive.html", "Exclusive Weapons & Honor Wall", "assets/heroes/ui/weapon_50011.webp", "monroe leah yana arnold bekka victor"),
    ("survivors/index.html", "Survivors Directory", "assets/survivors/Pic_WorkerHalf_01.webp", "workers station factory"),
    ("troops/index.html", "Troops, VIP & Decorations", "assets/troops/T10.webp", "soldiers barracks"),
    ("alliance/index.html", "VS Duel & Alliance Tech", "assets/ui/duel.webp", "union gifts chest drop rate ambush boss"),
    ("world/index.html", "World, Capitol & Odds", "assets/season-1/field-guide/world-geographic.webp", "mech city map title decree recruitment radar"),
    ("svs/index.html", "SvS & War Events", "assets/svs/volcano-explosion.webp", "volcano tactical map pandora rust city gold league champion duel"),
    ("events/index.html", "Events, Odds & Shops", "assets/events/black-market-key.webp", "black market turntable escort battle pass"),
    ("pve/index.html", "PvE, Monsters & Rallies", "assets/pve/Pic_zombie_01.webp", "boss rally idle doomsday"),
    ("cosmetics/index.html", "Skins and cosmetics", "assets/cosmetics/base/base_11004.webp", "castle skin rally portrait message box avatar decoration nameplate bubble"),
    ("codex/index.html", "Codex, Guides & Formulas", "assets/world/city-warfare.webp", "faq badges hq unlocks"),
    ("promo-codes/index.html", "Z Route Promo Codes", "assets/ui/chips.webp", "redeem gift code"),
    ("sync/index.html", "Account Sync & Scanner", "assets/season-1/icons/class-shared.webp", "export import backup ocr adb scan"),
    ("updates/index.html", "What’s new", "assets/updates/cryo-conductor.webp", "patch notes changelog"),
]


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

    # 1. Pages: the heading and the description of each page
    for url, title, icon, keywords in PAGES:
        html = (ROOT / url).read_text(encoding="utf-8")
        found = re.search(r'<meta name="description" content="([^"]*)"', html)
        add_item(items, seen, "Tool", title, unescape(found[1]) if found else "", url, icon, 5, keywords)

    # 2. Heroes (live + unreleased + UR Aria)
    heroes = load_json("heroes.json").get("playable_heroes", [])
    army_map = {1: "Warrior", 2: "Assault", 3: "Tactical"}
    q_names = {3: "SR", 4: "SSR", 5: "UR"}
    for h in heroes:
        hid = h.get("id")
        add_item(
            items, seen, "Hero",
            h.get("name", f"Hero {hid}"),
            f"{q_names.get(h.get('quality'), 'Hero')} · {army_map.get(h.get('army_type'), '')}",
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
        add_item(items, seen, "Hero", "UR Aria", "UR · Warrior", "gear/exclusive.html#unreleased-intel", aria_ur.get("ur_head", ""), 5, "promotion medal aria 31003")
    add_item(items, seen, "Hero", "Nora", "Nora's awakening", "gear/exclusive.html#unreleased-intel", "", 4, "awakening memory items")

    # Exclusive Weapons (live)
    ex = load_json("exclusive_honor.json")
    for w in ex.get("exclusive_weapons", []):
        hid = w.get("hero_id")
        add_item(items, seen, "Exclusive Weapon", f"{w.get('hero_name', 'Hero')} Exclusive Weapon",
                 "Lv.1–30", f"gear/exclusive.html#weapon-{hid}",
                 f"assets/heroes/ui/weapon_{hid}.webp", 5, "exclusive weapon shards")

    # 3. SvS Events & Fortresses
    svs = load_json("svs_events.json")
    add_item(items, seen, "SvS Event", "Mad Vein", "Volcano eruption conflict", "svs/index.html#mad-vein", "assets/svs/volcano-explosion.webp", 5, "dark zone ore crystal")
    for f in svs.get("pandora", {}).get("forts", []):
        add_item(items, seen, "SvS Event", f"Pandora 30v30: {f['name']}", f"Coords ({f['x']}, {f['y']})", "svs/index.html#pandora", "", 4, "pandora fort")
    for f in svs.get("rust_city", {}).get("forts", []):
        add_item(items, seen, "SvS Event", f"Rust City 5v5: {f['name']}", f"Coords ({f['x']}, {f['y']})", "svs/index.html#rust-city", "", 4, "rust city 5v5 fort")
    for b in svs.get("capitol_and_warzone", {}).get("buildings", []):
        add_item(items, seen, "SvS Event", b["name"], f"Capitol buildings · Coords ({b['x']}, {b['y']})", "svs/index.html#capitol", "", 5, "capitol battery")
    add_item(items, seen, "SvS Event", "Clash of Eight Nations", "Capitol siege and Warzone points", "svs/index.html#eight-nations", "", 5, "zonecontest")
    add_item(items, seen, "SvS Event", "Gold League", "Leagues, promotion and server groups", "svs/index.html#gold-league", "", 5, "gold league")
    add_item(items, seen, "SvS Event", "Champion Duel", "Schedule and prediction odds", "svs/index.html#champion-duel", "", 5, "champion duel bet")

    # 4. World Map: 486 Mech Cities (dedupe by name+template, keep all nerfed individually)
    wmap = load_json("world_maps.json")
    for c in wmap.get("cities", []):
        add_item(
            items, seen, "Mech City",
            c["name"],
            f"Lv.{c['lv']} · ({c['x']}, {c['y']}) · HP {c['hp']:,} · Rec. Power {c['rec_power']:,}{' · Season 1' if c['t'] == 1 else ''}",
            f"world/index.html#city-{c['id']}",
            "",
            5 if c.get("nerfed_from") else min(5, c["lv"]),
            f"mech city area {c['area']} {'nerfed' if c.get('nerfed_from') else ''} {c['benefit']}",
        )

    # Capitol Titles
    ws = load_json("world_systems.json")
    for t in ws.get("capitol", {}).get("titles", []):
        add_item(items, seen, "Capitol", t["name"], "Titles", "world/index.html#capitol",
                 f"assets/world/capitol/{t['icon']}" if t.get("icon") else "", 4, "title buff")

    # 5. Buildings & Research Trees
    prog = load_json("progression.json")
    for b in prog.get("buildings", []):
        nm = str(b.get("name", ""))
        if nm and "_" not in nm and not nm.startswith("Bld"):
            bid = b["id"]
            icon = f"assets/buildings/{bid}.webp" if (ROOT / "assets" / "buildings" / f"{bid}.webp").exists() else ""
            add_item(items, seen, "Building", nm, f"Max Lv.{b.get('max_level', 30)}",
                     f"base/index.html", icon, 3, f"building {bid}")
    for tr in load_json("research_layout.json").get("trees", []):
        add_item(items, seen, "Research", tr.get("name", "Tech Tree"),
                 f"{len(tr.get('techs', []))} techs", f"research/index.html",
                 "assets/ui/research_data.webp", 4, "research tech")

    # 6. Shops & Battle Passes
    ev = load_json("events_shops.json")
    for sh in ev.get("shops", []):
        cur = sh.get("currency")
        cur_name = cur.get("name", "Currency") if isinstance(cur, dict) else str(cur or sh.get("cost_name") or "Shop Currency")
        add_item(items, seen, "Shop", sh.get("name", "Exchange Shop"),
                 f"{sh.get('entry_count', 0)} offers · {cur_name}",
                 "events/index.html#shops", "", 3, "shop exchange")
    for bp in deep.get("economy_deep", {}).get("battle_passes", []):
        add_item(items, seen, "Battle Pass", bp["title"],
                 f"{bp['type_label']} · {bp['tiers']} tiers", "events/index.html#battle-passes", "", 4, "battle pass bp")

    # 7. Alliance Gifts & Ambush
    for ch in deep.get("alliance_gifts", {}).get("chests", []):
        add_item(items, seen, "Alliance", ch["name"],
                 f"+{ch['exp']} Gift EXP", "alliance/index.html#gift-odds", "", ch["quality"], "gift chest drop rate")
    for ab in deep.get("alliance_ambush", {}).get("levels", []):
        add_item(items, seen, "Alliance", f"Alliance Ambush Boss Lv.{ab['lv']}",
                 "Alliance Ambush", "alliance/index.html#ambush-calc", "", 4, "alliance boss ambush")

    # 8. Formulas the game still uses, and what each HQ level unlocks
    for f in deep.get("formulas_full", []):
        if f["legacy_engine"]:
            continue
        add_item(items, seen, "Formula", f["title"],
                 f["category"], f"codex/index.html#formula-{f['id']}", "", 5, f["explanation"])
    for hq in deep.get("hq_roadmap", {}).get("levels", []):
        if hq["milestones"] or hq["buildings"]:
            add_item(items, seen, "HQ unlocks", f"HQ Lv.{hq['hq']}",
                     " · ".join([m for m in hq["milestones"] if m][:2] or [b["name"] for b in hq["buildings"][:2]]),
                     f"codex/index.html#hq-roadmap", "assets/buildings/1001.webp", 4, " ".join(b["name"] for b in hq["buildings"]))

    # 9. PvE Highlights & Survivors
    pve = load_json("pve_systems.json")
    add_item(items, seen, "PvE", "Dawn Break", "Expeditions", "pve/index.html", "", 4, "dawn break")
    for ab in pve.get("abyss_boss", []):
        add_item(items, seen, "PvE", f"Abyss Boss Lv.{ab.get('lv', ab.get('id'))}", "Weekend Boss", "pve/index.html", "", 4, "abyss")
    add_item(items, seen, "PvE", "Doomsday Expedition", "360 stages", "pve/index.html#doomsday-curve", "assets/pve/Pic_zombie_01.webp", 5, "doomsday expedition")
    add_item(items, seen, "PvE", "Idle reward calculator", "Expeditions, FrontLine Push and idle rewards", "pve/index.html#afk-hangup", "assets/ui/hero_exp.webp", 4, "afk idle hangup")
    add_item(items, seen, "PvE", "Frostforge Legion", "180 waves", "pve/index.html#frostforge", "assets/season-2/crisis.webp", 5, "season 2 frostforge bloodpool")

    for s in load_json("survivors.json").get("survivors", []):
        if int(s.get("quality", 1) or 1) >= 4:
            add_item(items, seen, "Survivor", s.get("name", "Survivor"),
                     s.get("post", "Base"), "survivors/index.html", "", s.get("quality", 4), "survivor")

    # 10. Career Skills (80 S1/S2)
    career = load_json("career_skills.json")
    s1_ids = set([*range(1101, 1119), *range(1201, 1210), *range(2101, 2119)])
    for sk in career.get("skills", []):
        sid = sk["id"]
        target_u = f"season-1/skills/index.html#skill-{sid}" if sid in s1_ids else "sync/index.html#career"
        add_item(
            items, seen, "Career Skill", sk["name"],
            f"{TREES[sk['tree']]} · Class Lv.{sk['require_level']}",
            target_u, sk["icon"], 4, f"career class skill {sk['tree']} s1 s2"
        )

    # 10b. Season 2 Polar Storm systems
    polar = load_json("season2_polar.json")
    designs = load_json("cosmetics.json")
    names = load_json("cosmetics_text/en.json")
    label = {g["id"]: names[g["label"]] for g in designs["groups"]}
    for d in designs["items"]:
        if d["src"][0]["k"] != "default":
            add_item(items, seen, "Cosmetic", names[d["name"]], label[d["g"]], f"cosmetics/index.html#{d['g']}",
                     f"assets/cosmetics/{d['g']}/{d['g']}_{d['id']}.webp", d["q"], "skin cosmetic")

    for title, icon, keywords in (
        ("High-Temperature Furnace", "titanium", "personal furnace polar storm"),
        ("Titanium Alloy", "titanium", "output storage factory"),
        ("Blizzards", "geographic-s2", "blizzard waves snow freeze cold city zones"),
        ("Nuclear Furnace", "geographic-s2", "nuclear furnace radiation clearance mutant lizard"),
        ("Camp Contest", "geographic-s2", "camp contest scoring achievements"),
    ):
        add_item(items, seen, "Season 2", title, "Polar Storm", "season-2/index.html#polar-systems", f"assets/season-2/{icon}.webp", 5, f"{keywords} s2")

    # 10c. Season 2 guide sections and What's New
    guide, text = load_json("live_guide.json"), load_json("live_guide_text/en.json")
    for rule in guide["season2"]["rules"][:-1]:
        add_item(items, seen, "Season 2", text[rule["name"]], "Season rules",
                 "season-2/index.html#rules", f"assets/season-2/polar/{rule['art']}.webp", 5, "s2 polar rules " + " ".join(text[p["title"]] for p in rule["points"]))
    add_item(items, seen, "Season 2", "Temperature manual", "Polar Storm",
             "season-2/index.html#manual", "", 5, "burn freeze 50 -20 temperature s2")
    for event in guide["new_year"]["events"]:
        add_item(items, seen, "What's New", text[event["name"]], "New Year 2027", "updates/index.html#new-year", f"assets/updates/{event['art']}.webp", 5, "new year 2027 event")
    add_item(items, seen, "What's New", text[guide["decoration"]["name"]], "New decoration", "updates/index.html#decoration",
             "assets/updates/cryo-conductor.webp", 5, "cryo conductor decoration")
    add_item(items, seen, "What's New", "Changed values", "What’s new", "updates/index.html#changes", "", 5, "patch notes changelog update hotfix")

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
