const HEROES_DATA = [
  {
    "id": 10005,
    "damage_type": "Physical",
    "name": "Rachel",
    "display_name": "Rachel",
    "variant_note": null,
    "text_source_id": 10005,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 4165,
      "attack": 9421,
      "defense": 6114
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 4,
          "of": 8
        },
        "attack": {
          "rank": 5,
          "of": 8
        },
        "defense": {
          "rank": 4,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 26,
          "of": 32
        },
        "attack": {
          "rank": 16,
          "of": 32
        },
        "defense": {
          "rank": 25,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10016,
        "name": "Warrior Hero DEF +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/10005.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/10005.webp",
    "head_sprite": "Icon_Hero_Rachel",
    "story": "Before the catastrophe, vicious criminals were often slapped by him, and no one ever received a second slap. The surviving prisoners claimed that one slap was enough. After the catastrophe, the cruel enemies of the Abyss Empire were often slapped by him, and no enemy survived.",
    "skills": [
      {
        "slot": 1,
        "group_id": 1000510,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Heavy Rifle",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.85,
        "cooldown_ms": 1550,
        "cooldown": "1.85s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10005_1.webp",
        "icon_sprite": "Hero_Rachel_skill_01",
        "gear_upgrades": [],
        "description": "Fires heavy ammunition to attack enemies, dealing damage equal to 340.9% ATK.",
        "description_in_client": true,
        "template": "Fires heavy ammunition to attack enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "64%",
              "1.85",
              "0%"
            ],
            "text": "Fires heavy ammunition to attack enemies, dealing damage equal to 64% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "76.81%",
              "1.85",
              "0%"
            ],
            "text": "Fires heavy ammunition to attack enemies, dealing damage equal to 76.81% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "107.28%",
              "1.85",
              "0%"
            ],
            "text": "Fires heavy ammunition to attack enemies, dealing damage equal to 107.28% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "151.31%",
              "1.85",
              "0%"
            ],
            "text": "Fires heavy ammunition to attack enemies, dealing damage equal to 151.31% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "222.82%",
              "1.85",
              "0%"
            ],
            "text": "Fires heavy ammunition to attack enemies, dealing damage equal to 222.82% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "340.9%",
              "1.85",
              "0%"
            ],
            "text": "Fires heavy ammunition to attack enemies, dealing damage equal to 340.9% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 1000520,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Grenadier",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 9.2,
        "cooldown_ms": 9000,
        "cooldown": "9.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10005_2.webp",
        "icon_sprite": "Hero_Rachel_skill_02",
        "gear_upgrades": [],
        "description": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to 370.25% ATK.",
        "description_in_client": true,
        "template": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "108.33%",
              "9.2",
              "0%"
            ],
            "text": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to 108.33% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "130%",
              "9.2",
              "0%"
            ],
            "text": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to 130% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "147.08%",
              "9.2",
              "0%"
            ],
            "text": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to 147.08% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "203.54%",
              "9.2",
              "0%"
            ],
            "text": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to 203.54% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "255.16%",
              "9.2",
              "0%"
            ],
            "text": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to 255.16% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "370.25%",
              "9.2",
              "0%"
            ],
            "text": "Throws grenades consecutively to attack random enemies 4 times, dealing damage equal to 370.25% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "6"
            ],
            "text": "Increases the number of attacks to 6."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "45"
            ],
            "text": "Bonus damage is increased to 45%."
          },
          {
            "star": 4,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "8"
            ],
            "text": "Increases the number of attacks to 8."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 1000530,
        "type": 3,
        "type_name": "Passive",
        "name": "Caliber Modification",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10005_3.webp",
        "icon_sprite": "skill_icon_common12",
        "gear_upgrades": [],
        "description": "In combat, increases ATK by 28.15%.",
        "description_in_client": true,
        "template": "In combat, increases ATK by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "10.46%",
              "0%"
            ],
            "text": "In combat, increases ATK by 10.46%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "10.46%",
              "0%"
            ],
            "text": "In combat, increases ATK by 10.46%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "12.9%",
              "0%"
            ],
            "text": "In combat, increases ATK by 12.9%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "15.95%",
              "0%"
            ],
            "text": "In combat, increases ATK by 15.95%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "22.05%",
              "0%"
            ],
            "text": "In combat, increases ATK by 22.05%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "28.15%",
              "0%"
            ],
            "text": "In combat, increases ATK by 28.15%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases ATK by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases ATK by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 1000540,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/10005_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Burst damage",
        "ATK boost"
      ],
      "summary": "Fragile Warrior gunner who throws a 4-grenade volley and boosts her own attack.",
      "tips": [
        "Grenadier lands on random enemies (up to 8 grenades at 5★), so she is best against full enemy squads, not a single boss.",
        "Caliber Modification gives a flat +28.2% ATK in every fight, so she is one of the SSRs still worth using in PvP."
      ]
    }
  },
  {
    "id": 10006,
    "damage_type": "Physical",
    "name": "Nora",
    "display_name": "Nora",
    "variant_note": "Awakened Nora, unlocked through the Nora Awakening Project (the antidote questline). In the client she replaces the early-story crossbow Nora (#10011), who is not listed.",
    "text_source_id": 10006,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 5043,
      "attack": 8157,
      "defense": 6338
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 2,
          "of": 8
        },
        "attack": {
          "rank": 7,
          "of": 8
        },
        "defense": {
          "rank": 2,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 24,
          "of": 32
        },
        "attack": {
          "rank": 21,
          "of": 32
        },
        "defense": {
          "rank": 23,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10015,
        "name": "Warrior Hero ATK +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/10006.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/10006.webp",
    "head_sprite": "Icon_Hero_Nora",
    "story": "The enemy tide covered the coast; it wasn't vast but dense, like red tassels fluttering in the wind. As the wind blew stronger, it wove into a tapestry, gradually obscuring the limited view of the fortifications. The wind grew fiercer, and the tapestry fiercely lashed against the soldiers' faces, forcing them to press their heads tightly against their armor. The wind howled, and a cherry-colored blade flashed. In an instant, the cherry hue intertwined with the tapestry, which ceased to move.",
    "skills": [
      {
        "slot": 1,
        "group_id": 1000610,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Militia Rocket Launcher",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.2,
        "cooldown_ms": 1000,
        "cooldown": "1.2s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10006_1.webp",
        "icon_sprite": "skill_icon_common4",
        "gear_upgrades": [],
        "description": "Launches rockets at 2 random enemies, dealing damage equal to 223.19% ATK.",
        "description_in_client": true,
        "template": "Launches rockets at 2 random enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "41.13%",
              "1.2",
              "0%"
            ],
            "text": "Launches rockets at 2 random enemies, dealing damage equal to 41.13% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "49.36%",
              "1.2",
              "0%"
            ],
            "text": "Launches rockets at 2 random enemies, dealing damage equal to 49.36% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "69.27%",
              "1.2",
              "0%"
            ],
            "text": "Launches rockets at 2 random enemies, dealing damage equal to 69.27% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "98.13%",
              "1.2",
              "0%"
            ],
            "text": "Launches rockets at 2 random enemies, dealing damage equal to 98.13% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "145.35%",
              "1.2",
              "0%"
            ],
            "text": "Launches rockets at 2 random enemies, dealing damage equal to 145.35% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "223.19%",
              "1.2",
              "0%"
            ],
            "text": "Launches rockets at 2 random enemies, dealing damage equal to 223.19% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 1000620,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Scavenger",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": true,
        "cooldown_s": 9.3,
        "cooldown_ms": 9000,
        "cooldown": "9.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10006_2.webp",
        "icon_sprite": "Hero_Nora_skill_02",
        "gear_upgrades": [],
        "description": "Launches serum rockets at enemies, dealing damage equal to 907.36% ATK and increasing damage from monsters by 9% for 7s.",
        "description_in_client": true,
        "template": "Launches serum rockets at enemies, dealing damage equal to {0} ATK and increasing damage from monsters by 9% for 7s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "183.72%",
              "9.3",
              "0%"
            ],
            "text": "Launches serum rockets at enemies, dealing damage equal to 183.72% ATK and increasing damage from monsters by 9% for 7s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "220.47%",
              "9.3",
              "0%"
            ],
            "text": "Launches serum rockets at enemies, dealing damage equal to 220.47% ATK and increasing damage from monsters by 9% for 7s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "302.25%",
              "9.3",
              "0%"
            ],
            "text": "Launches serum rockets at enemies, dealing damage equal to 302.25% ATK and increasing damage from monsters by 9% for 7s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "418.85%",
              "9.3",
              "0%"
            ],
            "text": "Launches serum rockets at enemies, dealing damage equal to 418.85% ATK and increasing damage from monsters by 9% for 7s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "602.29%",
              "9.3",
              "0%"
            ],
            "text": "Launches serum rockets at enemies, dealing damage equal to 602.29% ATK and increasing damage from monsters by 9% for 7s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "907.36%",
              "9.3",
              "0%"
            ],
            "text": "Launches serum rockets at enemies, dealing damage equal to 907.36% ATK and increasing damage from monsters by 9% for 7s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 1000630,
        "type": 3,
        "type_name": "Passive",
        "name": "Treasure Hunter",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": null,
        "icon_sprite": "skill_icon_common3_new",
        "gear_upgrades": [],
        "description": "In combat, deals 12.03% more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by 77%.",
        "description_in_client": true,
        "template": "In combat, deals {0} more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by {1}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "4.56%",
              "25.9%"
            ],
            "text": "In combat, deals 4.56% more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by 25.9%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "4.56%",
              "30.9%"
            ],
            "text": "In combat, deals 4.56% more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by 30.9%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "5.59%",
              "39.5%"
            ],
            "text": "In combat, deals 5.59% more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by 39.5%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "6.88%",
              "49%"
            ],
            "text": "In combat, deals 6.88% more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by 49%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "9.45%",
              "63%"
            ],
            "text": "In combat, deals 9.45% more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by 63%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "12.03%",
              "77%"
            ],
            "text": "In combat, deals 12.03% more damage to monsters. After your squad defeats Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes, the resource acquisition of Oil, Food, and Iron Mine increases by 77%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases damage to monsters by {0}% and resource gain by {1}%.",
            "args": [
              "3",
              "5"
            ],
            "text": "Increases damage to monsters by 3% and resource gain by 5%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6% and 10"
            ],
            "text": "Increases bonus effect to 6% and 10%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9% and 15"
            ],
            "text": "Increases bonus effect to 9% and 15%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12% and 20"
            ],
            "text": "Increases bonus effect to 12% and 20%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15% and 25"
            ],
            "text": "Increases bonus effect to 15% and 25%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 1000640,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/10006_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "back",
      "tags": [
        "Zombie farming",
        "Bonus resources",
        "Account-wide buff"
      ],
      "summary": "Awakened Nora (after the antidote questline): the zombie-farming specialist. More resources from resource zombies, and a buff for every squad.",
      "tips": [
        "Owning her gives ALL your squads +5% damage to Wild and Rally Monsters, even when she is not deployed.",
        "Put her in the squad that farms Metal, Food and Oil Zombies and Elite Zombie Hordes: her squad gets more Iron Ore, Food and Oil from those kills.",
        "Her skills only work against monsters, so leave her out of PvP squads."
      ]
    }
  },
  {
    "id": 10007,
    "damage_type": "Physical",
    "name": "Arnold",
    "display_name": "Arnold",
    "variant_note": null,
    "text_source_id": 10007,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 13442,
      "attack": 8157,
      "defense": 10522
    },
    "stat_ranks": {
      "peer_scope": "UR Frontline",
      "peers": {
        "hp": {
          "rank": 3,
          "of": 7
        },
        "attack": {
          "rank": 5,
          "of": 7
        },
        "defense": {
          "rank": 3,
          "of": 7
        }
      },
      "all": {
        "hp": {
          "rank": 3,
          "of": 32
        },
        "attack": {
          "rank": 22,
          "of": 32
        },
        "defense": {
          "rank": 3,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10014,
        "name": "Warrior Hero HP +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/10007.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/10007.webp",
    "head_sprite": "Icon_Hero_Arnold",
    "story": "In an era of rapid advancements in AI biotechnology, it is the most precious star, becoming the mascot of this technology as a national treasure from the East. After acquiring AI, it crafted armor for itself and ventured further down the path of honing combat skills. The researchers regret showing it an old animated film about pandas and martial arts. Now, no one can defeat it!",
    "skills": [
      {
        "slot": 1,
        "group_id": 1000710,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Tactical Shotgun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.7,
        "cooldown_ms": 1600,
        "cooldown": "1.7s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10007_1.webp",
        "icon_sprite": "skill_icon_common20",
        "gear_upgrades": [
          {
            "weapon_level": 1
          }
        ],
        "description": "Attacks enemies with a shotgun, dealing damage equal to 503.2% ATK.",
        "description_in_client": true,
        "template": "Attacks enemies with a shotgun, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "72.2%",
              "1.7",
              "0%"
            ],
            "text": "Attacks enemies with a shotgun, dealing damage equal to 72.2% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "93.86%",
              "1.7",
              "0%"
            ],
            "text": "Attacks enemies with a shotgun, dealing damage equal to 93.86% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "137.7%",
              "1.7",
              "0%"
            ],
            "text": "Attacks enemies with a shotgun, dealing damage equal to 137.7% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "202.4%",
              "1.7",
              "0%"
            ],
            "text": "Attacks enemies with a shotgun, dealing damage equal to 202.4% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "324.9%",
              "1.7",
              "0%"
            ],
            "text": "Attacks enemies with a shotgun, dealing damage equal to 324.9% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "503.2%",
              "1.7",
              "0%"
            ],
            "text": "Attacks enemies with a shotgun, dealing damage equal to 503.2% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 1000720,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Field Support",
        "name_in_client": true,
        "effect_type": "Physical DEF",
        "effect_type_source": "Physical DEF",
        "is_pve_only": false,
        "cooldown_s": 10.2,
        "cooldown_ms": 10000,
        "cooldown": "10.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10007_2.webp",
        "icon_sprite": "skill_icon_common10",
        "gear_upgrades": [
          {
            "weapon_level": 10
          }
        ],
        "description": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 30% for 8s.",
        "description_in_client": true,
        "template": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by {0} for {2}s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "16.05%",
              "10.2",
              "5"
            ],
            "text": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 16.05% for 5s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "16.05%",
              "10.2",
              "6"
            ],
            "text": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 16.05% for 6s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "22.5%",
              "10.2",
              "6"
            ],
            "text": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 22.5% for 6s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "24%",
              "10.2",
              "7"
            ],
            "text": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 24% for 7s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "27%",
              "10.2",
              "7"
            ],
            "text": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 27% for 7s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30%",
              "10.2",
              "8"
            ],
            "text": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 30% for 8s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "6"
            ],
            "text": "Increases duration to 6 second(s)."
          },
          {
            "star": 2,
            "template": "Reduces Physical DMG taken by {0}%.",
            "args": [
              "5"
            ],
            "text": "Reduces Physical DMG taken by 5%."
          },
          {
            "star": 3,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "7"
            ],
            "text": "Increases duration to 7 second(s)."
          },
          {
            "star": 4,
            "template": "Affects all allies.",
            "args": [],
            "text": "Affects all allies."
          },
          {
            "star": 5,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 1000730,
        "type": 3,
        "type_name": "Passive",
        "name": "Tactical Shield",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10007_3.webp",
        "icon_sprite": "skill_icon_common11new",
        "gear_upgrades": [],
        "description": "In combat, reduces front-row allies' incoming damage by 17.7%.",
        "description_in_client": true,
        "template": "In combat, reduces front-row allies' incoming damage by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "4.3%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 4.3%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "6.4%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 6.4%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "8.9%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 8.9%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "11.5%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 11.5%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "14.6%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 14.6%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "17.7%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 17.7%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Reduces damage taken by {0}%.",
            "args": [
              "2"
            ],
            "text": "Reduces damage taken by 2%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases bonus effect to 4%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8"
            ],
            "text": "Increases bonus effect to 8%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases bonus effect to 10%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 1000740,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/10007_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": {
      "gear_id": 10007,
      "weapon_icon": "../assets/heroes/ui/weapon_10007.webp",
      "hero_art": "../assets/heroes/super_10007.webp",
      "season_day": 3,
      "level_cap": 30,
      "shards_per_level_curve": 2830,
      "strengthen_levels": 300,
      "strengthen_shards": 13500,
      "max_level_bonus": {
        "Hero HP": 702792.09,
        "Hero ATK": 8365.5,
        "Hero DEF": 4182.75,
        "DMG Resistance": 0.05
      },
      "skill_caps_at_max": [
        40,
        40,
        40,
        1
      ],
      "max_strengthen_personal": {
        "Hero HP": 252000,
        "Hero ATK": 10500,
        "Hero DEF": 900
      },
      "max_strengthen_all_heroes": {
        "Hero HP": 90000,
        "Hero ATK": 1800,
        "Hero DEF": 450
      },
      "keywords": [
        {
          "name": "Alloy Armor",
          "text": "Reduces the next auto attack damage taken. Stacks up to 3 times. Taking auto attack damage removes 1 stack."
        }
      ],
      "skills": [
        {
          "name": "Tactical Shotgun II",
          "description": "After every 2 auto attacks, Arnold grants 1 stack of [Alloy Armor] to 1 allied front-row unit, reducing the next auto attack damage it takes by 50%.",
          "icon": "../assets/heroes/skills/10007_gear_5.webp"
        },
        {
          "name": "Field Support II",
          "description": "Whenever Arnold casts his battle skill, he grants 1 stack of [Alloy Armor] to each of 3 random allied units, reducing the next auto attack damage they take by 50%.",
          "icon": "../assets/heroes/skills/10007_gear_6.webp"
        },
        {
          "name": "[Faction Boost] Warrior Vanguard",
          "description": "In battle, increases Life, Attack, and Defense of all allied Warrior Heroes by 7.5%",
          "icon": "../assets/heroes/skills/10007_gear_7.webp"
        },
        {
          "name": "[Battle Skill Enhancement] Alloy Armor",
          "description": "Arnold's [Alloy Armor] prioritizes allied heroes with the lowest current HP in battle, and its auto attack damage reduction increases to 75%.",
          "icon": "../assets/heroes/skills/10007_gear_8.webp"
        }
      ],
      "upgraded_skills": [
        {
          "slot": 1,
          "name": "Tactical Shotgun II",
          "at_max": "Attacks enemies with a shotgun, dealing damage equal to 503.2% ATK. After every 2 auto attacks, Arnold grants 1 stack of [Alloy Armor] to 1 allied front-row unit, reducing the next auto attack damage it takes by 50%.",
          "icon": "../assets/heroes/skills/10007_gear_1.webp"
        },
        {
          "slot": 2,
          "name": "Field Support II",
          "at_max": "Provides cover with a shield, reducing front-row allies' incoming Physical DMG by 30% for 8s. Whenever Arnold casts his battle skill, he grants 1 stack of [Alloy Armor] to each of 3 random allied units, reducing the next auto attack damage they take by 50%.",
          "icon": "../assets/heroes/skills/10007_gear_2.webp"
        }
      ]
    },
    "insight": {
      "focus": "pvp",
      "position": "front",
      "tags": [
        "Protects front row",
        "Physical defense"
      ],
      "summary": "Warrior tank who reduces the damage the whole front row takes.",
      "tips": [
        "Field Support cuts the front row's Physical damage taken by up to 30% for 8 seconds, and Tactical Shield adds a permanent 17.7% reduction.",
        "Field Support only blocks Physical damage. Against Radiation-heavy squads (Monroe, Yana, Leah, Lucian, Silas), add Virgilio or Bekka."
      ]
    }
  },
  {
    "id": 10008,
    "damage_type": "Physical",
    "name": "Zara",
    "display_name": "Zara",
    "variant_note": null,
    "text_source_id": 10008,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 8961,
      "attack": 5438,
      "defense": 7014
    },
    "stat_ranks": {
      "peer_scope": "SSR Frontline",
      "peers": {
        "hp": {
          "rank": 1,
          "of": 4
        },
        "attack": {
          "rank": 4,
          "of": 4
        },
        "defense": {
          "rank": 1,
          "of": 4
        }
      },
      "all": {
        "hp": {
          "rank": 8,
          "of": 32
        },
        "attack": {
          "rank": 31,
          "of": 32
        },
        "defense": {
          "rank": 18,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10014,
        "name": "Warrior Hero HP +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/10008.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/10008.webp",
    "head_sprite": "Icon_Hero_Zara",
    "story": "Once a perpetually burning meteorite, after crashing to Earth, it gained consciousness through the engineer Victor's obsession with silicon-based life and the enhancement of AI. It wanted to join the human resistance but was driven away as a monster that killed its father, Victor. It tried to pick flowers for a crying orphan it had just saved, but the flowers turned to ashes the moment they were picked. Every time it charged into battle to help humans, it was mistaken for a new weapon of the Abyss Empire and was hit by humans even more. The heat prevented it from embracing the humans it loved, so it embraced the enemies of humanity instead. Thank you for accepting him.",
    "skills": [
      {
        "slot": 1,
        "group_id": 1000810,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Flamethrower",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 4.2,
        "cooldown_ms": 4000,
        "cooldown": "4.2s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10008_1.webp",
        "icon_sprite": "Hero_Zara_skill_01",
        "gear_upgrades": [],
        "description": "Spews fire at enemies, dealing damage equal to 803.79% ATK.",
        "description_in_client": true,
        "template": "Spews fire at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "163.75%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 163.75% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "196.51%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 196.51% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "269%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 269% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "372.25%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 372.25% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "534.23%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 534.23% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "803.79%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 803.79% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 1000820,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Roar",
        "name_in_client": true,
        "effect_type": "Buff",
        "effect_type_source": "Buff",
        "is_pve_only": true,
        "cooldown_s": 9.1,
        "cooldown_ms": 9000,
        "cooldown": "9.1s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10008_2.webp",
        "icon_sprite": "skill_icon_common1",
        "gear_upgrades": [],
        "description": "Invigorates the spirit with a primal shout, reducing damage from monsters by 29.15% for 7s.",
        "description_in_client": true,
        "template": "Invigorates the spirit with a primal shout, reducing damage from monsters by {0} for 7s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "11.31%",
              "9.1",
              "0%"
            ],
            "text": "Invigorates the spirit with a primal shout, reducing damage from monsters by 11.31% for 7s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "11.31%",
              "9.1",
              "0%"
            ],
            "text": "Invigorates the spirit with a primal shout, reducing damage from monsters by 11.31% for 7s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "13.77%",
              "9.1",
              "0%"
            ],
            "text": "Invigorates the spirit with a primal shout, reducing damage from monsters by 13.77% for 7s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "16.85%",
              "9.1",
              "0%"
            ],
            "text": "Invigorates the spirit with a primal shout, reducing damage from monsters by 16.85% for 7s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "23%",
              "9.1",
              "0%"
            ],
            "text": "Invigorates the spirit with a primal shout, reducing damage from monsters by 23% for 7s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "29.15%",
              "9.1",
              "0%"
            ],
            "text": "Invigorates the spirit with a primal shout, reducing damage from monsters by 29.15% for 7s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Takes {0}% less damage from monsters.",
            "args": [
              "5"
            ],
            "text": "Takes 5% less damage from monsters."
          },
          {
            "star": 2,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases bonus effect to 10%."
          },
          {
            "star": 4,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "9"
            ],
            "text": "Increases duration to 9 second(s)."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 1000830,
        "type": 3,
        "type_name": "Passive",
        "name": "Robust Physique",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/10008_3.webp",
        "icon_sprite": "skill_icon_common9",
        "gear_upgrades": [],
        "description": "In combat, increases DEF by 61.6%.",
        "description_in_client": true,
        "template": "In combat, increases DEF by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "22.45%",
              "0%"
            ],
            "text": "In combat, increases DEF by 22.45%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "22.45%",
              "0%"
            ],
            "text": "In combat, increases DEF by 22.45%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "27.85%",
              "0%"
            ],
            "text": "In combat, increases DEF by 27.85%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "34.6%",
              "0%"
            ],
            "text": "In combat, increases DEF by 34.6%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "48.1%",
              "0%"
            ],
            "text": "In combat, increases DEF by 48.1%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "61.6%",
              "0%"
            ],
            "text": "In combat, increases DEF by 61.6%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases DEF by {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases DEF by 10%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "20"
            ],
            "text": "Increases bonus effect to 20%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "30"
            ],
            "text": "Increases bonus effect to 30%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "40"
            ],
            "text": "Increases bonus effect to 40%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "50"
            ],
            "text": "Increases bonus effect to 50%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 1000840,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/10008_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "front",
      "tags": [
        "Zombie tank",
        "Flamethrower"
      ],
      "summary": "Warrior tank built for zombie fights: her roar cuts damage from monsters and her passive raises her DEF.",
      "tips": [
        "Her flamethrower fires slowly (one attack every 4 seconds) but hits hard.",
        "Her roar only reduces damage from monsters, so use Arnold or Dirk in PvP."
      ]
    }
  },
  {
    "id": 20005,
    "damage_type": "Physical",
    "name": "Kim Mina",
    "display_name": "Kim Mina",
    "variant_note": null,
    "text_source_id": 20005,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 5183,
      "attack": 7994,
      "defense": 6370
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 1,
          "of": 8
        },
        "attack": {
          "rank": 8,
          "of": 8
        },
        "defense": {
          "rank": 1,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 23,
          "of": 32
        },
        "attack": {
          "rank": 24,
          "of": 32
        },
        "defense": {
          "rank": 22,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10010,
        "name": "Tactical Hero DEF +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/20005.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/20005.webp",
    "head_sprite": "Icon_Hero_Jinmina",
    "story": "She is a player with an extremely high decibel level. Even when the battle reaches its peak and the artillery is roaring, her voice still echoes through the skies. As a guerrilla, she is responsible for drawing enemy fire, and it's clear she's too competent at it. Often, allied soldiers are tempted to aim at her due to the noise.",
    "skills": [
      {
        "slot": 1,
        "group_id": 2000510,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Recurve Bow",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.3,
        "cooldown_ms": 1000,
        "cooldown": "1.3s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20005_1.webp",
        "icon_sprite": "skill_icon_common13",
        "gear_upgrades": [],
        "description": "Shoots arrows at enemies, dealing damage equal to 200.69% ATK.",
        "description_in_client": true,
        "template": "Shoots arrows at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "40.84%",
              "1.3",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 40.84% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "49%",
              "1.3",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 49% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "67.1%",
              "1.3",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 67.1% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "92.88%",
              "1.3",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 92.88% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "133.35%",
              "1.3",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 133.35% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "200.69%",
              "1.3",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 200.69% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 2000520,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Cheer Captain",
        "name_in_client": true,
        "effect_type": "Buff",
        "effect_type_source": "Buff",
        "is_pve_only": true,
        "cooldown_s": 9.2,
        "cooldown_ms": 9000,
        "cooldown": "9.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20005_2.webp",
        "icon_sprite": "skill_icon_common3",
        "gear_upgrades": [],
        "description": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by 25.1% for 5s.",
        "description_in_client": true,
        "template": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by {0} for 5s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "7.41%",
              "9.2",
              "0%"
            ],
            "text": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by 7.41% for 5s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "7.41%",
              "9.2",
              "0%"
            ],
            "text": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by 7.41% for 5s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "9.85%",
              "9.2",
              "0%"
            ],
            "text": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by 9.85% for 5s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "12.9%",
              "9.2",
              "0%"
            ],
            "text": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by 12.9% for 5s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "19%",
              "9.2",
              "0%"
            ],
            "text": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by 19% for 5s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "25.1%",
              "9.2",
              "0%"
            ],
            "text": "Boosts Morale with graceful dancing, increasing back-row allies' damage to monsters by 25.1% for 5s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "6"
            ],
            "text": "Increases duration to 6 second(s)."
          },
          {
            "star": 2,
            "template": "Deals {0}% more damage to monsters.",
            "args": [
              "2"
            ],
            "text": "Deals 2% more damage to monsters."
          },
          {
            "star": 3,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "7"
            ],
            "text": "Increases duration to 7 second(s)."
          },
          {
            "star": 4,
            "template": "Deals {0}% more damage to monsters.",
            "args": [
              "4"
            ],
            "text": "Deals 4% more damage to monsters."
          },
          {
            "star": 5,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 2000530,
        "type": 3,
        "type_name": "Passive",
        "name": "Agile Stance",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20005_3.webp",
        "icon_sprite": "skill_icon_common1",
        "gear_upgrades": [],
        "description": "In combat, reduces damage from monsters by 33.05%.",
        "description_in_client": true,
        "template": "In combat, reduces damage from monsters by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.41%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.41%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.41%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.41%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "12.67%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 12.67%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "16.75%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 16.75%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "24.9%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 24.9%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "33.05%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 33.05%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Takes {0}% less damage from monsters.",
            "args": [
              "2"
            ],
            "text": "Takes 2% less damage from monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases bonus effect to 4%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8"
            ],
            "text": "Increases bonus effect to 8%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases bonus effect to 10%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 2000540,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/20005_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "back",
      "tags": [
        "Buffs back row",
        "Zombie defense"
      ],
      "summary": "Tactical archer and cheerleader: her dance raises your back row's damage against monsters.",
      "tips": [
        "The stronger your back row, the more her buff is worth. Pair her with Leah, Silas or Katya in zombie events.",
        "Her buff and passive only work against monsters, so bench her for PvP."
      ]
    }
  },
  {
    "id": 20006,
    "damage_type": "Radiation",
    "name": "Conan",
    "display_name": "Conan",
    "variant_note": null,
    "text_source_id": 20006,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 8480,
      "attack": 5644,
      "defense": 6949
    },
    "stat_ranks": {
      "peer_scope": "SSR Frontline",
      "peers": {
        "hp": {
          "rank": 3,
          "of": 4
        },
        "attack": {
          "rank": 2,
          "of": 4
        },
        "defense": {
          "rank": 3,
          "of": 4
        }
      },
      "all": {
        "hp": {
          "rank": 10,
          "of": 32
        },
        "attack": {
          "rank": 29,
          "of": 32
        },
        "defense": {
          "rank": 20,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10008,
        "name": "Tactical Hero HP +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/20006.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/20006.webp",
    "head_sprite": "Icon_Hero_Conan",
    "story": "As a child, he was frail and often ill, suffering a severe fever that left him with lasting health issues, feeling cold even near a furnace. Once, while trying to warm himself in his father's chemistry lab, he accidentally spilled reagents on himself and caught fire, feeling much better afterward. As long as he burns, he feels energized. Within a few years, he transformed from emaciated to robust, and his personality shifted from introverted to bold and confident. Now, he is charismatic but struggles to connect with others. It's said that a strange creature named Red Thorn has been looking for him recently.",
    "skills": [
      {
        "slot": 1,
        "group_id": 2000610,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Spear Launcher",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.1,
        "cooldown_ms": 1000,
        "cooldown": "1.1s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": null,
        "icon_sprite": "Hero_Conan_skill_01",
        "gear_upgrades": [],
        "description": "Hurls a spear at the enemy, dealing damage equal to 201.69% ATK.",
        "description_in_client": true,
        "template": "Hurls a spear at the enemy, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "41.23%",
              "1.1",
              "0%"
            ],
            "text": "Hurls a spear at the enemy, dealing damage equal to 41.23% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "49.48%",
              "1.1",
              "0%"
            ],
            "text": "Hurls a spear at the enemy, dealing damage equal to 49.48% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "67.68%",
              "1.1",
              "0%"
            ],
            "text": "Hurls a spear at the enemy, dealing damage equal to 67.68% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "93.58%",
              "1.1",
              "0%"
            ],
            "text": "Hurls a spear at the enemy, dealing damage equal to 93.58% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "134.15%",
              "1.1",
              "0%"
            ],
            "text": "Hurls a spear at the enemy, dealing damage equal to 134.15% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "201.69%",
              "1.1",
              "0%"
            ],
            "text": "Hurls a spear at the enemy, dealing damage equal to 201.69% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 2000620,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Battle Anthem",
        "name_in_client": true,
        "effect_type": "Buff",
        "effect_type_source": "Buff",
        "is_pve_only": false,
        "cooldown_s": 9.2,
        "cooldown_ms": 9000,
        "cooldown": "9.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20006_2.webp",
        "icon_sprite": "skill_icon_common9",
        "gear_upgrades": [],
        "description": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by 34.8% for 6s.",
        "description_in_client": true,
        "template": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by {0} for 6s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "16.68%",
              "9.2",
              "0%"
            ],
            "text": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by 16.68% for 6s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "16.68%",
              "9.2",
              "0%"
            ],
            "text": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by 16.68% for 6s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "19.18%",
              "9.2",
              "0%"
            ],
            "text": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by 19.18% for 6s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "22.3%",
              "9.2",
              "0%"
            ],
            "text": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by 22.3% for 6s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "28.55%",
              "9.2",
              "0%"
            ],
            "text": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by 28.55% for 6s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "34.8%",
              "9.2",
              "0%"
            ],
            "text": "Chant a battle hymn to boost Morale, increasing front-row allies' DEF by 34.8% for 6s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "7"
            ],
            "text": "Increases duration to 7 second(s)."
          },
          {
            "star": 2,
            "template": "Increases DEF by {0}%.",
            "args": [
              "5"
            ],
            "text": "Increases DEF by 5%."
          },
          {
            "star": 3,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases bonus effect to 10%."
          },
          {
            "star": 5,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "9"
            ],
            "text": "Increases duration to 9 second(s)."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 2000630,
        "type": 3,
        "type_name": "Passive",
        "name": "Athlete",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20006_3.webp",
        "icon_sprite": "skill_icon_common1",
        "gear_upgrades": [],
        "description": "In combat, reduces damage from monsters by 26.95%.",
        "description_in_client": true,
        "template": "In combat, reduces damage from monsters by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.12%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.12%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.12%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.12%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "11.58%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 11.58%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "14.65%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 14.65%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "20.8%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 20.8%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "26.95%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 26.95%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Takes {0}% less damage from monsters.",
            "args": [
              "2"
            ],
            "text": "Takes 2% less damage from monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases bonus effect to 4%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8"
            ],
            "text": "Increases bonus effect to 8%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases bonus effect to 10%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 2000640,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/20006_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "front",
      "tags": [
        "Shields front row",
        "Zombie defense"
      ],
      "summary": "Tactical tank whose battle song gives the front row extra DEF (shield) for 6 seconds.",
      "tips": [
        "In this game DEF works as a shield that soaks damage until it breaks, so his song adds shield to your front line.",
        "His passive only reduces monster damage. In PvP, Bekka or Virgilio do the job better."
      ]
    }
  },
  {
    "id": 20009,
    "damage_type": "Physical",
    "name": "Logan",
    "display_name": "Logan",
    "variant_note": null,
    "text_source_id": 20009,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 4110,
      "attack": 9517,
      "defense": 6098
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 6,
          "of": 8
        },
        "attack": {
          "rank": 3,
          "of": 8
        },
        "defense": {
          "rank": 6,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 28,
          "of": 32
        },
        "attack": {
          "rank": 14,
          "of": 32
        },
        "defense": {
          "rank": 27,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10016,
        "name": "Warrior Hero DEF +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/20009.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/20009.webp",
    "head_sprite": "Icon_Hero_Logan",
    "story": "Even in this apocalyptic world, the Teutonic Knights persist, upholding the chivalric spirit to save lives. Galahad often stands on the rocks gazing at the sea, hoping for holy light to guide him, part the ocean, and allow him to wield his sword into the Abyss Empire, ending this catastrophe. He firmly believes that destiny has a reason for making him a knight, and since he bears the name of the Sacred Knight of Calamity, this unprecedented disaster will be concluded by him.",
    "skills": [
      {
        "slot": 1,
        "group_id": 2000910,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Pneumatic Launcher",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.7,
        "cooldown_ms": 1600,
        "cooldown": "1.7s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20009_1.webp",
        "icon_sprite": "Hero_Logan_skill_01",
        "gear_upgrades": [],
        "description": "Throws a Molotov cocktail at enemies, dealing damage equal to 352.75% ATK.",
        "description_in_client": true,
        "template": "Throws a Molotov cocktail at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "65.7%",
              "1.7",
              "0%"
            ],
            "text": "Throws a Molotov cocktail at enemies, dealing damage equal to 65.7% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "78.84%",
              "1.7",
              "0%"
            ],
            "text": "Throws a Molotov cocktail at enemies, dealing damage equal to 78.84% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "110.34%",
              "1.7",
              "0%"
            ],
            "text": "Throws a Molotov cocktail at enemies, dealing damage equal to 110.34% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "155.93%",
              "1.7",
              "0%"
            ],
            "text": "Throws a Molotov cocktail at enemies, dealing damage equal to 155.93% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "230.2%",
              "1.7",
              "0%"
            ],
            "text": "Throws a Molotov cocktail at enemies, dealing damage equal to 230.2% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "352.75%",
              "1.7",
              "0%"
            ],
            "text": "Throws a Molotov cocktail at enemies, dealing damage equal to 352.75% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 2000920,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Multiple Loading",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 9.3,
        "cooldown_ms": 9000,
        "cooldown": "9.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20009_2.webp",
        "icon_sprite": "Hero_Logan_skill_02",
        "gear_upgrades": [],
        "description": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to 946.38% ATK.",
        "description_in_client": true,
        "template": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "193.39%",
              "9.3",
              "0%"
            ],
            "text": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to 193.39% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "232.06%",
              "9.3",
              "0%"
            ],
            "text": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to 232.06% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "317.44%",
              "9.3",
              "0%"
            ],
            "text": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to 317.44% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "438.99%",
              "9.3",
              "0%"
            ],
            "text": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to 438.99% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "629.4%",
              "9.3",
              "0%"
            ],
            "text": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to 629.4% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "946.38%",
              "9.3",
              "0%"
            ],
            "text": "Continuously launches multiple high-explosive Molotov cocktails, randomly attacking 2 enemies, dealing damage equal to 946.38% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 2000930,
        "type": 3,
        "type_name": "Passive",
        "name": "High Pressure Air Pump",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/20009_3.webp",
        "icon_sprite": "Hero_Logan_skill_03",
        "gear_upgrades": [],
        "description": "In combat, increases ATK by 25.25%.",
        "description_in_client": true,
        "template": "In combat, increases ATK by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "10.46%",
              "0%"
            ],
            "text": "In combat, increases ATK by 10.46%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "10.46%",
              "0%"
            ],
            "text": "In combat, increases ATK by 10.46%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "12.5%",
              "0%"
            ],
            "text": "In combat, increases ATK by 12.5%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "15.05%",
              "0%"
            ],
            "text": "In combat, increases ATK by 15.05%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "20.15%",
              "0%"
            ],
            "text": "In combat, increases ATK by 20.15%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "25.25%",
              "0%"
            ],
            "text": "In combat, increases ATK by 25.25%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases ATK by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases ATK by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 2000940,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/20009_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "ATK boost",
        "Hits 2 targets"
      ],
      "summary": "Warrior Molotov thrower with a permanent attack boost and 2-target fire bombs.",
      "tips": [
        "His attack boost works in every fight, PvP included.",
        "His battle skill splits damage across 2 random enemies rather than focusing one."
      ]
    }
  },
  {
    "id": 30001,
    "damage_type": "Physical",
    "name": "Toxina",
    "display_name": "Toxina (SSR)",
    "variant_note": "SSR Toxina. In Season 2 she is upgraded to UR Toxina (#31001), who replaces her.",
    "text_source_id": 30001,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 8828,
      "attack": 5493,
      "defense": 6997
    },
    "stat_ranks": {
      "peer_scope": "SSR Frontline",
      "peers": {
        "hp": {
          "rank": 2,
          "of": 4
        },
        "attack": {
          "rank": 3,
          "of": 4
        },
        "defense": {
          "rank": 2,
          "of": 4
        }
      },
      "all": {
        "hp": {
          "rank": 9,
          "of": 32
        },
        "attack": {
          "rank": 30,
          "of": 32
        },
        "defense": {
          "rank": 19,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10014,
        "name": "Warrior Hero HP +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/30001.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/30001.webp",
    "head_sprite": "Icon_Hero_Brooks",
    "story": "Don't worry about any enemies slipping through; they are already surrounded by her.",
    "skills": [
      {
        "slot": 1,
        "group_id": 3000110,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Liquid Injector",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.7,
        "cooldown_ms": 1600,
        "cooldown": "1.7s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30001_1.webp",
        "icon_sprite": "Hero_Brooks_skill_01",
        "gear_upgrades": [],
        "description": "Sprays corrosive liquid at enemies, dealing damage equal to 346.25% ATK.",
        "description_in_client": true,
        "template": "Sprays corrosive liquid at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "66%",
              "1.7",
              "0%"
            ],
            "text": "Sprays corrosive liquid at enemies, dealing damage equal to 66% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "79.2%",
              "1.7",
              "0%"
            ],
            "text": "Sprays corrosive liquid at enemies, dealing damage equal to 79.2% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "110.2%",
              "1.7",
              "0%"
            ],
            "text": "Sprays corrosive liquid at enemies, dealing damage equal to 110.2% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "154.88%",
              "1.7",
              "0%"
            ],
            "text": "Sprays corrosive liquid at enemies, dealing damage equal to 154.88% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "227%",
              "1.7",
              "0%"
            ],
            "text": "Sprays corrosive liquid at enemies, dealing damage equal to 227% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "346.25%",
              "1.7",
              "0%"
            ],
            "text": "Sprays corrosive liquid at enemies, dealing damage equal to 346.25% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3000120,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Venom Burst",
        "name_in_client": true,
        "effect_type": "Debuff",
        "effect_type_source": "Debuff",
        "is_pve_only": false,
        "cooldown_s": 9.3,
        "cooldown_ms": 9000,
        "cooldown": "9.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30001_2.webp",
        "icon_sprite": "Hero_Brooks_skill_02",
        "gear_upgrades": [],
        "description": "Fires a venom shot, prioritizing 2 front-row enemies, dealing 609.05% of ATK as DMG, and reducing their ATK by 6% for 4s.",
        "description_in_client": true,
        "template": "Fires a venom shot, prioritizing 2 front-row enemies, dealing {0} of ATK as DMG, and reducing their ATK by 6% for 4s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "58.45%",
              "9.3",
              "0%"
            ],
            "text": "Fires a venom shot, prioritizing 2 front-row enemies, dealing 58.45% of ATK as DMG, and reducing their ATK by 6% for 4s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "70.15%",
              "9.3",
              "0%"
            ],
            "text": "Fires a venom shot, prioritizing 2 front-row enemies, dealing 70.15% of ATK as DMG, and reducing their ATK by 6% for 4s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "121.79%",
              "9.3",
              "0%"
            ],
            "text": "Fires a venom shot, prioritizing 2 front-row enemies, dealing 121.79% of ATK as DMG, and reducing their ATK by 6% for 4s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "202.86%",
              "9.3",
              "0%"
            ],
            "text": "Fires a venom shot, prioritizing 2 front-row enemies, dealing 202.86% of ATK as DMG, and reducing their ATK by 6% for 4s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "359.54%",
              "9.3",
              "0%"
            ],
            "text": "Fires a venom shot, prioritizing 2 front-row enemies, dealing 359.54% of ATK as DMG, and reducing their ATK by 6% for 4s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "609.05%",
              "9.3",
              "0%"
            ],
            "text": "Fires a venom shot, prioritizing 2 front-row enemies, dealing 609.05% of ATK as DMG, and reducing their ATK by 6% for 4s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": [],
        "value_note": "The client's own table gives a reduction above 100% here, which looks like a game data error. Shown as the game displays it."
      },
      {
        "slot": 3,
        "group_id": 3000130,
        "type": 3,
        "type_name": "Passive",
        "name": "Nimble Steps",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30001_3.webp",
        "icon_sprite": "skill_icon_common1",
        "gear_upgrades": [],
        "description": "In combat, reduces damage from monsters by 27.35%.",
        "description_in_client": true,
        "template": "In combat, reduces damage from monsters by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.52%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.52%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.52%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.52%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "11.97%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 11.97%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "15.05%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 15.05%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "21.2%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 21.2%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "27.35%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 27.35%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Takes {0}% less damage from monsters.",
            "args": [
              "3"
            ],
            "text": "Takes 3% less damage from monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3000140,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/30001_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "front",
      "tags": [
        "Weakens enemy ATK",
        "Zombie defense"
      ],
      "summary": "Warrior poison tank whose venom shot hits 2 front enemies and lowers their attack by 6% for 4 seconds.",
      "tips": [
        "The -6% ATK works on any enemy, players included.",
        "Her passive only reduces monster damage, so she is mainly a zombie tank."
      ]
    }
  },
  {
    "id": 30003,
    "damage_type": "Physical",
    "name": "Aria",
    "display_name": "Aria (SSR)",
    "variant_note": "SSR Aria. In Season 1 she is upgraded to UR Aria (#31003), who replaces her.",
    "text_source_id": 30003,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 4138,
      "attack": 9469,
      "defense": 6106
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 5,
          "of": 8
        },
        "attack": {
          "rank": 4,
          "of": 8
        },
        "defense": {
          "rank": 5,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 27,
          "of": 32
        },
        "attack": {
          "rank": 15,
          "of": 32
        },
        "defense": {
          "rank": 26,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10015,
        "name": "Warrior Hero ATK +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/30003.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/30003.webp",
    "head_sprite": "Icon_Hero_Alia",
    "story": "This deep blue mecha excels in ocean combat. Tentacle monsters? Child's play. Like a shark, he'll show enemies who's the predator and who's prey, even though he's allergic to seafood.",
    "skills": [
      {
        "slot": 1,
        "group_id": 3000310,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Automatic Rifle",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.4,
        "cooldown_ms": 1100,
        "cooldown": "1.4s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30003_1.webp",
        "icon_sprite": "skill_icon_common15",
        "gear_upgrades": [],
        "description": "Fires pulse bullets at enemies, dealing damage equal to 234.65% ATK.",
        "description_in_client": true,
        "template": "Fires pulse bullets at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "45.43%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 45.43% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "54.52%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 54.52% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "75.56%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 75.56% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "105.81%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 105.81% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "154.32%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 154.32% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "234.65%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 234.65% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3000320,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Unload Magazine",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 9.1,
        "cooldown_ms": 9000,
        "cooldown": "9.1s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30003_2.webp",
        "icon_sprite": "skill_icon_common2",
        "gear_upgrades": [],
        "description": "Unleashes rapid fire at enemies, dealing damage equal to 1753.53% ATK.",
        "description_in_client": true,
        "template": "Unleashes rapid fire at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "366.75%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 366.75% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "440.1%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 440.1% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "598.72%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 598.72% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "823.57%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 823.57% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "1172.02%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 1172.02% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "1753.53%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 1753.53% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 3000330,
        "type": 3,
        "type_name": "Passive",
        "name": "Zombie Hunter",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30003_3.webp",
        "icon_sprite": "skill_icon_common3",
        "gear_upgrades": [],
        "description": "In combat, back-row Warrior allies deal 22.85% more damage to monsters.",
        "description_in_client": true,
        "template": "In combat, back-row Warrior allies deal {0} more damage to monsters.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "5.3%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 5.3% more damage to monsters."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "5.3%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 5.3% more damage to monsters."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "7.72%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 7.72% more damage to monsters."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "10.75%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 10.75% more damage to monsters."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "16.8%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 16.8% more damage to monsters."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "22.85%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 22.85% more damage to monsters."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage to monsters.",
            "args": [
              "2"
            ],
            "text": "Deals 2% more damage to monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases bonus effect to 4%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8"
            ],
            "text": "Increases bonus effect to 8%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases bonus effect to 10%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3000340,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/30003_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "back",
      "tags": [
        "Buffs Warrior back row",
        "Zombie damage"
      ],
      "summary": "SSR Aria: a quick-firing rifle and a passive that makes your back-row Warriors hit monsters harder.",
      "tips": [
        "In Season 1 she is upgraded to UR Aria (#31003), who replaces her.",
        "Her passive gives back-row Warriors up to +22.9% damage to monsters, a natural fit next to Monroe, Lucian, Rachel and Logan in zombie content."
      ]
    }
  },
  {
    "id": 30004,
    "damage_type": "Radiation",
    "name": "Celeste",
    "display_name": "Celeste",
    "variant_note": null,
    "text_source_id": 30004,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 3454,
      "attack": 10898,
      "defense": 5895
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 8,
          "of": 8
        },
        "attack": {
          "rank": 1,
          "of": 8
        },
        "defense": {
          "rank": 8,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 30,
          "of": 32
        },
        "attack": {
          "rank": 11,
          "of": 32
        },
        "defense": {
          "rank": 29,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10013,
        "name": "Assault Hero DEF +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/30004.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/30004.webp",
    "head_sprite": "Icon_Hero_Celeste",
    "story": "She doesn't have pointed long ears, yet the troops still call her Little Lynx. During the First Abyss War, she was sent from the rear to support the front lines. Her exceptional mobility and support coordination made her popular on any battlefield she joined. So, although the Human Earth Alliance suffered heavy casualties, everyone loved Little Lynx.",
    "skills": [
      {
        "slot": 1,
        "group_id": 3000410,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Rocket Launcher",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.2,
        "cooldown_ms": 1000,
        "cooldown": "1.2s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30004_1.webp",
        "icon_sprite": "Hero_Celeste_skill_01",
        "gear_upgrades": [],
        "description": "Fires rockets at enemies, dealing damage equal to 201.44% ATK.",
        "description_in_client": true,
        "template": "Fires rockets at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "41.13%",
              "1.2",
              "0%"
            ],
            "text": "Fires rockets at enemies, dealing damage equal to 41.13% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "49.36%",
              "1.2",
              "0%"
            ],
            "text": "Fires rockets at enemies, dealing damage equal to 49.36% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "67.53%",
              "1.2",
              "0%"
            ],
            "text": "Fires rockets at enemies, dealing damage equal to 67.53% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "93.41%",
              "1.2",
              "0%"
            ],
            "text": "Fires rockets at enemies, dealing damage equal to 93.41% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "133.95%",
              "1.2",
              "0%"
            ],
            "text": "Fires rockets at enemies, dealing damage equal to 133.95% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "201.44%",
              "1.2",
              "0%"
            ],
            "text": "Fires rockets at enemies, dealing damage equal to 201.44% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3000420,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "White Phosphorus Munition",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 9.2,
        "cooldown_ms": 9000,
        "cooldown": "9.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30004_2.webp",
        "icon_sprite": "Hero_Celeste_skill_02",
        "gear_upgrades": [],
        "description": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to 493.6% ATK.",
        "description_in_client": true,
        "template": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "96.89%",
              "9.2",
              "0%"
            ],
            "text": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to 96.89% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "116.27%",
              "9.2",
              "0%"
            ],
            "text": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to 116.27% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "146.92%",
              "9.2",
              "0%"
            ],
            "text": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to 146.92% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "223.81%",
              "9.2",
              "0%"
            ],
            "text": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to 223.81% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "316.4%",
              "9.2",
              "0%"
            ],
            "text": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to 316.4% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "493.6%",
              "9.2",
              "0%"
            ],
            "text": "Shoots white phosphorus rounds at the 2 front enemies, dealing damage equal to 493.6% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Reduces target's DEF by {0}% for {1}s.",
            "args": [
              "10",
              "6"
            ],
            "text": "Reduces target's DEF by 10% for 6s."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "45"
            ],
            "text": "Bonus damage is increased to 45%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 3000430,
        "type": 3,
        "type_name": "Passive",
        "name": "Disciple",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30004_3.webp",
        "icon_sprite": "skill_icon_common12",
        "gear_upgrades": [],
        "description": "In combat, increases ATK by 18.85%.",
        "description_in_client": true,
        "template": "In combat, increases ATK by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.86%",
              "0%"
            ],
            "text": "In combat, increases ATK by 9.86%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.86%",
              "0%"
            ],
            "text": "In combat, increases ATK by 9.86%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "11.1%",
              "0%"
            ],
            "text": "In combat, increases ATK by 11.1%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "12.65%",
              "0%"
            ],
            "text": "In combat, increases ATK by 12.65%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "15.75%",
              "0%"
            ],
            "text": "In combat, increases ATK by 15.75%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "18.85%",
              "0%"
            ],
            "text": "In combat, increases ATK by 18.85%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases ATK by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases ATK by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3000440,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/30004_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Highest SSR attack",
        "Hits front row"
      ],
      "summary": "The hardest-hitting SSR (and the most fragile one): an Assault rocket gunner.",
      "tips": [
        "Her phosphorus rounds hit the 2 front enemies, so she shreds tanks.",
        "She has the lowest HP of any SSR, so keep two solid tanks in front of her."
      ]
    }
  },
  {
    "id": 30005,
    "damage_type": "Physical",
    "name": "Lee Yu",
    "display_name": "Lee Yu",
    "variant_note": null,
    "text_source_id": 30005,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 4006,
      "attack": 9707,
      "defense": 6068
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 7,
          "of": 8
        },
        "attack": {
          "rank": 2,
          "of": 8
        },
        "defense": {
          "rank": 7,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 29,
          "of": 32
        },
        "attack": {
          "rank": 12,
          "of": 32
        },
        "defense": {
          "rank": 28,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10012,
        "name": "Assault Hero ATK +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/30005.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/30005.webp",
    "head_sprite": "Icon_Hero_Liyu",
    "story": "People doubt the power of colors, especially in battle. Yet, she, with her extraordinary perception of colors, can work wonders, harm foes, heal wounds, and materialize objects... as if colors become omnipotent in her hands. The colors she sees differ vastly from those perceived by ordinary people, and her understanding of them is beyond mortal comprehension. \"Colors are magical mediums, spirits. Just because you can't see them, you can't understand,\" she explained.",
    "skills": [
      {
        "slot": 1,
        "group_id": 3000510,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Dual Pistols",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.3,
        "cooldown_ms": 1550,
        "cooldown": "1.3s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30005_1.webp",
        "icon_sprite": "skill_icon_common27",
        "gear_upgrades": [],
        "description": "Attacks enemies with Dual Pistols, dealing damage equal to 209.19% ATK.",
        "description_in_client": true,
        "template": "Attacks enemies with Dual Pistols, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "41.34%",
              "1.3",
              "0%"
            ],
            "text": "Attacks enemies with Dual Pistols, dealing damage equal to 41.34% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "49.6%",
              "1.3",
              "0%"
            ],
            "text": "Attacks enemies with Dual Pistols, dealing damage equal to 49.6% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "68.4%",
              "1.3",
              "0%"
            ],
            "text": "Attacks enemies with Dual Pistols, dealing damage equal to 68.4% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "95.33%",
              "1.3",
              "0%"
            ],
            "text": "Attacks enemies with Dual Pistols, dealing damage equal to 95.33% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "138.15%",
              "1.3",
              "0%"
            ],
            "text": "Attacks enemies with Dual Pistols, dealing damage equal to 138.15% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "209.19%",
              "1.3",
              "0%"
            ],
            "text": "Attacks enemies with Dual Pistols, dealing damage equal to 209.19% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3000520,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Frag Grenade",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 9.1,
        "cooldown_ms": 9000,
        "cooldown": "9.1s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30005_2.webp",
        "icon_sprite": "skill_icon_common14",
        "gear_upgrades": [],
        "description": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to 16.1% ATK.",
        "description_in_client": true,
        "template": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "7.11%",
              "9.1",
              "0%"
            ],
            "text": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to 7.11% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "7.11%",
              "9.1",
              "0%"
            ],
            "text": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to 7.11% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "8.35%",
              "9.1",
              "0%"
            ],
            "text": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to 8.35% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "9.9%",
              "9.1",
              "0%"
            ],
            "text": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to 9.9% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "13%",
              "9.1",
              "0%"
            ],
            "text": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to 13% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "16.1%",
              "9.1",
              "0%"
            ],
            "text": "Hurls multiple grenades at random enemies 5 times, dealing damage equal to 16.1% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "7"
            ],
            "text": "Increases the number of attacks to 7."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "45"
            ],
            "text": "Bonus damage is increased to 45%."
          },
          {
            "star": 4,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "9"
            ],
            "text": "Increases the number of attacks to 9."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 3000530,
        "type": 3,
        "type_name": "Passive",
        "name": "Martial Arts Family",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30005_3.webp",
        "icon_sprite": "skill_icon_common3",
        "gear_upgrades": [],
        "description": "In combat, deal 33.25% more damage to monsters.",
        "description_in_client": true,
        "template": "In combat, deal {0} more damage to monsters.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.62%",
              "0%"
            ],
            "text": "In combat, deal 9.62% more damage to monsters."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.62%",
              "0%"
            ],
            "text": "In combat, deal 9.62% more damage to monsters."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "12.87%",
              "0%"
            ],
            "text": "In combat, deal 12.87% more damage to monsters."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "16.95%",
              "0%"
            ],
            "text": "In combat, deal 16.95% more damage to monsters."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.1%",
              "0%"
            ],
            "text": "In combat, deal 25.1% more damage to monsters."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "33.25%",
              "0%"
            ],
            "text": "In combat, deal 33.25% more damage to monsters."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage to monsters.",
            "args": [
              "3"
            ],
            "text": "Deals 3% more damage to monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3000540,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/30005_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "back",
      "tags": [
        "5 grenades",
        "Zombie damage"
      ],
      "summary": "Assault grenadier: 5 grenades per battle skill and extra damage to monsters.",
      "tips": [
        "Five random grenades make him one of the best SSRs for clearing zombie waves.",
        "His passive only works against monsters. For PvP, Celeste is the better Assault SSR."
      ]
    }
  },
  {
    "id": 30006,
    "damage_type": "Radiation",
    "name": "Monroe",
    "display_name": "Monroe",
    "variant_note": null,
    "text_source_id": 30006,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 5836,
      "attack": 14893,
      "defense": 9052
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 7,
          "of": 9
        },
        "attack": {
          "rank": 3,
          "of": 9
        },
        "defense": {
          "rank": 7,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 20,
          "of": 32
        },
        "attack": {
          "rank": 3,
          "of": 32
        },
        "defense": {
          "rank": 15,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10015,
        "name": "Warrior Hero ATK +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/30006.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/30006.webp",
    "head_sprite": "Icon_Hero_Monroe",
    "story": "Androids should be noble and beautiful works of art, not mass-produced or made carelessly, nor should they become tools for human laziness. She should have thoughts, emotions, and love. She is imperfect, has a temper, and should not be bound by cold code to remain loyal to humans. Let her decide whether to use her power to protect or destroy us. If you truly create her in the future... please name her Anna. —Professor K's last words",
    "skills": [
      {
        "slot": 1,
        "group_id": 3000610,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Tactical Sniper Rifle",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.65,
        "cooldown_ms": 1550,
        "cooldown": "1.65s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30006_1.webp",
        "icon_sprite": "Hero_Monroe_skill_01",
        "gear_upgrades": [
          {
            "weapon_level": 1
          }
        ],
        "description": "Attacks enemies with a sniper rifle, dealing damage equal to 485.92% ATK.",
        "description_in_client": true,
        "template": "Attacks enemies with a sniper rifle, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "70.43%",
              "1.65",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 70.43% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "91.56%",
              "1.65",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 91.56% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "134.01%",
              "1.65",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 134.01% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "196.53%",
              "1.65",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 196.53% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "314.44%",
              "1.65",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 314.44% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "485.92%",
              "1.65",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 485.92% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "185"
            ],
            "text": "Bonus damage is increased to 185%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "270"
            ],
            "text": "Bonus damage is increased to 270%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3000620,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Strong Reinforcement",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 10.3,
        "cooldown_ms": 10000,
        "cooldown": "10.3s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30006_2.webp",
        "icon_sprite": "Hero_Monroe_skill_02",
        "gear_upgrades": [
          {
            "weapon_level": 10
          },
          {
            "weapon_level": 30
          }
        ],
        "description": "Calls in a tank to launch rockets at random enemies 16 times, dealing damage equal to 291.28% ATK.",
        "description_in_client": true,
        "template": "Calls in a tank to launch rockets at random enemies {2} times, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "74.2%",
              "10.3",
              "8"
            ],
            "text": "Calls in a tank to launch rockets at random enemies 8 times, dealing damage equal to 74.2% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "96.46%",
              "10.3",
              "8"
            ],
            "text": "Calls in a tank to launch rockets at random enemies 8 times, dealing damage equal to 96.46% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "96.46%",
              "10.3",
              "12"
            ],
            "text": "Calls in a tank to launch rockets at random enemies 12 times, dealing damage equal to 96.46% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "145.69%",
              "10.3",
              "12"
            ],
            "text": "Calls in a tank to launch rockets at random enemies 12 times, dealing damage equal to 145.69% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "185.98%",
              "10.3",
              "16"
            ],
            "text": "Calls in a tank to launch rockets at random enemies 16 times, dealing damage equal to 185.98% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "291.28%",
              "10.3",
              "16"
            ],
            "text": "Calls in a tank to launch rockets at random enemies 16 times, dealing damage equal to 291.28% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "30"
            ],
            "text": "Deals 30% more damage."
          },
          {
            "star": 2,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "12"
            ],
            "text": "Increases the number of attacks to 12."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "16"
            ],
            "text": "Increases the number of attacks to 16."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "120"
            ],
            "text": "Bonus damage is increased to 120%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 3000630,
        "type": 3,
        "type_name": "Passive",
        "name": "Scout",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30006_3.webp",
        "icon_sprite": "Hero_Monroe_skill_03",
        "gear_upgrades": [],
        "description": "In combat, increases Radiation DMG by 30.5%.",
        "description_in_client": true,
        "template": "In combat, increases Radiation DMG by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.7%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 9.7%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.7%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 12.7%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "16.5%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 16.5%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "20.5%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 20.5%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.5%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 25.5%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.5%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 30.5%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases Radiation DMG by {0}%",
            "args": [
              "3"
            ],
            "text": "Increases Radiation DMG by 3%"
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3000640,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/30006_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": {
      "gear_id": 30006,
      "weapon_icon": "../assets/heroes/ui/weapon_30006.webp",
      "hero_art": "../assets/heroes/super_30006.webp",
      "season_day": 3,
      "level_cap": 30,
      "shards_per_level_curve": 2830,
      "strengthen_levels": 300,
      "strengthen_shards": 13500,
      "max_level_bonus": {
        "Hero HP": 702792.09,
        "Hero ATK": 8365.5,
        "Hero DEF": 4182.75,
        "DMG Resistance": 0.05
      },
      "skill_caps_at_max": [
        40,
        40,
        40,
        1
      ],
      "max_strengthen_personal": {
        "Hero HP": 252000,
        "Hero ATK": 10500,
        "Hero DEF": 900
      },
      "max_strengthen_all_heroes": {
        "Hero HP": 90000,
        "Hero ATK": 1800,
        "Hero DEF": 450
      },
      "keywords": [
        {
          "name": "Barrage Amplification",
          "text": "Radiation damage increased by 3%. Stacks up to 15%"
        }
      ],
      "skills": [
        {
          "name": "Tactical Sniper Rifle II",
          "description": "Monroe gains 1 stack of [Barrage Amplification] whenever her auto attack crits, stacking up to the number of Warrior Heroes in your team.",
          "icon": "../assets/heroes/skills/30006_gear_5.webp"
        },
        {
          "name": "Strong Reinforcement II",
          "description": "For every stack of [Barrage Amplification], Monroe fires an additional 1 rocket at random enemies",
          "icon": "../assets/heroes/skills/30006_gear_6.webp"
        },
        {
          "name": "[Faction Boost] Warrior Vanguard",
          "description": "In battle, increases Life, Attack, and Defense of all allied Warrior Heroes by 7.5%",
          "icon": "../assets/heroes/skills/30006_gear_7.webp"
        },
        {
          "name": "[Battle Skill Enhancement] Annihilation Barrage",
          "description": "When Monroe has 4 stacks of [Barrage Amplification], she launches a Devastating Rocket that deals additional 5% Radiation damage to 3 enemies around the impact point",
          "icon": "../assets/heroes/skills/30006_gear_8.webp"
        }
      ],
      "upgraded_skills": [
        {
          "slot": 1,
          "name": "Tactical Sniper Rifle II",
          "at_max": "Attack enemies with a sniper rifle, dealing 541.98% damage; on Crit, gain 1 stack of [Barrage Amplification], stacking up to the number of Warrior Heroes in your team.",
          "icon": "../assets/heroes/skills/30006_gear_1.webp"
        },
        {
          "slot": 2,
          "name": "Strong Reinforcement II",
          "at_max": "Call in a tank to launch rockets at random enemies 16x, dealing 374.27% damage; for each stack of [Barrage Amplification], fire an additional 1 rocket",
          "icon": "../assets/heroes/skills/30006_gear_2.webp"
        }
      ]
    },
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Radiation damage",
        "Exclusive weapon",
        "Warrior squads"
      ],
      "summary": "Warrior sniper with an exclusive weapon that grows stronger with every Warrior in the squad.",
      "tips": [
        "With her weapon, each of her own critical hits adds a stack of +3% Radiation damage (max 15%). The stack cap equals the number of Warriors in your squad, so fill the squad with Warriors.",
        "At 4 stacks she also fires a Devastating Rocket at 3 enemies.",
        "Her battle skill is available from Hero Lv. 1; everyone else waits until Lv. 5.",
        "Her weapon unlocks earliest in the season (day 3; Leah day 17, Yana day 38)."
      ]
    }
  },
  {
    "id": 30007,
    "damage_type": "Radiation",
    "name": "Jack",
    "display_name": "Jack",
    "variant_note": null,
    "text_source_id": 30007,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 7880,
      "attack": 5933,
      "defense": 6863
    },
    "stat_ranks": {
      "peer_scope": "SSR Frontline",
      "peers": {
        "hp": {
          "rank": 4,
          "of": 4
        },
        "attack": {
          "rank": 1,
          "of": 4
        },
        "defense": {
          "rank": 4,
          "of": 4
        }
      },
      "all": {
        "hp": {
          "rank": 11,
          "of": 32
        },
        "attack": {
          "rank": 28,
          "of": 32
        },
        "defense": {
          "rank": 21,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10011,
        "name": "Assault Hero HP +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/30007.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/30007.webp",
    "head_sprite": "Icon_Hero_Jack",
    "story": "When I was with the special forces, I aimed at people, and the moment I pulled the trigger, I was the taker, stripping away the target's future possibilities. Now it's different. Whether it's those red war machines or genetically modified monsters, theoretically, they don't have plans or dreams for their future. But then, how is this different from shooting at fixed targets? So now I roam various battlefields. Yes, I still want to be the taker.",
    "skills": [
      {
        "slot": 1,
        "group_id": 3000710,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Tactical Grenade",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.75,
        "cooldown_ms": 1000,
        "cooldown": "1.75s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": null,
        "icon_sprite": "Hero_Jack_skill_01",
        "gear_upgrades": [],
        "description": "Throws a grenade at enemies, dealing damage equal to 317.9% ATK and reducing their movement speed.",
        "description_in_client": true,
        "template": "Throws a grenade at enemies, dealing damage equal to {0} ATK and reducing their movement speed.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "63.51%",
              "1.75",
              "0%"
            ],
            "text": "Throws a grenade at enemies, dealing damage equal to 63.51% ATK and reducing their movement speed."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "76.21%",
              "1.75",
              "0%"
            ],
            "text": "Throws a grenade at enemies, dealing damage equal to 76.21% ATK and reducing their movement speed."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "104.81%",
              "1.75",
              "0%"
            ],
            "text": "Throws a grenade at enemies, dealing damage equal to 104.81% ATK and reducing their movement speed."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "145.7%",
              "1.75",
              "0%"
            ],
            "text": "Throws a grenade at enemies, dealing damage equal to 145.7% ATK and reducing their movement speed."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "210.42%",
              "1.75",
              "0%"
            ],
            "text": "Throws a grenade at enemies, dealing damage equal to 210.42% ATK and reducing their movement speed."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "317.9%",
              "1.75",
              "0%"
            ],
            "text": "Throws a grenade at enemies, dealing damage equal to 317.9% ATK and reducing their movement speed."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": [],
        "value_note": "The client's own table gives a reduction above 100% here, which looks like a game data error. Shown as the game displays it."
      },
      {
        "slot": 2,
        "group_id": 3000720,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Pincer Tactic",
        "name_in_client": true,
        "effect_type": "Buff",
        "effect_type_source": "Buff",
        "is_pve_only": true,
        "cooldown_s": 9.2,
        "cooldown_ms": 9000,
        "cooldown": "9.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30007_2.webp",
        "icon_sprite": "Hero_Jack_skill_02",
        "gear_upgrades": [],
        "description": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by 295.18% for 6s.",
        "description_in_client": true,
        "template": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by {0} for 6s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "86.61%",
              "9.2",
              "0%"
            ],
            "text": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by 86.61% for 6s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "103.93%",
              "9.2",
              "0%"
            ],
            "text": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by 103.93% for 6s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "117.51%",
              "9.2",
              "0%"
            ],
            "text": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by 117.51% for 6s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "162.51%",
              "9.2",
              "0%"
            ],
            "text": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by 162.51% for 6s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "203.54%",
              "9.2",
              "0%"
            ],
            "text": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by 203.54% for 6s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "295.18%",
              "9.2",
              "0%"
            ],
            "text": "Employs the Pincer Tactic, reducing front-row allies' damage from monsters by 295.18% for 6s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          },
          {
            "star": 2,
            "template": "Takes {0}% less damage from monsters.",
            "args": [
              "2"
            ],
            "text": "Takes 2% less damage from monsters."
          },
          {
            "star": 3,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "9"
            ],
            "text": "Increases duration to 9 second(s)."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases bonus effect to 4%."
          },
          {
            "star": 5,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "10"
            ],
            "text": "Increases duration to 10 second(s)."
          }
        ],
        "keywords": [],
        "value_note": "The client's own table gives a reduction above 100% here, which looks like a game data error. Shown as the game displays it."
      },
      {
        "slot": 3,
        "group_id": 3000730,
        "type": 3,
        "type_name": "Passive",
        "name": "Zombie Nemesis",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30007_3.webp",
        "icon_sprite": "skill_icon_common1",
        "gear_upgrades": [],
        "description": "In combat, reduces damage from monsters by 27.25%.",
        "description_in_client": true,
        "template": "In combat, reduces damage from monsters by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.41%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.41%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.41%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 9.41%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "11.88%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 11.88%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "14.95%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 14.95%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "21.1%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 21.1%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "27.25%",
              "0%"
            ],
            "text": "In combat, reduces damage from monsters by 27.25%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Takes {0}% less damage from monsters.",
            "args": [
              "2"
            ],
            "text": "Takes 2% less damage from monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases bonus effect to 4%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8"
            ],
            "text": "Increases bonus effect to 8%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases bonus effect to 10%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3000740,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/30007_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "front",
      "tags": [
        "Slows enemies",
        "Zombie defense"
      ],
      "summary": "Assault tank whose grenades slow enemies and whose tactics cut monster damage to the front row.",
      "tips": [
        "Tactical Grenade also slows enemies, which buys time against charging zombies.",
        "His damage reduction only works against monsters. For PvP fronts use Vera or Vince.",
        "The client's own table gives Pincer Tactic an impossible value (295% damage reduction at 5★), which looks like a game data error."
      ]
    }
  },
  {
    "id": 30011,
    "damage_type": "Physical",
    "name": "Jackson",
    "display_name": "Jackson",
    "variant_note": null,
    "text_source_id": 30011,
    "quality": 3,
    "quality_name": "SR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 3452,
      "attack": 7539,
      "defense": 4986
    },
    "stat_ranks": {
      "peer_scope": "SR Backline",
      "peers": {
        "hp": {
          "rank": 1,
          "of": 1
        },
        "attack": {
          "rank": 1,
          "of": 1
        },
        "defense": {
          "rank": 1,
          "of": 1
        }
      },
      "all": {
        "hp": {
          "rank": 31,
          "of": 32
        },
        "attack": {
          "rank": 27,
          "of": 32
        },
        "defense": {
          "rank": 31,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10106,
        "name": "Soldier Load Increase",
        "value": 0.01
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/30011.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_3.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/30011.webp",
    "head_sprite": "Icon_Hero_Jackson",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 3001110,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Charge Detonator",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.65,
        "cooldown_ms": 1350,
        "cooldown": "1.65s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30011_1.webp",
        "icon_sprite": "Hero_Jackson_skill_01",
        "gear_upgrades": [],
        "description": "Hurls a detonator at enemies, dealing damage equal to 508.68% ATK.",
        "description_in_client": true,
        "template": "Hurls a detonator at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "70.64%",
              "1.65",
              "0%"
            ],
            "text": "Hurls a detonator at enemies, dealing damage equal to 70.64% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "91.83%",
              "1.65",
              "0%"
            ],
            "text": "Hurls a detonator at enemies, dealing damage equal to 91.83% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "135.75%",
              "1.65",
              "0%"
            ],
            "text": "Hurls a detonator at enemies, dealing damage equal to 135.75% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "201.04%",
              "1.65",
              "0%"
            ],
            "text": "Hurls a detonator at enemies, dealing damage equal to 201.04% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "326.13%",
              "1.65",
              "0%"
            ],
            "text": "Hurls a detonator at enemies, dealing damage equal to 326.13% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "508.68%",
              "1.65",
              "0%"
            ],
            "text": "Hurls a detonator at enemies, dealing damage equal to 508.68% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "35"
            ],
            "text": "Bonus damage is increased to 35%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "55"
            ],
            "text": "Bonus damage is increased to 55%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "80"
            ],
            "text": "Bonus damage is increased to 80%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3001120,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Blast Maniac",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 10.2,
        "cooldown_ms": 10000,
        "cooldown": "10.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/30011_2.webp",
        "icon_sprite": "Hero_Jackson_skill_02",
        "gear_upgrades": [],
        "description": "Bombards the front 2 enemies with explosives, dealing damage equal to 374.27% ATK.",
        "description_in_client": true,
        "template": "Bombards the front 2 enemies with explosives, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "76.31%",
              "10.2",
              "0%"
            ],
            "text": "Bombards the front 2 enemies with explosives, dealing damage equal to 76.31% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "99.2%",
              "10.2",
              "0%"
            ],
            "text": "Bombards the front 2 enemies with explosives, dealing damage equal to 99.2% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "116.03%",
              "10.2",
              "0%"
            ],
            "text": "Bombards the front 2 enemies with explosives, dealing damage equal to 116.03% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "179.22%",
              "10.2",
              "0%"
            ],
            "text": "Bombards the front 2 enemies with explosives, dealing damage equal to 179.22% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "234.22%",
              "10.2",
              "0%"
            ],
            "text": "Bombards the front 2 enemies with explosives, dealing damage equal to 234.22% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "374.27%",
              "10.2",
              "0%"
            ],
            "text": "Bombards the front 2 enemies with explosives, dealing damage equal to 374.27% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Attacks {0} more target(s), but reduces damage.",
            "args": [
              "1"
            ],
            "text": "Attacks 1 more target(s), but reduces damage."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "30"
            ],
            "text": "Bonus damage is increased to 30%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "55"
            ],
            "text": "Bonus damage is increased to 55%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "80"
            ],
            "text": "Bonus damage is increased to 80%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 3001140,
        "type": 4,
        "type_name": "Specialty",
        "name": "Survival Expert",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/30011_3.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 5%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "utility",
      "position": "back",
      "tags": [
        "SR"
      ],
      "summary": "SR hero; the claimed gathering bonus is unverified.",
      "tips": [
        "Client data lists a Soldier Load benefit for Jackson, Jamal and Hank, but its live gathering effect is unverified. Do not choose them for gathering on this basis.",
        "Survival Expert unlocks at Hero Lv.31 and 4★, increasing ATK, DEF and HP by 5%."
      ]
    }
  },
  {
    "id": 31001,
    "damage_type": "Physical",
    "name": "Toxina",
    "display_name": "Toxina (UR)",
    "variant_note": "UR Toxina, the Season 2 upgrade of SSR Toxina (#30001), with stronger versions of her skills.",
    "text_source_id": 30001,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 13242,
      "attack": 8240,
      "defense": 10496
    },
    "stat_ranks": {
      "peer_scope": "UR Frontline",
      "peers": {
        "hp": {
          "rank": 4,
          "of": 7
        },
        "attack": {
          "rank": 4,
          "of": 7
        },
        "defense": {
          "rank": 4,
          "of": 7
        }
      },
      "all": {
        "hp": {
          "rank": 4,
          "of": 32
        },
        "attack": {
          "rank": 20,
          "of": 32
        },
        "defense": {
          "rank": 4,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10014,
        "name": "Warrior Hero HP +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/31001.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/31001.webp",
    "head_sprite": "Icon_Hero_BrooksClassics",
    "story": "Don't worry about any enemies slipping through; they are already surrounded by her.",
    "skills": [
      {
        "slot": 1,
        "group_id": 3100110,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Venom Spray",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.7,
        "cooldown_ms": 1600,
        "cooldown": "1.7s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/31001_1.webp",
        "icon_sprite": "Hero_Brooks_skill_01",
        "gear_upgrades": [],
        "description": "Spray corrosive liquid to attack enemies, dealing damage equal to 491.47% ATK",
        "description_in_client": true,
        "template": "Spray corrosive liquid to attack enemies, dealing damage equal to {0} ATK",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "69.15%",
              "1.7",
              "0%"
            ],
            "text": "Spray corrosive liquid to attack enemies, dealing damage equal to 69.15% ATK"
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "89.89%",
              "1.7",
              "0%"
            ],
            "text": "Spray corrosive liquid to attack enemies, dealing damage equal to 89.89% ATK"
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "132.48%",
              "1.7",
              "0%"
            ],
            "text": "Spray corrosive liquid to attack enemies, dealing damage equal to 132.48% ATK"
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "195.6%",
              "1.7",
              "0%"
            ],
            "text": "Spray corrosive liquid to attack enemies, dealing damage equal to 195.6% ATK"
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "315.98%",
              "1.7",
              "0%"
            ],
            "text": "Spray corrosive liquid to attack enemies, dealing damage equal to 315.98% ATK"
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "491.47%",
              "1.7",
              "0%"
            ],
            "text": "Spray corrosive liquid to attack enemies, dealing damage equal to 491.47% ATK"
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "125"
            ],
            "text": "Bonus damage is increased to 125%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "275"
            ],
            "text": "Bonus damage is increased to 275%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3100120,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Corrosive Venom Torrent",
        "name_in_client": true,
        "effect_type": "Debuff",
        "effect_type_source": "Debuff",
        "is_pve_only": false,
        "cooldown_s": 9.8,
        "cooldown_ms": 10000,
        "cooldown": "9.8s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/31001_2.webp",
        "icon_sprite": "Hero_Brooks_skill_02",
        "gear_upgrades": [],
        "description": "Prioritizes the 2 front-row enemies, dealing physical damage equal to 1183.7% ATK and applying 1 stack of [Attack Down] to the targets for 4s",
        "description_in_client": true,
        "template": "Prioritizes the 2 front-row enemies, dealing physical damage equal to {0} ATK and applying 1 stack of [Attack Down] to the targets for 4s",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "114.05%",
              "9.8",
              "0%"
            ],
            "text": "Prioritizes the 2 front-row enemies, dealing physical damage equal to 114.05% ATK and applying 1 stack of [Attack Down] to the targets for 4s"
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "148.26%",
              "9.8",
              "0%"
            ],
            "text": "Prioritizes the 2 front-row enemies, dealing physical damage equal to 148.26% ATK and applying 1 stack of [Attack Down] to the targets for 4s"
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "242.16%",
              "9.8",
              "0%"
            ],
            "text": "Prioritizes the 2 front-row enemies, dealing physical damage equal to 242.16% ATK and applying 1 stack of [Attack Down] to the targets for 4s"
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "391.47%",
              "9.8",
              "0%"
            ],
            "text": "Prioritizes the 2 front-row enemies, dealing physical damage equal to 391.47% ATK and applying 1 stack of [Attack Down] to the targets for 4s"
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "709.45%",
              "9.8",
              "0%"
            ],
            "text": "Prioritizes the 2 front-row enemies, dealing physical damage equal to 709.45% ATK and applying 1 stack of [Attack Down] to the targets for 4s"
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "1183.7%",
              "9.8",
              "0%"
            ],
            "text": "Prioritizes the 2 front-row enemies, dealing physical damage equal to 1183.7% ATK and applying 1 stack of [Attack Down] to the targets for 4s"
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "125"
            ],
            "text": "Bonus damage is increased to 125%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "275"
            ],
            "text": "Bonus damage is increased to 275%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 3100130,
        "type": 3,
        "type_name": "Passive",
        "name": "Agile Evasion",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/31001_3.webp",
        "icon_sprite": "skill_icon_common1",
        "gear_upgrades": [],
        "description": "During battle, reduces damage taken from monsters by 37%, and additionally reduces all damage taken by 20%",
        "description_in_client": true,
        "template": "During battle, reduces damage taken from monsters by {0}, and additionally reduces all damage taken by {1}",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "8.3%",
              "4.2%"
            ],
            "text": "During battle, reduces damage taken from monsters by 8.3%, and additionally reduces all damage taken by 4.2%"
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.3%",
              "6.2%"
            ],
            "text": "During battle, reduces damage taken from monsters by 12.3%, and additionally reduces all damage taken by 6.2%"
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "17.5%",
              "9%"
            ],
            "text": "During battle, reduces damage taken from monsters by 17.5%, and additionally reduces all damage taken by 9%"
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "23%",
              "12%"
            ],
            "text": "During battle, reduces damage taken from monsters by 23%, and additionally reduces all damage taken by 12%"
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "30%",
              "16%"
            ],
            "text": "During battle, reduces damage taken from monsters by 30%, and additionally reduces all damage taken by 16%"
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "37%",
              "20%"
            ],
            "text": "During battle, reduces damage taken from monsters by 37%, and additionally reduces all damage taken by 20%"
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Damage taken from monsters is additionally reduced by {0}%, and own damage taken is additionally reduced by {1}%.",
            "args": [
              "4",
              "2"
            ],
            "text": "Damage taken from monsters is additionally reduced by 4%, and own damage taken is additionally reduced by 2%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8% and 4"
            ],
            "text": "Increases bonus effect to 8% and 4%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12% and 6"
            ],
            "text": "Increases bonus effect to 12% and 6%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "16% and 8"
            ],
            "text": "Increases bonus effect to 16% and 8%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "20% and 10"
            ],
            "text": "Increases bonus effect to 20% and 10%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3100140,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/31001_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "front",
      "tags": [
        "UR upgrade",
        "Weakens enemy ATK",
        "Damage reduction"
      ],
      "summary": "UR Toxina: the Season 2 upgrade of SSR Toxina, raising her venom shot damage and adding 20% all-damage reduction for PvP.",
      "tips": [
        "In Season 2, SSR Toxina (#30001) is upgraded to this UR version and UR Toxina replaces her.",
        "Corrosive Venom Torrent deals 1,183.7% ATK at 5★ Lv. 30 (vs. 609.1% for SSR) and applies Attack Down (-10% ATK for 4s).",
        "Agile Evasion keeps 37% monster damage reduction and adds 20% all-damage reduction against all enemies."
      ]
    }
  },
  {
    "id": 31003,
    "damage_type": "Physical",
    "name": "Aria",
    "display_name": "Aria (UR)",
    "variant_note": "UR Aria, the Season 1 upgrade of SSR Aria (#30003), with stronger versions of her skills.",
    "text_source_id": 30003,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 6207,
      "attack": 14204,
      "defense": 9159
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 3,
          "of": 9
        },
        "attack": {
          "rank": 7,
          "of": 9
        },
        "defense": {
          "rank": 3,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 16,
          "of": 32
        },
        "attack": {
          "rank": 7,
          "of": 32
        },
        "defense": {
          "rank": 11,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10015,
        "name": "Warrior Hero ATK +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/31003.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/31003.webp",
    "head_sprite": "Icon_Hero_AliaClassics",
    "story": "This deep blue mecha excels in ocean combat. Tentacle monsters? Child's play. Like a shark, he'll show enemies who's the predator and who's prey, even though he's allergic to seafood.",
    "skills": [
      {
        "slot": 1,
        "group_id": 3100310,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Enhanced Pulse",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.4,
        "cooldown_ms": 1100,
        "cooldown": "1.4s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/31003_1.webp",
        "icon_sprite": "Hero_Kaleb_skill_01",
        "gear_upgrades": [],
        "description": "Fires pulse bullets at enemies, dealing damage equal to 336.33% ATK.",
        "description_in_client": true,
        "template": "Fires pulse bullets at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "47.4%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 47.4% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "61.62%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 61.62% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "90.78%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 90.78% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "133.98%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 133.98% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "216.31%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 216.31% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "336.33%",
              "1.4",
              "0%"
            ],
            "text": "Fires pulse bullets at enemies, dealing damage equal to 336.33% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "125"
            ],
            "text": "Bonus damage is increased to 125%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "275"
            ],
            "text": "Bonus damage is increased to 275%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 3100320,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Barrage Storm",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 9.1,
        "cooldown_ms": 10000,
        "cooldown": "9.1s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/31003_2.webp",
        "icon_sprite": "Hero_Nora_skill_02",
        "gear_upgrades": [],
        "description": "Unleashes rapid fire at enemies, dealing damage equal to 3032.15% ATK.",
        "description_in_client": true,
        "template": "Unleashes rapid fire at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "430.9%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 430.9% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "560.17%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 560.17% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "823.65%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 823.65% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "1213.3%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 1213.3% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "1953.68%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 1953.68% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "3032.15%",
              "9.1",
              "0%"
            ],
            "text": "Unleashes rapid fire at enemies, dealing damage equal to 3032.15% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "125"
            ],
            "text": "Bonus damage is increased to 125%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "275"
            ],
            "text": "Bonus damage is increased to 275%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 3100330,
        "type": 3,
        "type_name": "Passive",
        "name": "Zombie Terminator",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/31003_3.webp",
        "icon_sprite": "Hero_Liyu_skill_02",
        "gear_upgrades": [],
        "description": "In combat, back-row Warrior allies deal 25.5% more damage to monsters.",
        "description_in_client": true,
        "template": "In combat, back-row Warrior allies deal {0} more damage to monsters.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "6.15%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 6.15% more damage to monsters."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.15%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 9.15% more damage to monsters."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "12.75%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 12.75% more damage to monsters."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "16.5%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 16.5% more damage to monsters."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "21%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 21% more damage to monsters."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "25.5%",
              "0%"
            ],
            "text": "In combat, back-row Warrior allies deal 25.5% more damage to monsters."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage to monsters.",
            "args": [
              "3"
            ],
            "text": "Deals 3% more damage to monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 3100340,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/31003_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "back",
      "tags": [
        "UR upgrade",
        "Buffs Warrior back row"
      ],
      "summary": "UR Aria: the Season 1 upgrade of SSR Aria, with stronger versions of all her skills.",
      "tips": [
        "In Season 1, SSR Aria is upgraded to this UR version and the UR replaces her, so invest knowing she carries over.",
        "Her Barrage Storm is a long channel: about 3,032% ATK in total at 5★ Lv. 30, versus 1,754% for SSR Aria.",
        "Zombie Terminator gives back-row Warriors +25.5% damage to monsters at 5★."
      ]
    }
  },
  {
    "id": 40001,
    "damage_type": "Physical",
    "name": "Jamal",
    "display_name": "Jamal",
    "variant_note": null,
    "text_source_id": 40001,
    "quality": 3,
    "quality_name": "SR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 3362,
      "attack": 7693,
      "defense": 4961
    },
    "stat_ranks": {
      "peer_scope": "SR Frontline",
      "peers": {
        "hp": {
          "rank": 2,
          "of": 2
        },
        "attack": {
          "rank": 1,
          "of": 2
        },
        "defense": {
          "rank": 2,
          "of": 2
        }
      },
      "all": {
        "hp": {
          "rank": 32,
          "of": 32
        },
        "attack": {
          "rank": 26,
          "of": 32
        },
        "defense": {
          "rank": 32,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10106,
        "name": "Soldier Load Increase",
        "value": 0.01
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/40001.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_3.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/40001.webp",
    "head_sprite": "Icon_Hero_Jamal",
    "story": "Adam, the Chief Instructor, is enormous, but not as big as his temper. Every soldier in the human resistance must endure his trials; only those who persevere become qualified warriors. No matter how determined one is to fight, failing Adam's test means remaining a protected one forever. His lack of mercy is his form of mercy.",
    "skills": [
      {
        "slot": 1,
        "group_id": 4000110,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Nail Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.55,
        "cooldown_ms": 1350,
        "cooldown": "1.55s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/40001_1.webp",
        "icon_sprite": "Hero_Jamal_skill_01",
        "gear_upgrades": [],
        "description": "Shoots steel spikes at enemies, dealing damage equal to 292.76% ATK.",
        "description_in_client": true,
        "template": "Shoots steel spikes at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "73.59%",
              "1.55",
              "0%"
            ],
            "text": "Shoots steel spikes at enemies, dealing damage equal to 73.59% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "84.63%",
              "1.55",
              "0%"
            ],
            "text": "Shoots steel spikes at enemies, dealing damage equal to 84.63% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "112.9%",
              "1.55",
              "0%"
            ],
            "text": "Shoots steel spikes at enemies, dealing damage equal to 112.9% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "144.27%",
              "1.55",
              "0%"
            ],
            "text": "Shoots steel spikes at enemies, dealing damage equal to 144.27% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "212.24%",
              "1.55",
              "0%"
            ],
            "text": "Shoots steel spikes at enemies, dealing damage equal to 212.24% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "292.76%",
              "1.55",
              "0%"
            ],
            "text": "Shoots steel spikes at enemies, dealing damage equal to 292.76% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "35"
            ],
            "text": "Bonus damage is increased to 35%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "55"
            ],
            "text": "Bonus damage is increased to 55%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "80"
            ],
            "text": "Bonus damage is increased to 80%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 4000120,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Quick Repair",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 10.3,
        "cooldown_ms": 10000,
        "cooldown": "10.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/40001_2.webp",
        "icon_sprite": "Hero_Jamal_skill_02",
        "gear_upgrades": [],
        "description": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to 653.16% ATK.",
        "description_in_client": true,
        "template": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "190.97%",
              "10.3",
              "0%"
            ],
            "text": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to 190.97% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "219.62%",
              "10.3",
              "0%"
            ],
            "text": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to 219.62% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "248.53%",
              "10.3",
              "0%"
            ],
            "text": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to 248.53% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "334.17%",
              "10.3",
              "0%"
            ],
            "text": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to 334.17% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "465.58%",
              "10.3",
              "0%"
            ],
            "text": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to 465.58% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "653.16%",
              "10.3",
              "0%"
            ],
            "text": "Fires a barrage of spikes at the front 2 enemies with dual pistols, dealing damage equal to 653.16% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Attacks {0} more target(s), but reduces damage.",
            "args": [
              "1"
            ],
            "text": "Attacks 1 more target(s), but reduces damage."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "30"
            ],
            "text": "Bonus damage is increased to 30%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "55"
            ],
            "text": "Bonus damage is increased to 55%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "80"
            ],
            "text": "Bonus damage is increased to 80%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 4000140,
        "type": 4,
        "type_name": "Specialty",
        "name": "Survival Expert",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/40001_3.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 5%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "utility",
      "position": "back",
      "tags": [
        "SR"
      ],
      "summary": "SR hero; the claimed gathering bonus is unverified.",
      "tips": [
        "Client data lists a Soldier Load benefit for Jackson, Jamal and Hank, but its live gathering effect is unverified. Do not choose them for gathering on this basis.",
        "Survival Expert unlocks at Hero Lv.31 and 4★, increasing ATK, DEF and HP by 5%."
      ]
    }
  },
  {
    "id": 40002,
    "damage_type": "Physical",
    "name": "Hank",
    "display_name": "Hank",
    "variant_note": null,
    "text_source_id": 40002,
    "quality": 3,
    "quality_name": "SR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 7174,
      "attack": 4462,
      "defense": 5685
    },
    "stat_ranks": {
      "peer_scope": "SR Frontline",
      "peers": {
        "hp": {
          "rank": 1,
          "of": 2
        },
        "attack": {
          "rank": 2,
          "of": 2
        },
        "defense": {
          "rank": 1,
          "of": 2
        }
      },
      "all": {
        "hp": {
          "rank": 12,
          "of": 32
        },
        "attack": {
          "rank": 32,
          "of": 32
        },
        "defense": {
          "rank": 30,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10106,
        "name": "Soldier Load Increase",
        "value": 0.01
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/40002.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_3.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/40002.webp",
    "head_sprite": "Icon_Hero_Hank",
    "story": "Henrique has mastered 80% of the Abyss Empire's technology. He can identify useful parts from any mechanical wreckage with just a touch. The mechanic claims this… The human-like arms crossed on his chest are merely decorative. His true arms are a pair of massive mechanical ones extending from his back! Henrique then answered the reporter's question, clearing up the long-standing confusion.",
    "skills": [
      {
        "slot": 1,
        "group_id": 4000210,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Custom Spray Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 4.2,
        "cooldown_ms": 4000,
        "cooldown": "4.2s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/40002_1.webp",
        "icon_sprite": "Hero_Hank_skill_01",
        "gear_upgrades": [],
        "description": "Spews fire at enemies, dealing damage equal to 563.65% ATK.",
        "description_in_client": true,
        "template": "Spews fire at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "145.09%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 145.09% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "166.85%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 166.85% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "221.33%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 221.33% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "281.29%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 281.29% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "410.68%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 410.68% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "563.65%",
              "4.2",
              "0%"
            ],
            "text": "Spews fire at enemies, dealing damage equal to 563.65% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "35"
            ],
            "text": "Bonus damage is increased to 35%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "55"
            ],
            "text": "Bonus damage is increased to 55%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "80"
            ],
            "text": "Bonus damage is increased to 80%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 4000220,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "High Pressure Gas Tank",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 10.2,
        "cooldown_ms": 10000,
        "cooldown": "10.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/40002_2.webp",
        "icon_sprite": "Hero_Hank_skill_02",
        "gear_upgrades": [],
        "description": "Spews scorching flames at the front 2 enemies, dealing damage equal to 674.56% ATK.",
        "description_in_client": true,
        "template": "Spews scorching flames at the front 2 enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "190.87%",
              "10.2",
              "0%"
            ],
            "text": "Spews scorching flames at the front 2 enemies, dealing damage equal to 190.87% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "219.5%",
              "10.2",
              "0%"
            ],
            "text": "Spews scorching flames at the front 2 enemies, dealing damage equal to 219.5% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "250.37%",
              "10.2",
              "0%"
            ],
            "text": "Spews scorching flames at the front 2 enemies, dealing damage equal to 250.37% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "339.2%",
              "10.2",
              "0%"
            ],
            "text": "Spews scorching flames at the front 2 enemies, dealing damage equal to 339.2% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "477.54%",
              "10.2",
              "0%"
            ],
            "text": "Spews scorching flames at the front 2 enemies, dealing damage equal to 477.54% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "674.56%",
              "10.2",
              "0%"
            ],
            "text": "Spews scorching flames at the front 2 enemies, dealing damage equal to 674.56% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Attacks {0} more target(s), but reduces damage.",
            "args": [
              "1"
            ],
            "text": "Attacks 1 more target(s), but reduces damage."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "30"
            ],
            "text": "Bonus damage is increased to 30%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "55"
            ],
            "text": "Bonus damage is increased to 55%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "80"
            ],
            "text": "Bonus damage is increased to 80%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 4000240,
        "type": 4,
        "type_name": "Specialty",
        "name": "Survival Expert",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/40002_3.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 5%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "utility",
      "position": "front",
      "tags": [
        "SR"
      ],
      "summary": "SR hero; the claimed gathering bonus is unverified.",
      "tips": [
        "Client data lists a Soldier Load benefit for Jackson, Jamal and Hank, but its live gathering effect is unverified. Do not choose them for gathering on this basis.",
        "Survival Expert unlocks at Hero Lv.31 and 4★, increasing ATK, DEF and HP by 5%."
      ]
    }
  },
  {
    "id": 40010,
    "damage_type": "Physical",
    "name": "Taylor",
    "display_name": "Taylor",
    "variant_note": null,
    "text_source_id": 40010,
    "quality": 4,
    "quality_name": "SSR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 4277,
      "attack": 9232,
      "defense": 6145
    },
    "stat_ranks": {
      "peer_scope": "SSR Backline",
      "peers": {
        "hp": {
          "rank": 3,
          "of": 8
        },
        "attack": {
          "rank": 6,
          "of": 8
        },
        "defense": {
          "rank": 3,
          "of": 8
        }
      },
      "all": {
        "hp": {
          "rank": 25,
          "of": 32
        },
        "attack": {
          "rank": 17,
          "of": 32
        },
        "defense": {
          "rank": 24,
          "of": 32
        }
      }
    },
    "level_curve_id": 1,
    "level_benefits": [
      {
        "source": 705,
        "type": 10009,
        "name": "Tactical Hero ATK +",
        "value": 0.0025
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/40010.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_4.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/40010.webp",
    "head_sprite": "Icon_Hero_Taylor",
    "story": "I vow my initial wish: to be born for salvation, may I descend. I vow my temporary wish: to end war with killing, to protect life with my body. I vow my lifelong wish: even if my body perishes, the wish to save the world shall endure.",
    "skills": [
      {
        "slot": 1,
        "group_id": 4001010,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Composite Bow",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.65,
        "cooldown_ms": 1550,
        "cooldown": "1.65s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/40010_1.webp",
        "icon_sprite": "skill_icon_common13",
        "gear_upgrades": [],
        "description": "Shoots arrows at enemies, dealing damage equal to 333.4% ATK.",
        "description_in_client": true,
        "template": "Shoots arrows at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "63.91%",
              "1.65",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 63.91% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "76.69%",
              "1.65",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 76.69% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "106.55%",
              "1.65",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 106.55% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "149.56%",
              "1.65",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 149.56% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "218.82%",
              "1.65",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 218.82% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "333.4%",
              "1.65",
              "0%"
            ],
            "text": "Shoots arrows at enemies, dealing damage equal to 333.4% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "25"
            ],
            "text": "Deals 25% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "40"
            ],
            "text": "Bonus damage is increased to 40%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "105"
            ],
            "text": "Bonus damage is increased to 105%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "155"
            ],
            "text": "Bonus damage is increased to 155%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 4001020,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Heavy Arrow",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 9.3,
        "cooldown_ms": 9000,
        "cooldown": "9.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/40010_2.webp",
        "icon_sprite": "Hero_Taylor_skill_02",
        "gear_upgrades": [],
        "description": "Shoots a heavy arrow at the front enemies, dealing damage equal to 912.42% ATK.",
        "description_in_client": true,
        "template": "Shoots a heavy arrow at the front enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "183.83%",
              "9.3",
              "0%"
            ],
            "text": "Shoots a heavy arrow at the front enemies, dealing damage equal to 183.83% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "220.59%",
              "9.3",
              "0%"
            ],
            "text": "Shoots a heavy arrow at the front enemies, dealing damage equal to 220.59% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "276.46%",
              "9.3",
              "0%"
            ],
            "text": "Shoots a heavy arrow at the front enemies, dealing damage equal to 276.46% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "418.45%",
              "9.3",
              "0%"
            ],
            "text": "Shoots a heavy arrow at the front enemies, dealing damage equal to 418.45% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "587.23%",
              "9.3",
              "0%"
            ],
            "text": "Shoots a heavy arrow at the front enemies, dealing damage equal to 587.23% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "912.42%",
              "9.3",
              "0%"
            ],
            "text": "Shoots a heavy arrow at the front enemies, dealing damage equal to 912.42% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "20"
            ],
            "text": "Deals 20% more damage."
          },
          {
            "star": 2,
            "template": "Has a {0}% chance to stun the target for {1}s.",
            "args": [
              "50",
              "1"
            ],
            "text": "Has a 50% chance to stun the target for 1s."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "45"
            ],
            "text": "Bonus damage is increased to 45%."
          },
          {
            "star": 4,
            "template": "Increases Stun Chance to {0}%.",
            "args": [
              "100"
            ],
            "text": "Increases Stun Chance to 100%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 4001030,
        "type": 3,
        "type_name": "Passive",
        "name": "Professional Hunter",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": true,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/40010_3.webp",
        "icon_sprite": "skill_icon_common3",
        "gear_upgrades": [],
        "description": "In combat, deal 21.25% more damage to monsters.",
        "description_in_client": true,
        "template": "In combat, deal {0} more damage to monsters.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.21%",
              "0%"
            ],
            "text": "In combat, deal 9.21% more damage to monsters."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.21%",
              "0%"
            ],
            "text": "In combat, deal 9.21% more damage to monsters."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "10.88%",
              "0%"
            ],
            "text": "In combat, deal 10.88% more damage to monsters."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "12.95%",
              "0%"
            ],
            "text": "In combat, deal 12.95% more damage to monsters."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "17.1%",
              "0%"
            ],
            "text": "In combat, deal 17.1% more damage to monsters."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "21.25%",
              "0%"
            ],
            "text": "In combat, deal 21.25% more damage to monsters."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage to monsters.",
            "args": [
              "3"
            ],
            "text": "Deals 3% more damage to monsters."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 4001040,
        "type": 4,
        "type_name": "Specialty",
        "name": "Wasteland Wanderer",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/40010_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pve",
      "position": "back",
      "tags": [
        "Hits front row",
        "Zombie damage"
      ],
      "summary": "Tactical archer whose heavy arrow hits the front enemies and whose passive adds monster damage.",
      "tips": [
        "A budget back-row filler for Tactical zombie squads until your UR Tactical heroes are starred.",
        "Her passive only works against monsters."
      ]
    }
  },
  {
    "id": 50001,
    "damage_type": "Physical",
    "name": "Dirk",
    "display_name": "Dirk",
    "variant_note": null,
    "text_source_id": 50001,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 13648,
      "attack": 8075,
      "defense": 10549
    },
    "stat_ranks": {
      "peer_scope": "UR Frontline",
      "peers": {
        "hp": {
          "rank": 2,
          "of": 7
        },
        "attack": {
          "rank": 6,
          "of": 7
        },
        "defense": {
          "rank": 2,
          "of": 7
        }
      },
      "all": {
        "hp": {
          "rank": 2,
          "of": 32
        },
        "attack": {
          "rank": 23,
          "of": 32
        },
        "defense": {
          "rank": 2,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10014,
        "name": "Warrior Hero HP +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50001.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/50001.webp",
    "head_sprite": "Icon_Hero_Deke",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000110,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Modified Grenade",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.45,
        "cooldown_ms": 1350,
        "cooldown": "1.45s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50001_1.webp",
        "icon_sprite": "skill_icon_common5",
        "gear_upgrades": [],
        "description": "Fires a shock grenade at enemies, dealing damage equal to 421.8% ATK.",
        "description_in_client": true,
        "template": "Fires a shock grenade at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "61.8%",
              "1.45",
              "0%"
            ],
            "text": "Fires a shock grenade at enemies, dealing damage equal to 61.8% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "80.34%",
              "1.45",
              "0%"
            ],
            "text": "Fires a shock grenade at enemies, dealing damage equal to 80.34% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "117.3%",
              "1.45",
              "0%"
            ],
            "text": "Fires a shock grenade at enemies, dealing damage equal to 117.3% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "171.6%",
              "1.45",
              "0%"
            ],
            "text": "Fires a shock grenade at enemies, dealing damage equal to 171.6% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "273.6%",
              "1.45",
              "0%"
            ],
            "text": "Fires a shock grenade at enemies, dealing damage equal to 273.6% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "421.8%",
              "1.45",
              "0%"
            ],
            "text": "Fires a shock grenade at enemies, dealing damage equal to 421.8% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000120,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Iron Will",
        "name_in_client": true,
        "effect_type": "Buff",
        "effect_type_source": "Buff",
        "is_pve_only": false,
        "cooldown_s": 10.3,
        "cooldown_ms": 10000,
        "cooldown": "10.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50001_2.webp",
        "icon_sprite": "skill_icon_common9",
        "gear_upgrades": [],
        "description": "Lets out a motivating shout, increasing front-row allies' DEF by 50.5% for 10s.",
        "description_in_client": true,
        "template": "Lets out a motivating shout, increasing front-row allies' DEF by {0} for {2}s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "16%",
              "10.3",
              "6"
            ],
            "text": "Lets out a motivating shout, increasing front-row allies' DEF by 16% for 6s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "26%",
              "10.3",
              "6"
            ],
            "text": "Lets out a motivating shout, increasing front-row allies' DEF by 26% for 6s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "28%",
              "10.3",
              "8"
            ],
            "text": "Lets out a motivating shout, increasing front-row allies' DEF by 28% for 8s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "30.5%",
              "10.3",
              "8"
            ],
            "text": "Lets out a motivating shout, increasing front-row allies' DEF by 30.5% for 8s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "45.5%",
              "10.3",
              "8"
            ],
            "text": "Lets out a motivating shout, increasing front-row allies' DEF by 45.5% for 8s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "50.5%",
              "10.3",
              "10"
            ],
            "text": "Lets out a motivating shout, increasing front-row allies' DEF by 50.5% for 10s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases DEF by {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases DEF by 10%."
          },
          {
            "star": 2,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          },
          {
            "star": 3,
            "template": "Affects all allies.",
            "args": [],
            "text": "Affects all allies."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "20"
            ],
            "text": "Increases bonus effect to 20%."
          },
          {
            "star": 5,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "10"
            ],
            "text": "Increases duration to 10 second(s)."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5000130,
        "type": 3,
        "type_name": "Passive",
        "name": "Heavy Armor",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50001_3.webp",
        "icon_sprite": "skill_icon_common11",
        "gear_upgrades": [],
        "description": "In combat, reduces incoming damage by 30.3%.",
        "description_in_client": true,
        "template": "In combat, reduces incoming damage by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "6.6%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 6.6%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.6%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 9.6%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "13.8%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 13.8%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "18.3%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 18.3%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "24.3%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 24.3%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 30.3%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Reduces damage taken by {0}%.",
            "args": [
              "3"
            ],
            "text": "Reduces damage taken by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000140,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50001_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "front",
      "tags": [
        "Shields front row",
        "Damage reduction"
      ],
      "summary": "Warrior UR tank: his shout adds DEF (shield) to the front row and his armor cuts all damage he takes.",
      "tips": [
        "Heavy Armor reduces ALL damage he takes by up to 30.3%, so he holds up in PvP.",
        "Iron Will gives the front row up to +50.5% DEF (shield) for 10 seconds. Pair him with Arnold: Dirk adds shield while Arnold reduces damage."
      ]
    }
  },
  {
    "id": 50002,
    "damage_type": "Radiation",
    "name": "Carter",
    "display_name": "Carter",
    "variant_note": null,
    "text_source_id": 50002,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 2,
    "army_name": "Support Hero",
    "role_short": "Support",
    "role_description": "A well-rounded hero that excels at elevating team performance.",
    "role_icon": "../assets/heroes/ui/role_2.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 7004,
      "attack": 12958,
      "defense": 9372
    },
    "stat_ranks": {
      "peer_scope": "UR Support",
      "peers": {
        "hp": {
          "rank": 1,
          "of": 1
        },
        "attack": {
          "rank": 1,
          "of": 1
        },
        "defense": {
          "rank": 1,
          "of": 1
        }
      },
      "all": {
        "hp": {
          "rank": 13,
          "of": 32
        },
        "attack": {
          "rank": 10,
          "of": 32
        },
        "defense": {
          "rank": 8,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10016,
        "name": "Warrior Hero DEF +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50002.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_2.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/50002.webp",
    "head_sprite": "Icon_Hero_Carter",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000210,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Heavy Revolver",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.35,
        "cooldown_ms": 1250,
        "cooldown": "1.35s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50002_1.webp",
        "icon_sprite": "Hero_Carter_skill_01",
        "gear_upgrades": [],
        "description": "Attacks enemies with a revolver, dealing damage equal to 392.2% ATK.",
        "description_in_client": true,
        "template": "Attacks enemies with a revolver, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "56.7%",
              "1.35",
              "0%"
            ],
            "text": "Attacks enemies with a revolver, dealing damage equal to 56.7% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "73.71%",
              "1.35",
              "0%"
            ],
            "text": "Attacks enemies with a revolver, dealing damage equal to 73.71% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "107.95%",
              "1.35",
              "0%"
            ],
            "text": "Attacks enemies with a revolver, dealing damage equal to 107.95% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "158.4%",
              "1.35",
              "0%"
            ],
            "text": "Attacks enemies with a revolver, dealing damage equal to 158.4% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "253.65%",
              "1.35",
              "0%"
            ],
            "text": "Attacks enemies with a revolver, dealing damage equal to 253.65% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "392.2%",
              "1.35",
              "0%"
            ],
            "text": "Attacks enemies with a revolver, dealing damage equal to 392.2% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000220,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Hawkeye",
        "name_in_client": true,
        "effect_type": "Buff",
        "effect_type_source": "Buff",
        "is_pve_only": false,
        "cooldown_s": 12.3,
        "cooldown_ms": 12000,
        "cooldown": "12.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50002_2.webp",
        "icon_sprite": "Hero_Chenyiwen_skill_03",
        "gear_upgrades": [],
        "description": "Sends a falcon to scout the battlefield, increasing all allies' ATK by 16.8% for 8s.",
        "description_in_client": true,
        "template": "Sends a falcon to scout the battlefield, increasing all allies' ATK by {0} for {2}s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "6.45%",
              "12.3",
              "6"
            ],
            "text": "Sends a falcon to scout the battlefield, increasing all allies' ATK by 6.45% for 6s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "6.45%",
              "12.3",
              "7"
            ],
            "text": "Sends a falcon to scout the battlefield, increasing all allies' ATK by 6.45% for 7s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "7.05%",
              "12.3",
              "7"
            ],
            "text": "Sends a falcon to scout the battlefield, increasing all allies' ATK by 7.05% for 7s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "10.8%",
              "12.3",
              "7"
            ],
            "text": "Sends a falcon to scout the battlefield, increasing all allies' ATK by 10.8% for 7s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "12.3%",
              "12.3",
              "8"
            ],
            "text": "Sends a falcon to scout the battlefield, increasing all allies' ATK by 12.3% for 8s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "16.8%",
              "12.3",
              "8"
            ],
            "text": "Sends a falcon to scout the battlefield, increasing all allies' ATK by 16.8% for 8s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "7"
            ],
            "text": "Increases duration to 7 second(s)."
          },
          {
            "star": 2,
            "template": "Increases Crit Rate by {0}%.",
            "args": [
              "10"
            ],
            "text": "Increases Crit Rate by 10%."
          },
          {
            "star": 3,
            "template": "Increases ATK by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases ATK by 3%."
          },
          {
            "star": 4,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          },
          {
            "star": 5,
            "template": "Increases ATK Boost to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases ATK Boost to 6%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5000230,
        "type": 3,
        "type_name": "Passive",
        "name": "Sheriff",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50002_3.webp",
        "icon_sprite": "Hero_Carter_skill_03",
        "gear_upgrades": [],
        "description": "In combat: Skill Cooldown Speed +30.3%, and Damage Taken by your highest-ATK ally -12.2%",
        "description_in_client": true,
        "template": "In combat: Skill Cooldown Speed +{0}, and Damage Taken by your highest-ATK ally -{1}",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.5%",
              "4.3%"
            ],
            "text": "In combat: Skill Cooldown Speed +9.5%, and Damage Taken by your highest-ATK ally -4.3%"
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.5%",
              "5.3%"
            ],
            "text": "In combat: Skill Cooldown Speed +12.5%, and Damage Taken by your highest-ATK ally -5.3%"
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "16.3%",
              "6.7%"
            ],
            "text": "In combat: Skill Cooldown Speed +16.3%, and Damage Taken by your highest-ATK ally -6.7%"
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "20.3%",
              "8.2%"
            ],
            "text": "In combat: Skill Cooldown Speed +20.3%, and Damage Taken by your highest-ATK ally -8.2%"
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.3%",
              "10.2%"
            ],
            "text": "In combat: Skill Cooldown Speed +25.3%, and Damage Taken by your highest-ATK ally -10.2%"
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "12.2%"
            ],
            "text": "In combat: Skill Cooldown Speed +30.3%, and Damage Taken by your highest-ATK ally -12.2%"
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases Skill Cooldown by {0}% and reduces incoming damage by {1}%.",
            "args": [
              "3",
              "1"
            ],
            "text": "Increases Skill Cooldown by 3% and reduces incoming damage by 1%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6% and 2"
            ],
            "text": "Increases bonus effect to 6% and 2%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9% and 3"
            ],
            "text": "Increases bonus effect to 9% and 3%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12% and 4"
            ],
            "text": "Increases bonus effect to 12% and 4%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15% and 5"
            ],
            "text": "Increases bonus effect to 15% and 5%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000240,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50002_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Buffs whole squad",
        "Faster skills",
        "Only Support"
      ],
      "summary": "The only Support hero: he raises the whole squad's attack and makes everyone's skills recharge faster.",
      "tips": [
        "Hawkeye raises ALL allies' ATK by up to 16.8% for 8 seconds, and Sheriff speeds up skill cooldowns by up to 30.3%. None of it depends on faction or enemy type.",
        "Sheriff also cuts the damage your highest-attack ally takes by up to 12.2%, so build your main damage dealer first.",
        "His own battle skill recharges slowly (12.3 seconds), which his cooldown-speed passive offsets."
      ]
    }
  },
  {
    "id": 50003,
    "damage_type": "Radiation",
    "name": "Lucian",
    "display_name": "Lucian",
    "variant_note": null,
    "text_source_id": 50003,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 3,
    "camp_name": "Warrior",
    "faction_icon": "../assets/heroes/ui/faction_3.webp",
    "training_center": {
      "building_id": 5044,
      "building_name": "Warrior Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 5451,
      "attack": 15706,
      "defense": 8932
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 9,
          "of": 9
        },
        "attack": {
          "rank": 1,
          "of": 9
        },
        "defense": {
          "rank": 9,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 22,
          "of": 32
        },
        "attack": {
          "rank": 1,
          "of": 32
        },
        "defense": {
          "rank": 17,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10016,
        "name": "Warrior Hero DEF +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50003.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_3.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_3.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Assault",
    "countered_by": "Tactical",
    "head": "../assets/heroes/heads/50003.webp",
    "head_sprite": "Icon_Hero_Lucien",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000310,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Stun Gun",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.55,
        "cooldown_ms": 1450,
        "cooldown": "1.55s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50003_1.webp",
        "icon_sprite": "Hero_Lucien_skill_01",
        "gear_upgrades": [],
        "description": "Unleashes high-voltage arcs at enemies, dealing damage equal to 448.44% ATK.",
        "description_in_client": true,
        "template": "Unleashes high-voltage arcs at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "63.2%",
              "1.55",
              "0%"
            ],
            "text": "Unleashes high-voltage arcs at enemies, dealing damage equal to 63.2% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "82.16%",
              "1.55",
              "0%"
            ],
            "text": "Unleashes high-voltage arcs at enemies, dealing damage equal to 82.16% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "121.04%",
              "1.55",
              "0%"
            ],
            "text": "Unleashes high-voltage arcs at enemies, dealing damage equal to 121.04% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "178.64%",
              "1.55",
              "0%"
            ],
            "text": "Unleashes high-voltage arcs at enemies, dealing damage equal to 178.64% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "288.42%",
              "1.55",
              "0%"
            ],
            "text": "Unleashes high-voltage arcs at enemies, dealing damage equal to 288.42% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "448.44%",
              "1.55",
              "0%"
            ],
            "text": "Unleashes high-voltage arcs at enemies, dealing damage equal to 448.44% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000320,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Tesla Coil",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 10.1,
        "cooldown_ms": 10000,
        "cooldown": "10.1s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50003_2.webp",
        "icon_sprite": "Hero_Lucien_skill_02",
        "gear_upgrades": [],
        "description": "Unleashes high-voltage arcs at random enemies 5 times, dealing damage equal to 709.5% ATK.",
        "description_in_client": true,
        "template": "Unleashes high-voltage arcs at random enemies {2} times, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "167.5%",
              "10.1",
              "3"
            ],
            "text": "Unleashes high-voltage arcs at random enemies 3 times, dealing damage equal to 167.5% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "217.75%",
              "10.1",
              "3"
            ],
            "text": "Unleashes high-voltage arcs at random enemies 3 times, dealing damage equal to 217.75% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "249.08%",
              "10.1",
              "4"
            ],
            "text": "Unleashes high-voltage arcs at random enemies 4 times, dealing damage equal to 249.08% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "368.22%",
              "10.1",
              "4"
            ],
            "text": "Unleashes high-voltage arcs at random enemies 4 times, dealing damage equal to 368.22% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "463.25%",
              "10.1",
              "5"
            ],
            "text": "Unleashes high-voltage arcs at random enemies 5 times, dealing damage equal to 463.25% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "709.5%",
              "10.1",
              "5"
            ],
            "text": "Unleashes high-voltage arcs at random enemies 5 times, dealing damage equal to 709.5% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "4"
            ],
            "text": "Increases the number of attacks to 4."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          },
          {
            "star": 4,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "5"
            ],
            "text": "Increases the number of attacks to 5."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "120"
            ],
            "text": "Bonus damage is increased to 120%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5000330,
        "type": 3,
        "type_name": "Passive",
        "name": "Frankenstein",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50003_3.webp",
        "icon_sprite": "skill_icon_common18",
        "gear_upgrades": [],
        "description": "In combat, increases Crit Rate by 30.3%.",
        "description_in_client": true,
        "template": "In combat, increases Crit Rate by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "6.6%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 6.6%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.6%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 9.6%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "13.8%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 13.8%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "18.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 18.3%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "24.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 24.3%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 30.3%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases Crit Rate by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases Crit Rate by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000340,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50003_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Highest attack",
        "Crit"
      ],
      "summary": "The highest attack in the game and the lowest HP of any UR: an all-in Warrior damage dealer.",
      "tips": [
        "Tesla Coil arcs between 5 random enemies, and Frankenstein adds up to 30.3% Crit Rate.",
        "He has the lowest HP of any UR, so keep Arnold or Dirk in front of him."
      ]
    }
  },
  {
    "id": 50004,
    "damage_type": "Physical",
    "name": "Bekka",
    "display_name": "Bekka",
    "variant_note": null,
    "text_source_id": 50004,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 14281,
      "attack": 7834,
      "defense": 10629
    },
    "stat_ranks": {
      "peer_scope": "UR Frontline",
      "peers": {
        "hp": {
          "rank": 1,
          "of": 7
        },
        "attack": {
          "rank": 7,
          "of": 7
        },
        "defense": {
          "rank": 1,
          "of": 7
        }
      },
      "all": {
        "hp": {
          "rank": 1,
          "of": 32
        },
        "attack": {
          "rank": 25,
          "of": 32
        },
        "defense": {
          "rank": 1,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10008,
        "name": "Tactical Hero HP +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50004.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/50004.webp",
    "head_sprite": "Icon_Hero_Bekka",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000410,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Tactical Submachine Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.08,
        "cooldown_ms": 1000,
        "cooldown": "1.08s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50004_1.webp",
        "icon_sprite": "skill_icon_common15",
        "gear_upgrades": [
          {
            "weapon_level": 1
          }
        ],
        "description": "Attacks enemies with a submachine gun, dealing damage equal to 317.76% ATK.",
        "description_in_client": true,
        "template": "Attacks enemies with a submachine gun, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "45.28%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 45.28% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "58.86%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 58.86% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "86.5%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 86.5% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "127.34%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 127.34% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "204.86%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 204.86% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "317.76%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 317.76% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000420,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Sonic Boom",
        "name_in_client": true,
        "effect_type": "Debuff",
        "effect_type_source": "Debuff",
        "is_pve_only": false,
        "cooldown_s": 10.3,
        "cooldown_ms": 10000,
        "cooldown": "10.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50004_2.webp",
        "icon_sprite": "skill_icon_common16",
        "gear_upgrades": [
          {
            "weapon_level": 10
          }
        ],
        "description": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to 188.1% ATK and reducing their Radiation DMG by 15.3% for 5s.",
        "description_in_client": true,
        "template": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to {0} ATK and reducing their Radiation DMG by {2} for 5s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "53.6%",
              "10.3",
              "4.95%"
            ],
            "text": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to 53.6% ATK and reducing their Radiation DMG by 4.95% for 5s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "69.68%",
              "10.3",
              "4.95%"
            ],
            "text": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to 69.68% ATK and reducing their Radiation DMG by 4.95% for 5s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "75.4%",
              "10.3",
              "8.55%"
            ],
            "text": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to 75.4% ATK and reducing their Radiation DMG by 8.55% for 5s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "107.95%",
              "10.3",
              "9.3%"
            ],
            "text": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to 107.95% ATK and reducing their Radiation DMG by 9.3% for 5s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "126.65%",
              "10.3",
              "13.8%"
            ],
            "text": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to 126.65% ATK and reducing their Radiation DMG by 13.8% for 5s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "188.1%",
              "10.3",
              "15.3%"
            ],
            "text": "Throws sonic grenades at all enemies, dealingPhysical DMGequal to 188.1% ATK and reducing their Radiation DMG by 15.3% for 5s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Reduces Radiation DMG by {0}%",
            "args": [
              "3"
            ],
            "text": "Reduces Radiation DMG by 3%"
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "120"
            ],
            "text": "Bonus damage is increased to 120%."
          }
        ],
        "keywords": [],
        "value_note": "The client's own table gives a reduction above 100% here, which looks like a game data error. Shown as the game displays it."
      },
      {
        "slot": 3,
        "group_id": 5000430,
        "type": 3,
        "type_name": "Passive",
        "name": "Ion Shield",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50004_3.webp",
        "icon_sprite": "skill_icon_common17",
        "gear_upgrades": [],
        "description": "In combat, reduces Radiation DMG taken by 40.6%.",
        "description_in_client": true,
        "template": "In combat, reduces Radiation DMG taken by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9%",
              "0%"
            ],
            "text": "In combat, reduces Radiation DMG taken by 9%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "13%",
              "0%"
            ],
            "text": "In combat, reduces Radiation DMG taken by 13%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "18.6%",
              "0%"
            ],
            "text": "In combat, reduces Radiation DMG taken by 18.6%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "24.6%",
              "0%"
            ],
            "text": "In combat, reduces Radiation DMG taken by 24.6%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "32.6%",
              "0%"
            ],
            "text": "In combat, reduces Radiation DMG taken by 32.6%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "40.6%",
              "0%"
            ],
            "text": "In combat, reduces Radiation DMG taken by 40.6%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Reduces incoming Radiation DMG by {0}%",
            "args": [
              "4"
            ],
            "text": "Reduces incoming Radiation DMG by 4%"
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8"
            ],
            "text": "Increases bonus effect to 8%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "16"
            ],
            "text": "Increases bonus effect to 16%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "20"
            ],
            "text": "Increases bonus effect to 20%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000440,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50004_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": {
      "gear_id": 50004,
      "weapon_icon": "../assets/heroes/ui/weapon_50004.webp",
      "hero_art": "../assets/heroes/super_50004.webp",
      "season_day": 17,
      "level_cap": 30,
      "shards_per_level_curve": 2830,
      "strengthen_levels": 300,
      "strengthen_shards": 13500,
      "max_level_bonus": {
        "Hero HP": 702792.09,
        "Hero ATK": 8365.5,
        "Hero DEF": 4182.75,
        "DMG Resistance": 0.05
      },
      "skill_caps_at_max": [
        40,
        40,
        40,
        1
      ],
      "max_strengthen_personal": {
        "Hero HP": 252000,
        "Hero ATK": 10500,
        "Hero DEF": 900
      },
      "max_strengthen_all_heroes": {
        "Hero HP": 90000,
        "Hero ATK": 1800,
        "Hero DEF": 450
      },
      "keywords": [],
      "skills": [
        {
          "name": "Tactical Submachine Gun II",
          "description": "While Becca is alive on the battlefield, additionally reduces all enemies' auto attack damage by 12%.",
          "icon": "../assets/heroes/skills/50004_gear_5.webp"
        },
        {
          "name": "Sonic Boom II",
          "description": "When Becca casts her battle skill, she additionally attacks 1 back-row enemy, dealing Physical DMG equal to 360% ATK and reducing that target's ATK by 15% for 5s.",
          "icon": "../assets/heroes/skills/50004_gear_6.webp"
        },
        {
          "name": "[Faction Boost] Tactical Mastery",
          "description": "In battle, increases Life, Attack, and Defense of all allied Tactical Heroes by 7.5%",
          "icon": "../assets/heroes/skills/50004_gear_7.webp"
        },
        {
          "name": "Noise Wave Robot",
          "description": "On Bekka's 2nd battle skill or defeat, releases a Noise Wave Robot (max 1), reducing all enemies' auto attack damage by 8% for the battle. It dives at the enemy with the highest current ATK, self-destructs, deals 360% ATK Physical DMG, and reduces their ATK by 15% for 5s.",
          "icon": "../assets/heroes/skills/50004_gear_8.webp"
        }
      ],
      "upgraded_skills": [
        {
          "slot": 1,
          "name": "Tactical Submachine Gun II",
          "at_max": "Attacks enemies with a submachine gun, dealing damage equal to 317.76% ATK. While Becca is alive on the battlefield, additionally reduces all enemies' auto attack damage by 12%.",
          "icon": "../assets/heroes/skills/50004_gear_1.webp"
        },
        {
          "slot": 2,
          "name": "Sonic Boom II",
          "at_max": "Throws sonic grenades at all enemies, dealing Physical DMG equal to 188.1% ATK and reducing their Radiation DMG by 15.3% for 5s. When Becca casts her battle skill, she additionally attacks 1 back-row enemy, dealing Physical DMG equal to 360% ATK and reducing that target's ATK by 15% for 5s.",
          "icon": "../assets/heroes/skills/50004_gear_2.webp"
        }
      ]
    },
    "insight": {
      "focus": "pvp",
      "position": "front",
      "tags": [
        "Hits all enemies",
        "Stops Radiation",
        "Highest HP"
      ],
      "summary": "The tankiest hero in the game. Her sonic grenade hits all enemies and weakens their Radiation attacks.",
      "tips": [
        "Ion Shield cuts the Radiation damage she takes by up to 40.6%, and Sonic Boom lowers ALL enemies' Radiation damage by 15.3% for 5 seconds.",
        "She is the hard counter to Radiation damage dealers (Monroe, Yana, Leah, Lucian, Silas). With Virgilio she makes a near Radiation-proof front line."
      ]
    }
  },
  {
    "id": 50005,
    "damage_type": "Physical",
    "name": "Virgilio",
    "display_name": "Virgilio",
    "variant_note": null,
    "text_source_id": 50005,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 13104,
      "attack": 8298,
      "defense": 10477
    },
    "stat_ranks": {
      "peer_scope": "UR Frontline",
      "peers": {
        "hp": {
          "rank": 5,
          "of": 7
        },
        "attack": {
          "rank": 3,
          "of": 7
        },
        "defense": {
          "rank": 5,
          "of": 7
        }
      },
      "all": {
        "hp": {
          "rank": 5,
          "of": 32
        },
        "attack": {
          "rank": 19,
          "of": 32
        },
        "defense": {
          "rank": 5,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10010,
        "name": "Tactical Hero DEF +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50005.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/50005.webp",
    "head_sprite": "Icon_Hero_Vigilo",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000510,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Light Submachine Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.08,
        "cooldown_ms": 1000,
        "cooldown": "1.08s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50005_1.webp",
        "icon_sprite": "skill_icon_common15",
        "gear_upgrades": [],
        "description": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to 312.65% ATK.",
        "description_in_client": true,
        "template": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "43.9%",
              "1.08",
              "0%"
            ],
            "text": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to 43.9% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "57.07%",
              "1.08",
              "0%"
            ],
            "text": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to 57.07% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "84.15%",
              "1.08",
              "0%"
            ],
            "text": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to 84.15% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "124.3%",
              "1.08",
              "0%"
            ],
            "text": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to 124.3% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "200.93%",
              "1.08",
              "0%"
            ],
            "text": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to 200.93% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "312.65%",
              "1.08",
              "0%"
            ],
            "text": "ttacks 1 random front enemy with a submachine gun, dealing damage equal to 312.65% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000520,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Magnetic Coil",
        "name_in_client": true,
        "effect_type": "Energy DEF",
        "effect_type_source": "Energy DEF",
        "is_pve_only": false,
        "cooldown_s": 10.1,
        "cooldown_ms": 10000,
        "cooldown": "10.1s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50005_2.webp",
        "icon_sprite": "skill_icon_common17",
        "gear_upgrades": [],
        "description": "Releases an EM pulse, reducing Radiation DMG taken by all allies by 20.4% for 8s.",
        "description_in_client": true,
        "template": "Releases an EM pulse, reducing Radiation DMG taken by all allies by {0} for {2}s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "10.83%",
              "10.1",
              "5"
            ],
            "text": "Releases an EM pulse, reducing Radiation DMG taken by all allies by 10.83% for 5s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "10.83%",
              "10.1",
              "6"
            ],
            "text": "Releases an EM pulse, reducing Radiation DMG taken by all allies by 10.83% for 6s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "12.15%",
              "10.1",
              "6"
            ],
            "text": "Releases an EM pulse, reducing Radiation DMG taken by all allies by 12.15% for 6s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "13.8%",
              "10.1",
              "7"
            ],
            "text": "Releases an EM pulse, reducing Radiation DMG taken by all allies by 13.8% for 7s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "17.1%",
              "10.1",
              "7"
            ],
            "text": "Releases an EM pulse, reducing Radiation DMG taken by all allies by 17.1% for 7s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "20.4%",
              "10.1",
              "8"
            ],
            "text": "Releases an EM pulse, reducing Radiation DMG taken by all allies by 20.4% for 8s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "6"
            ],
            "text": "Increases duration to 6 second(s)."
          },
          {
            "star": 2,
            "template": "Reduces Radiation DMG taken by {0}% for tactical allies",
            "args": [
              "7"
            ],
            "text": "Reduces Radiation DMG taken by 7% for tactical allies"
          },
          {
            "star": 3,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "7"
            ],
            "text": "Increases duration to 7 second(s)."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          },
          {
            "star": 5,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "8"
            ],
            "text": "Increases duration to 8 second(s)."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5000530,
        "type": 3,
        "type_name": "Passive",
        "name": "Magnetic Armor",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50005_3.webp",
        "icon_sprite": "Hero_Williamsskill_03",
        "gear_upgrades": [],
        "description": "In combat, front-row allies take 13.5% less damage and 13.5% less Radiation DMG.",
        "description_in_client": true,
        "template": "In combat, front-row allies take {0} less damage and {1} less Radiation DMG.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "2.7%",
              "2.7%"
            ],
            "text": "In combat, front-row allies take 2.7% less damage and 2.7% less Radiation DMG."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "4.3%",
              "4.3%"
            ],
            "text": "In combat, front-row allies take 4.3% less damage and 4.3% less Radiation DMG."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "6.2%",
              "6.2%"
            ],
            "text": "In combat, front-row allies take 6.2% less damage and 6.2% less Radiation DMG."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "8.2%",
              "8.2%"
            ],
            "text": "In combat, front-row allies take 8.2% less damage and 8.2% less Radiation DMG."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "10.8%",
              "10.8%"
            ],
            "text": "In combat, front-row allies take 10.8% less damage and 10.8% less Radiation DMG."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "13.5%",
              "13.5%"
            ],
            "text": "In combat, front-row allies take 13.5% less damage and 13.5% less Radiation DMG."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Reduces damage taken by {0}%.",
            "args": [
              "1.5"
            ],
            "text": "Reduces damage taken by 1.5%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases bonus effect to 3%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4.5"
            ],
            "text": "Increases bonus effect to 4.5%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "7.5"
            ],
            "text": "Increases bonus effect to 7.5%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000540,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50005_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "front",
      "tags": [
        "Radiation shield for squad",
        "Protects front row"
      ],
      "summary": "Tactical tank who shields the whole squad from Radiation damage and toughens the front row.",
      "tips": [
        "Magnetic Coil lowers Radiation damage taken by ALL allies by up to 20.4% for 8 seconds.",
        "Magnetic Armor gives the front row 13.5% less damage and another 13.5% less Radiation damage."
      ]
    }
  },
  {
    "id": 50006,
    "damage_type": "Radiation",
    "name": "Leah",
    "display_name": "Leah",
    "variant_note": null,
    "text_source_id": 50006,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 6415,
      "attack": 13850,
      "defense": 9217
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 2,
          "of": 9
        },
        "attack": {
          "rank": 8,
          "of": 9
        },
        "defense": {
          "rank": 2,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 15,
          "of": 32
        },
        "attack": {
          "rank": 8,
          "of": 32
        },
        "defense": {
          "rank": 10,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10010,
        "name": "Tactical Hero DEF +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50006.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/50006.webp",
    "head_sprite": "Icon_Hero_Leah",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000610,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Rapid-Fire Sniper Rifle",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.45,
        "cooldown_ms": 1350,
        "cooldown": "1.45s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50006_1.webp",
        "icon_sprite": "Hero_Monroe_skill_01",
        "gear_upgrades": [
          {
            "weapon_level": 1
          }
        ],
        "description": "Attacks enemies with a sniper rifle, dealing damage equal to 419.64% ATK.",
        "description_in_client": true,
        "template": "Attacks enemies with a sniper rifle, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "61.21%",
              "1.45",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 61.21% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "79.58%",
              "1.45",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 79.58% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "116.31%",
              "1.45",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 116.31% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "170.31%",
              "1.45",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 170.31% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "271.93%",
              "1.45",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 271.93% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "419.64%",
              "1.45",
              "0%"
            ],
            "text": "Attacks enemies with a sniper rifle, dealing damage equal to 419.64% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000620,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Black Hawk Call",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 10.2,
        "cooldown_ms": 10000,
        "cooldown": "10.2s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50006_2.webp",
        "icon_sprite": "Hero_Leah_skill_02",
        "gear_upgrades": [
          {
            "weapon_level": 10
          }
        ],
        "description": "Calls an armed helicopter to attack all enemies, dealing damage equal to 737.43% ATK.",
        "description_in_client": true,
        "template": "Calls an armed helicopter to attack all enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "106.51%",
              "10.2",
              "0%"
            ],
            "text": "Calls an armed helicopter to attack all enemies, dealing damage equal to 106.51% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "138.46%",
              "10.2",
              "0%"
            ],
            "text": "Calls an armed helicopter to attack all enemies, dealing damage equal to 138.46% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "202.82%",
              "10.2",
              "0%"
            ],
            "text": "Calls an armed helicopter to attack all enemies, dealing damage equal to 202.82% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "297.67%",
              "10.2",
              "0%"
            ],
            "text": "Calls an armed helicopter to attack all enemies, dealing damage equal to 297.67% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "476.82%",
              "10.2",
              "0%"
            ],
            "text": "Calls an armed helicopter to attack all enemies, dealing damage equal to 476.82% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "737.43%",
              "10.2",
              "0%"
            ],
            "text": "Calls an armed helicopter to attack all enemies, dealing damage equal to 737.43% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "185"
            ],
            "text": "Bonus damage is increased to 185%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5000630,
        "type": 3,
        "type_name": "Passive",
        "name": "Box Breathing",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50006_3.webp",
        "icon_sprite": "skill_icon_common18",
        "gear_upgrades": [],
        "description": "In combat, increases Crit Rate by 30.3%.",
        "description_in_client": true,
        "template": "In combat, increases Crit Rate by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.5%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 9.5%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.5%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 12.5%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "16.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 16.3%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "20.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 20.3%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 25.3%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 30.3%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases Crit Rate by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases Crit Rate by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000640,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50006_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": {
      "gear_id": 50006,
      "weapon_icon": "../assets/heroes/ui/weapon_50006.webp",
      "hero_art": "../assets/heroes/super_50006.webp",
      "season_day": 17,
      "level_cap": 30,
      "shards_per_level_curve": 2830,
      "strengthen_levels": 300,
      "strengthen_shards": 13500,
      "max_level_bonus": {
        "Hero HP": 702792.09,
        "Hero ATK": 8365.5,
        "Hero DEF": 4182.75,
        "DMG Resistance": 0.05
      },
      "skill_caps_at_max": [
        40,
        40,
        40,
        1
      ],
      "max_strengthen_personal": {
        "Hero HP": 252000,
        "Hero ATK": 10500,
        "Hero DEF": 900
      },
      "max_strengthen_all_heroes": {
        "Hero HP": 90000,
        "Hero ATK": 1800,
        "Hero DEF": 450
      },
      "keywords": [
        {
          "name": "Radiation Charge",
          "text": "Radiation damage increased by 3%, reduced by 1 stack with each basic attack"
        },
        {
          "name": "Tactical Surge",
          "text": "Leah's Attack Speed increased by 20%, up to 100%, lasts 4s"
        }
      ],
      "skills": [
        {
          "name": "Rapid-Fire Sniper Rifle II",
          "description": "At battle start, Leah gains 2 stacks of [Radiation Charge] for each Tactical Hero on your team, up to 10 stacks.",
          "icon": "../assets/heroes/skills/50006_gear_5.webp"
        },
        {
          "name": "Black Hawk Call II",
          "description": "After hitting an enemy, gain 1 stack of [Tactical Surge] for each Tactical Hero on your team, stacking up to 5 times.",
          "icon": "../assets/heroes/skills/50006_gear_6.webp"
        },
        {
          "name": "[Faction Boost] Tactical Mastery",
          "description": "In battle, increases Life, Attack, and Defense of all allied Tactical Heroes by 7.5%",
          "icon": "../assets/heroes/skills/50006_gear_7.webp"
        },
        {
          "name": "[Battle Skill Enhancement] Explosive Start",
          "description": "At the start of battle, Leah immediately unleashes her battle skill on 2 front-row enemies, dealing 788.49% Attack Radiation damage. for each Tactical Hero on your team, Leah gains 1 stack of [Tactical Surge]",
          "icon": "../assets/heroes/skills/50006_gear_8.webp"
        }
      ],
      "upgraded_skills": [
        {
          "slot": 1,
          "name": "Rapid-Fire Sniper Rifle II",
          "at_max": "Attack enemy with a sniper rifle, dealing 485.13% Attack damage; at battle start, for each Tactical Hero on your team, Leah gains 2 stacks of [Radiation Charge], max 10 stacks.",
          "icon": "../assets/heroes/skills/50006_gear_1.webp"
        },
        {
          "slot": 2,
          "name": "Black Hawk Call II",
          "at_max": "Call an attack helicopter to attack all enemies, dealing 788.49% Attack damage; on hit, for each Tactical Hero on your team, gain 1 stack of [Tactical Surge], max 5 stacks.",
          "icon": "../assets/heroes/skills/50006_gear_2.webp"
        }
      ]
    },
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Hits all enemies",
        "Exclusive weapon",
        "Tactical squads"
      ],
      "summary": "Tactical sniper whose helicopter hits every enemy. Her exclusive weapon scales with Tactical heroes.",
      "tips": [
        "With her weapon she starts each battle with 2 stacks of +3% Radiation damage per Tactical hero (max 10), and gains up to +100% attack speed as she lands hits.",
        "Her weapon also makes her fire her battle skill at 2 front enemies the moment battle starts.",
        "Her weapon unlocks on season day 17."
      ]
    }
  },
  {
    "id": 50007,
    "damage_type": "Radiation",
    "name": "Silas",
    "display_name": "Silas",
    "variant_note": null,
    "text_source_id": 50007,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 6030,
      "attack": 14521,
      "defense": 9109
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 5,
          "of": 9
        },
        "attack": {
          "rank": 5,
          "of": 9
        },
        "defense": {
          "rank": 5,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 18,
          "of": 32
        },
        "attack": {
          "rank": 5,
          "of": 32
        },
        "defense": {
          "rank": 13,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10009,
        "name": "Tactical Hero ATK +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50007.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/50007.webp",
    "head_sprite": "Icon_Hero_Silas",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000710,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Powered Submachine Gun",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.08,
        "cooldown_ms": 1000,
        "cooldown": "1.08s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50007_1.webp",
        "icon_sprite": "skill_icon_common15",
        "gear_upgrades": [],
        "description": "Attacks enemies with a submachine gun, dealing damage equal to 313.02% ATK.",
        "description_in_client": true,
        "template": "Attacks enemies with a submachine gun, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "44%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 44% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "57.2%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 57.2% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "84.32%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 84.32% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "124.52%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 124.52% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "201.21%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 201.21% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "313.02%",
              "1.08",
              "0%"
            ],
            "text": "Attacks enemies with a submachine gun, dealing damage equal to 313.02% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000720,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Suicide Robot",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 10,
        "cooldown_ms": 10000,
        "cooldown": "10s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50007_2.webp",
        "icon_sprite": "Hero_Silas_skill_02",
        "gear_upgrades": [],
        "description": "Controls a self-destruct spider robot that attacks 3 back-row enemy, dealing damage equal to 934.12% ATK, with a 20% chance to inflict [Stun] on the target for 2s.",
        "description_in_client": true,
        "template": "Controls a self-destruct spider robot that attacks {2} back-row enemy, dealing damage equal to {0} ATK, with a 20% chance to inflict [Stun] on the target for 2s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "355.6%",
              "10",
              "1"
            ],
            "text": "Controls a self-destruct spider robot that attacks 1 back-row enemy, dealing damage equal to 355.6% ATK, with a 20% chance to inflict [Stun] on the target for 2s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "480.06%",
              "10",
              "1"
            ],
            "text": "Controls a self-destruct spider robot that attacks 1 back-row enemy, dealing damage equal to 480.06% ATK, with a 20% chance to inflict [Stun] on the target for 2s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "360.72%",
              "10",
              "2"
            ],
            "text": "Controls a self-destruct spider robot that attacks 2 back-row enemy, dealing damage equal to 360.72% ATK, with a 20% chance to inflict [Stun] on the target for 2s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "514.59%",
              "10",
              "2"
            ],
            "text": "Controls a self-destruct spider robot that attacks 2 back-row enemy, dealing damage equal to 514.59% ATK, with a 20% chance to inflict [Stun] on the target for 2s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "601.12%",
              "10",
              "3"
            ],
            "text": "Controls a self-destruct spider robot that attacks 3 back-row enemy, dealing damage equal to 601.12% ATK, with a 20% chance to inflict [Stun] on the target for 2s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "934.12%",
              "10",
              "3"
            ],
            "text": "Controls a self-destruct spider robot that attacks 3 back-row enemy, dealing damage equal to 934.12% ATK, with a 20% chance to inflict [Stun] on the target for 2s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Attacks {0} more target(s).",
            "args": [
              "1"
            ],
            "text": "Attacks 1 more target(s)."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          },
          {
            "star": 4,
            "template": "Increases the number of attack targets to {0}.",
            "args": [
              "3"
            ],
            "text": "Increases the number of attack targets to 3."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "120"
            ],
            "text": "Bonus damage is increased to 120%."
          }
        ],
        "keywords": [
          {
            "name": "Stun",
            "text": "While stunned, skills will fail to activate and immediately enter cooldown."
          }
        ]
      },
      {
        "slot": 3,
        "group_id": 5000730,
        "type": 3,
        "type_name": "Passive",
        "name": "Overload",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50007_3.webp",
        "icon_sprite": "skill_icon_common12",
        "gear_upgrades": [],
        "description": "In combat, increases ATK by 40.5%.",
        "description_in_client": true,
        "template": "In combat, increases ATK by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "11.8%",
              "0%"
            ],
            "text": "In combat, increases ATK by 11.8%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "15.8%",
              "0%"
            ],
            "text": "In combat, increases ATK by 15.8%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "21%",
              "0%"
            ],
            "text": "In combat, increases ATK by 21%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "26.5%",
              "0%"
            ],
            "text": "In combat, increases ATK by 26.5%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "33.5%",
              "0%"
            ],
            "text": "In combat, increases ATK by 33.5%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "40.5%",
              "0%"
            ],
            "text": "In combat, increases ATK by 40.5%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases ATK by {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases ATK by 4%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "8"
            ],
            "text": "Increases bonus effect to 8%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "16"
            ],
            "text": "Increases bonus effect to 16%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "20"
            ],
            "text": "Increases bonus effect to 20%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000740,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50007_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Hits back row",
        "Stun",
        "ATK boost"
      ],
      "summary": "Tactical damage dealer whose spider robot dives the enemy back row, with a 20% chance to stun.",
      "tips": [
        "His spider robot hits 3 back-row enemies for up to 934% ATK, with a 20% chance to stun.",
        "Overload gives him a flat +40.5% ATK, the biggest self-buff in the roster."
      ]
    }
  },
  {
    "id": 50008,
    "damage_type": "Physical",
    "name": "Katya",
    "display_name": "Katya",
    "variant_note": null,
    "text_source_id": 50008,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 1,
    "camp_name": "Tactical",
    "faction_icon": "../assets/heroes/ui/faction_1.webp",
    "training_center": {
      "building_id": 5046,
      "building_name": "Tactical Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 6543,
      "attack": 13642,
      "defense": 9252
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 1,
          "of": 9
        },
        "attack": {
          "rank": 9,
          "of": 9
        },
        "defense": {
          "rank": 1,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 14,
          "of": 32
        },
        "attack": {
          "rank": 9,
          "of": 32
        },
        "defense": {
          "rank": 9,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10009,
        "name": "Tactical Hero ATK +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50008.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_1.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_1.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Warrior",
    "countered_by": "Assault",
    "head": "../assets/heroes/heads/50008.webp",
    "head_sprite": "Icon_Hero_Katya",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000810,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Gatling Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.08,
        "cooldown_ms": 1000,
        "cooldown": "1.08s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50008_1.webp",
        "icon_sprite": "skill_icon_common24",
        "gear_upgrades": [],
        "description": "Attack enemies with a machine gun, dealing damage equal to 311.17% ATK.",
        "description_in_client": true,
        "template": "Attack enemies with a machine gun, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "43.5%",
              "1.08",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 43.5% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "56.55%",
              "1.08",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 56.55% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "83.47%",
              "1.08",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 83.47% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "123.42%",
              "1.08",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 123.42% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "199.79%",
              "1.08",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 199.79% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "311.17%",
              "1.08",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 311.17% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000820,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Viper",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 10,
        "cooldown_ms": 10000,
        "cooldown": "10s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50008_2.webp",
        "icon_sprite": "skill_icon_common25",
        "gear_upgrades": [],
        "description": "Fires neurotoxin rounds at random enemies 20 times, dealing damage equal to 194.7% ATK and reducing their DEF by 5% (up to 25%) per hit for 9s.",
        "description_in_client": true,
        "template": "Fires neurotoxin rounds at random enemies {2} times, dealing damage equal to {0} ATK and reducing their DEF by 5% (up to 25%) per hit for 9s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "47.2%",
              "10",
              "10"
            ],
            "text": "Fires neurotoxin rounds at random enemies 10 times, dealing damage equal to 47.2% ATK and reducing their DEF by 5% (up to 25%) per hit for 9s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "61.36%",
              "10",
              "10"
            ],
            "text": "Fires neurotoxin rounds at random enemies 10 times, dealing damage equal to 61.36% ATK and reducing their DEF by 5% (up to 25%) per hit for 9s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "70.2%",
              "10",
              "15"
            ],
            "text": "Fires neurotoxin rounds at random enemies 15 times, dealing damage equal to 70.2% ATK and reducing their DEF by 5% (up to 25%) per hit for 9s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "106.25%",
              "10",
              "15"
            ],
            "text": "Fires neurotoxin rounds at random enemies 15 times, dealing damage equal to 106.25% ATK and reducing their DEF by 5% (up to 25%) per hit for 9s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "121.55%",
              "10",
              "20"
            ],
            "text": "Fires neurotoxin rounds at random enemies 20 times, dealing damage equal to 121.55% ATK and reducing their DEF by 5% (up to 25%) per hit for 9s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "194.7%",
              "10",
              "20"
            ],
            "text": "Fires neurotoxin rounds at random enemies 20 times, dealing damage equal to 194.7% ATK and reducing their DEF by 5% (up to 25%) per hit for 9s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "15"
            ],
            "text": "Increases the number of attacks to 15."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          },
          {
            "star": 4,
            "template": "Increases the number of attacks to {0}.",
            "args": [
              "20"
            ],
            "text": "Increases the number of attacks to 20."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "120"
            ],
            "text": "Bonus damage is increased to 120%."
          }
        ],
        "keywords": [],
        "value_note": "The client's own table gives a reduction above 100% here, which looks like a game data error. Shown as the game displays it."
      },
      {
        "slot": 3,
        "group_id": 5000830,
        "type": 3,
        "type_name": "Passive",
        "name": "War Machine",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50008_3.webp",
        "icon_sprite": "skill_icon_common26",
        "gear_upgrades": [],
        "description": "In combat, increases Physical DMG by 30.2%.",
        "description_in_client": true,
        "template": "In combat, increases Physical DMG by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.4%",
              "0%"
            ],
            "text": "In combat, increases Physical DMG by 9.4%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.4%",
              "0%"
            ],
            "text": "In combat, increases Physical DMG by 12.4%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "16.2%",
              "0%"
            ],
            "text": "In combat, increases Physical DMG by 16.2%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "20.2%",
              "0%"
            ],
            "text": "In combat, increases Physical DMG by 20.2%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.2%",
              "0%"
            ],
            "text": "In combat, increases Physical DMG by 25.2%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.2%",
              "0%"
            ],
            "text": "In combat, increases Physical DMG by 30.2%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases Physical DMG by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases Physical DMG by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000840,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50008_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Breaks shields",
        "Physical damage"
      ],
      "summary": "Tactical machine-gunner whose toxin rounds strip up to 25% of the target's DEF.",
      "tips": [
        "Viper fires 20 neurotoxin rounds (at 5★), each stripping 5% DEF up to -25% for 9 seconds.",
        "DEF is the enemy's shield, so shredding it helps every hit your squad lands. War Machine adds +30.2% Physical damage."
      ]
    }
  },
  {
    "id": 50009,
    "damage_type": "Physical",
    "name": "Vera",
    "display_name": "Vera",
    "variant_note": null,
    "text_source_id": 50009,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 10495,
      "attack": 9665,
      "defense": 10085
    },
    "stat_ranks": {
      "peer_scope": "UR Frontline",
      "peers": {
        "hp": {
          "rank": 7,
          "of": 7
        },
        "attack": {
          "rank": 1,
          "of": 7
        },
        "defense": {
          "rank": 7,
          "of": 7
        }
      },
      "all": {
        "hp": {
          "rank": 7,
          "of": 32
        },
        "attack": {
          "rank": 13,
          "of": 32
        },
        "defense": {
          "rank": 7,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10011,
        "name": "Assault Hero HP +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50009.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/50009.webp",
    "head_sprite": "Icon_Hero_Vera",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5000910,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Pulse Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.08,
        "cooldown_ms": 1000,
        "cooldown": "1.08s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50009_1.webp",
        "icon_sprite": "skill_icon_common27",
        "gear_upgrades": [],
        "description": "Attacks 1 random enemy with dual pistols, dealing damage equal to 311.91% ATK.",
        "description_in_client": true,
        "template": "Attacks 1 random enemy with dual pistols, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "43.7%",
              "1.08",
              "0%"
            ],
            "text": "Attacks 1 random enemy with dual pistols, dealing damage equal to 43.7% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "56.81%",
              "1.08",
              "0%"
            ],
            "text": "Attacks 1 random enemy with dual pistols, dealing damage equal to 56.81% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "83.81%",
              "1.08",
              "0%"
            ],
            "text": "Attacks 1 random enemy with dual pistols, dealing damage equal to 83.81% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "123.86%",
              "1.08",
              "0%"
            ],
            "text": "Attacks 1 random enemy with dual pistols, dealing damage equal to 123.86% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "200.36%",
              "1.08",
              "0%"
            ],
            "text": "Attacks 1 random enemy with dual pistols, dealing damage equal to 200.36% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "311.91%",
              "1.08",
              "0%"
            ],
            "text": "Attacks 1 random enemy with dual pistols, dealing damage equal to 311.91% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5000920,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Portable Sentry",
        "name_in_client": true,
        "effect_type": "Buff",
        "effect_type_source": "Buff",
        "is_pve_only": false,
        "cooldown_s": 10,
        "cooldown_ms": 10000,
        "cooldown": "10s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50009_2.webp",
        "icon_sprite": "Hero_Vera_skill_02",
        "gear_upgrades": [],
        "description": "Activates the Portable Sentry: enter [Guard] state for 8.8s. Automatically counterattacks when hit, with a minimum interval of 1s.",
        "description_in_client": true,
        "template": "Activates the Portable Sentry: enter [Guard] state for {0}s. Automatically counterattacks when hit, with a minimum interval of 1s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "5.06",
              "10",
              "0%"
            ],
            "text": "Activates the Portable Sentry: enter [Guard] state for 5.06s. Automatically counterattacks when hit, with a minimum interval of 1s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "6.06",
              "10",
              "0%"
            ],
            "text": "Activates the Portable Sentry: enter [Guard] state for 6.06s. Automatically counterattacks when hit, with a minimum interval of 1s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "6.3",
              "10",
              "0%"
            ],
            "text": "Activates the Portable Sentry: enter [Guard] state for 6.3s. Automatically counterattacks when hit, with a minimum interval of 1s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "7.6",
              "10",
              "0%"
            ],
            "text": "Activates the Portable Sentry: enter [Guard] state for 7.6s. Automatically counterattacks when hit, with a minimum interval of 1s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "8.2",
              "10",
              "0%"
            ],
            "text": "Activates the Portable Sentry: enter [Guard] state for 8.2s. Automatically counterattacks when hit, with a minimum interval of 1s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "8.8",
              "10",
              "0%"
            ],
            "text": "Activates the Portable Sentry: enter [Guard] state for 8.8s. Automatically counterattacks when hit, with a minimum interval of 1s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "6"
            ],
            "text": "Increases duration to 6 second(s)."
          },
          {
            "star": 2,
            "template": "Deals {0}% more Retaliation DMG.",
            "args": [
              "15"
            ],
            "text": "Deals 15% more Retaliation DMG."
          },
          {
            "star": 3,
            "template": "Increases duration to {0} second(s).",
            "args": [
              "7"
            ],
            "text": "Increases duration to 7 second(s)."
          },
          {
            "star": 4,
            "template": "Affects front-row allies.",
            "args": [],
            "text": "Affects front-row allies."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "30"
            ],
            "text": "Bonus damage is increased to 30%."
          }
        ],
        "keywords": [
          {
            "name": "Guard",
            "text": "Counterattacks the attacker with an auto attack each time you are hit, up to once per second."
          }
        ]
      },
      {
        "slot": 3,
        "group_id": 5000930,
        "type": 3,
        "type_name": "Passive",
        "name": "Sentinel",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50009_3.webp",
        "icon_sprite": "Hero_Vera_skill_03",
        "gear_upgrades": [],
        "description": "In combat, reduces front-row allies' incoming damage by 13.2%. While in [Guard] state, Assault Heroes gain double the effect.",
        "description_in_client": true,
        "template": "In combat, reduces front-row allies' incoming damage by {0}. While in [Guard] state, Assault Heroes gain double the effect.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "2.8%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 2.8%. While in [Guard] state, Assault Heroes gain double the effect."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "4.3%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 4.3%. While in [Guard] state, Assault Heroes gain double the effect."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "6.2%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 6.2%. While in [Guard] state, Assault Heroes gain double the effect."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "8.2%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 8.2%. While in [Guard] state, Assault Heroes gain double the effect."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "10.7%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 10.7%. While in [Guard] state, Assault Heroes gain double the effect."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "13.2%",
              "0%"
            ],
            "text": "In combat, reduces front-row allies' incoming damage by 13.2%. While in [Guard] state, Assault Heroes gain double the effect."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Reduces damage taken by {0}%.",
            "args": [
              "1.5"
            ],
            "text": "Reduces damage taken by 1.5%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases bonus effect to 3%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4.5"
            ],
            "text": "Increases bonus effect to 4.5%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "7.5"
            ],
            "text": "Increases bonus effect to 7.5%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5000940,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50009_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "front",
      "tags": [
        "Counter-attacks",
        "Assault squads"
      ],
      "summary": "Assault tank who hits back: in Guard state she counter-attacks every time she is hit.",
      "tips": [
        "Portable Sentry puts her in Guard for up to 8.8 seconds: she counter-attacks every time she is hit (at most once per second). At 4★ the Guard also covers the front row.",
        "Sentinel cuts front-row damage taken by up to 13.2%, doubled for Assault heroes while she is on Guard, so field her with Vince and Jack."
      ]
    }
  },
  {
    "id": 50010,
    "damage_type": "Physical",
    "name": "Vince",
    "display_name": "Vince",
    "variant_note": null,
    "text_source_id": 50010,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 1,
    "army_name": "Frontline Hero",
    "role_short": "Frontline",
    "role_description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth.",
    "role_icon": "../assets/heroes/ui/role_1.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 12672,
      "attack": 8488,
      "defense": 10418
    },
    "stat_ranks": {
      "peer_scope": "UR Frontline",
      "peers": {
        "hp": {
          "rank": 6,
          "of": 7
        },
        "attack": {
          "rank": 2,
          "of": 7
        },
        "defense": {
          "rank": 6,
          "of": 7
        }
      },
      "all": {
        "hp": {
          "rank": 6,
          "of": 32
        },
        "attack": {
          "rank": 18,
          "of": 32
        },
        "defense": {
          "rank": 6,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10011,
        "name": "Assault Hero HP +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50010.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_1.webp",
    "position": "front",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/50010.webp",
    "head_sprite": "Icon_Hero_Vince",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5001010,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Heavy Machine Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.45,
        "cooldown_ms": 1350,
        "cooldown": "1.45s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50010_1.webp",
        "icon_sprite": "skill_icon_common22",
        "gear_upgrades": [],
        "description": "Attack enemies with a machine gun, dealing damage equal to 412.55% ATK.",
        "description_in_client": true,
        "template": "Attack enemies with a machine gun, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "59.3%",
              "1.45",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 59.3% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "77.09%",
              "1.45",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 77.09% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "113.05%",
              "1.45",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 113.05% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "166.1%",
              "1.45",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 166.1% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "266.47%",
              "1.45",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 266.47% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "412.55%",
              "1.45",
              "0%"
            ],
            "text": "Attack enemies with a machine gun, dealing damage equal to 412.55% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5001020,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Glaring Taunt",
        "name_in_client": true,
        "effect_type": "Debuff",
        "effect_type_source": "Debuff",
        "is_pve_only": false,
        "cooldown_s": 10,
        "cooldown_ms": 10000,
        "cooldown": "10s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50010_2.webp",
        "icon_sprite": "skill_icon_common23",
        "gear_upgrades": [],
        "description": "Flashes a blinding light, drawing aggro from the 4 front-row enemies and reducing their ATK by 16.8% for 8s.",
        "description_in_client": true,
        "template": "Flashes a blinding light, drawing aggro from the {2} front-row enemies and reducing their ATK by {0} for 8s.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "6.45%",
              "10",
              "2"
            ],
            "text": "Flashes a blinding light, drawing aggro from the 2 front-row enemies and reducing their ATK by 6.45% for 8s."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "8.45%",
              "10",
              "2"
            ],
            "text": "Flashes a blinding light, drawing aggro from the 2 front-row enemies and reducing their ATK by 8.45% for 8s."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "9.05%",
              "10",
              "3"
            ],
            "text": "Flashes a blinding light, drawing aggro from the 3 front-row enemies and reducing their ATK by 9.05% for 8s."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "11.8%",
              "10",
              "3"
            ],
            "text": "Flashes a blinding light, drawing aggro from the 3 front-row enemies and reducing their ATK by 11.8% for 8s."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "13.3%",
              "10",
              "4"
            ],
            "text": "Flashes a blinding light, drawing aggro from the 4 front-row enemies and reducing their ATK by 13.3% for 8s."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "16.8%",
              "10",
              "4"
            ],
            "text": "Flashes a blinding light, drawing aggro from the 4 front-row enemies and reducing their ATK by 16.8% for 8s."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Reduces ATK by {0}%.",
            "args": [
              "2"
            ],
            "text": "Reduces ATK by 2%."
          },
          {
            "star": 2,
            "template": "Increases the number of taunt targets to {0}.",
            "args": [
              "3"
            ],
            "text": "Increases the number of taunt targets to 3."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "4"
            ],
            "text": "Increases bonus effect to 4%."
          },
          {
            "star": 4,
            "template": "Increases the number of taunt targets to {0}.",
            "args": [
              "4"
            ],
            "text": "Increases the number of taunt targets to 4."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5001030,
        "type": 3,
        "type_name": "Passive",
        "name": "Mountain Ranger",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50010_3.webp",
        "icon_sprite": "skill_icon_common11",
        "gear_upgrades": [],
        "description": "In combat, reduces incoming damage by 30.3%.",
        "description_in_client": true,
        "template": "In combat, reduces incoming damage by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "6.6%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 6.6%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "9.6%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 9.6%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "13.8%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 13.8%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "18.3%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 18.3%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "24.3%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 24.3%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "0%"
            ],
            "text": "In combat, reduces incoming damage by 30.3%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Reduces damage taken by {0}%.",
            "args": [
              "3"
            ],
            "text": "Reduces damage taken by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5001040,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50010_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "front",
      "tags": [
        "Taunts",
        "Weakens enemy ATK"
      ],
      "summary": "Assault tank who taunts the enemy front row and lowers their attack for 8 seconds.",
      "tips": [
        "Glaring Taunt pulls aggro from up to 4 front-row enemies and cuts their ATK by 16.8% for 8 seconds.",
        "Mountain Ranger reduces all damage he takes by up to 30.3%, so he works in PvP too."
      ]
    }
  },
  {
    "id": 50011,
    "damage_type": "Radiation",
    "name": "Yana",
    "display_name": "Yana",
    "variant_note": null,
    "text_source_id": 50011,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 5689,
      "attack": 15191,
      "defense": 9007
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 8,
          "of": 9
        },
        "attack": {
          "rank": 2,
          "of": 9
        },
        "defense": {
          "rank": 8,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 21,
          "of": 32
        },
        "attack": {
          "rank": 2,
          "of": 32
        },
        "defense": {
          "rank": 16,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10013,
        "name": "Assault Hero DEF +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50011.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/50011.webp",
    "head_sprite": "Icon_Hero_Yana",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5001110,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Electromagnetic Gun",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 1.45,
        "cooldown_ms": 1350,
        "cooldown": "1.45s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": null,
        "icon_sprite": "Hero_Yana_skill_01",
        "gear_upgrades": [
          {
            "weapon_level": 1
          }
        ],
        "description": "Fires electric bullets, dealing damage equal to 419.64% ATK.",
        "description_in_client": true,
        "template": "Fires electric bullets, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "61.21%",
              "1.45",
              "0%"
            ],
            "text": "Fires electric bullets, dealing damage equal to 61.21% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "79.58%",
              "1.45",
              "0%"
            ],
            "text": "Fires electric bullets, dealing damage equal to 79.58% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "116.31%",
              "1.45",
              "0%"
            ],
            "text": "Fires electric bullets, dealing damage equal to 116.31% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "170.31%",
              "1.45",
              "0%"
            ],
            "text": "Fires electric bullets, dealing damage equal to 170.31% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "271.93%",
              "1.45",
              "0%"
            ],
            "text": "Fires electric bullets, dealing damage equal to 271.93% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "419.64%",
              "1.45",
              "0%"
            ],
            "text": "Fires electric bullets, dealing damage equal to 419.64% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5001120,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Condensed Plasma",
        "name_in_client": true,
        "effect_type": "Radiation DMG",
        "effect_type_source": "Radiation DMG",
        "is_pve_only": false,
        "cooldown_s": 10.1,
        "cooldown_ms": 10000,
        "cooldown": "10.1s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50011_2.webp",
        "icon_sprite": "Hero_Yana_skill_02",
        "gear_upgrades": [
          {
            "weapon_level": 10
          },
          {
            "weapon_level": 30
          }
        ],
        "description": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to 1157.47% ATK.",
        "description_in_client": true,
        "template": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "167.83%",
              "10.1",
              "0%"
            ],
            "text": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to 167.83% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "218.18%",
              "10.1",
              "0%"
            ],
            "text": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to 218.18% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "319.31%",
              "10.1",
              "0%"
            ],
            "text": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to 319.31% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "468.23%",
              "10.1",
              "0%"
            ],
            "text": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to 468.23% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "749.07%",
              "10.1",
              "0%"
            ],
            "text": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to 749.07% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "1157.47%",
              "10.1",
              "0%"
            ],
            "text": "Fires large spherical lightning continuously at the 3 back enemies, dealing damage equal to 1157.47% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5001130,
        "type": 3,
        "type_name": "Passive",
        "name": "Torture Specialist",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50011_3.webp",
        "icon_sprite": "skill_icon_common19",
        "gear_upgrades": [],
        "description": "In combat, increases Radiation DMG by 30.3%.",
        "description_in_client": true,
        "template": "In combat, increases Radiation DMG by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.5%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 9.5%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.5%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 12.5%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "16.3%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 16.3%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "20.3%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 20.3%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.3%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 25.3%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "0%"
            ],
            "text": "In combat, increases Radiation DMG by 30.3%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases Radiation DMG by {0}%",
            "args": [
              "3"
            ],
            "text": "Increases Radiation DMG by 3%"
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5001140,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50011_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": {
      "gear_id": 50011,
      "weapon_icon": "../assets/heroes/ui/weapon_50011.webp",
      "hero_art": "../assets/heroes/super_50011.webp",
      "season_day": 38,
      "level_cap": 30,
      "shards_per_level_curve": 2830,
      "strengthen_levels": 300,
      "strengthen_shards": 13500,
      "max_level_bonus": {
        "Hero HP": 702792.09,
        "Hero ATK": 8365.5,
        "Hero DEF": 4182.75,
        "DMG Resistance": 0.05
      },
      "skill_caps_at_max": [
        40,
        40,
        40,
        1
      ],
      "max_strengthen_personal": {
        "Hero HP": 252000,
        "Hero ATK": 10500,
        "Hero DEF": 900
      },
      "max_strengthen_all_heroes": {
        "Hero HP": 90000,
        "Hero ATK": 1800,
        "Hero DEF": 450
      },
      "keywords": [
        {
          "name": "Overload Charge",
          "text": "Deals radiation damage equal to 3% of Yana's Attack per second, lasting 30s. Stacks up to 15 times"
        }
      ],
      "skills": [
        {
          "name": "Electromagnetic Gun II",
          "description": "Auto Attack applies 1 stack of [Overload Charge] to the target, max stacks equal to Assault Heroes in your team*3.",
          "icon": "../assets/heroes/skills/50011_gear_5.webp"
        },
        {
          "name": "Condensed Plasma II",
          "description": "Yana's skill applies 2 stacks of [Overload Charge] to the target, max stacks equal to Assault Heroes in your team*3",
          "icon": "../assets/heroes/skills/50011_gear_6.webp"
        },
        {
          "name": "[Faction Boost] Assault Vanguard",
          "description": "In battle, increase all Assault Heroes' HP, Attack, and Defense by 7.5%",
          "icon": "../assets/heroes/skills/50011_gear_7.webp"
        },
        {
          "name": "[Skill Enhancement] Electromagnetic Judgment",
          "description": "Yana's auto attack applies 1 stack of [Overload Charge] to a random enemy in the back row, and Yana's skill deals an additional 1% damage per stack against enemies with [Overload Charge], up to 15%",
          "icon": "../assets/heroes/skills/50011_gear_8.webp"
        }
      ],
      "upgraded_skills": [
        {
          "slot": 1,
          "name": "Electromagnetic Gun II",
          "at_max": "Fire voltage bullets dealing 485.13% damage; apply 1 stack of [Overload Charge] to targets, max stacks equal to your team's Assault Hero count*3",
          "icon": "../assets/heroes/skills/50011_gear_1.webp"
        },
        {
          "slot": 2,
          "name": "Condensed Plasma II",
          "at_max": "Rapidly fire a massive ball lightning, prioritizing 3 back-row enemies for 1240.72% damage, apply 2 stacks of [Overload Charge] to targets, max stacks equal to your team's Assault Hero count*3",
          "icon": "../assets/heroes/skills/50011_gear_2.webp"
        }
      ]
    },
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Radiation damage over time",
        "Exclusive weapon",
        "Assault squads"
      ],
      "summary": "Assault lightning caster who hits the 3 back-row enemies; her exclusive weapon adds stacking Radiation burn.",
      "tips": [
        "With her weapon, her hits apply Overload Charge, which burns for 3% of her ATK per second for 30 seconds. The stack cap is 3 per Assault hero in the squad.",
        "Her weapon upgrades her auto attack at weapon Lv. 1 and her battle skill at Lv. 10 and Lv. 30, so weapon shards are her main upgrade path once she is 5★.",
        "Her weapon unlocks last in the season (day 38)."
      ]
    }
  },
  {
    "id": 50012,
    "damage_type": "Physical",
    "name": "Victor",
    "display_name": "Victor",
    "variant_note": null,
    "text_source_id": 50012,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 6049,
      "attack": 14487,
      "defense": 9114
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 4,
          "of": 9
        },
        "attack": {
          "rank": 6,
          "of": 9
        },
        "defense": {
          "rank": 4,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 17,
          "of": 32
        },
        "attack": {
          "rank": 6,
          "of": 32
        },
        "defense": {
          "rank": 12,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10012,
        "name": "Assault Hero ATK +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50012.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/50012.webp",
    "head_sprite": "Icon_Hero_Victor",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5001210,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Cartridge Submachine Gun",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.45,
        "cooldown_ms": 1350,
        "cooldown": "1.45s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50012_1.webp",
        "icon_sprite": "skill_icon_common15",
        "gear_upgrades": [
          {
            "weapon_level": 1
          }
        ],
        "description": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to 419.64% ATK.",
        "description_in_client": true,
        "template": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "61.21%",
              "1.45",
              "0%"
            ],
            "text": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to 61.21% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "79.58%",
              "1.45",
              "0%"
            ],
            "text": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to 79.58% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "116.31%",
              "1.45",
              "0%"
            ],
            "text": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to 116.31% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "170.31%",
              "1.45",
              "0%"
            ],
            "text": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to 170.31% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "271.93%",
              "1.45",
              "0%"
            ],
            "text": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to 271.93% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "419.64%",
              "1.45",
              "0%"
            ],
            "text": "Attacks the enemy with the lowest HP percentage with an SMG, dealing damage equal to 419.64% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": [
          {
            "name": "Bleed",
            "text": "Deals continuous damage equal to 10% of Viktor's ATK every second for 10s. Each enemy unit can receive stacks equal to 1x the number of allied Assault Heroes, up to 5 stacks"
          }
        ]
      },
      {
        "slot": 2,
        "group_id": 5001220,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Clockwork Blade",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 10.3,
        "cooldown_ms": 10000,
        "cooldown": "10.3s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50012_2.webp",
        "icon_sprite": "Hero_Victor_skill_02",
        "gear_upgrades": [
          {
            "weapon_level": 10
          }
        ],
        "description": "Tosses blades at random enemies 3 times, dealing damage equal to 797.5% ATK.",
        "description_in_client": true,
        "template": "Tosses blades at random enemies 3 times, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "167.23%",
              "10.3",
              "0%"
            ],
            "text": "Tosses blades at random enemies 3 times, dealing damage equal to 167.23% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "217.4%",
              "10.3",
              "0%"
            ],
            "text": "Tosses blades at random enemies 3 times, dealing damage equal to 217.4% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "251.97%",
              "10.3",
              "0%"
            ],
            "text": "Tosses blades at random enemies 3 times, dealing damage equal to 251.97% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "371.99%",
              "10.3",
              "0%"
            ],
            "text": "Tosses blades at random enemies 3 times, dealing damage equal to 371.99% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "531.25%",
              "10.3",
              "0%"
            ],
            "text": "Tosses blades at random enemies 3 times, dealing damage equal to 531.25% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "797.5%",
              "10.3",
              "0%"
            ],
            "text": "Tosses blades at random enemies 3 times, dealing damage equal to 797.5% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Increases ATK by {0}% (with no stack limit) until the battle ends.",
            "args": [
              "5"
            ],
            "text": "Increases ATK by 5% (with no stack limit) until the battle ends."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "70"
            ],
            "text": "Bonus damage is increased to 70%."
          },
          {
            "star": 4,
            "template": "Increases ATK by {0}% (with no stack limit) until the battle ends.",
            "args": [
              "10"
            ],
            "text": "Increases ATK by 10% (with no stack limit) until the battle ends."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "120"
            ],
            "text": "Bonus damage is increased to 120%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5001230,
        "type": 3,
        "type_name": "Passive",
        "name": "Mechanic",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50012_3.webp",
        "icon_sprite": "skill_icon_common18",
        "gear_upgrades": [],
        "description": "In combat, increases Crit Rate by 30.3%.",
        "description_in_client": true,
        "template": "In combat, increases Crit Rate by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.5%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 9.5%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.5%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 12.5%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "16.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 16.3%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "20.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 20.3%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 25.3%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "0%"
            ],
            "text": "In combat, increases Crit Rate by 30.3%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases bonus effect to 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5001240,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50012_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": {
      "gear_id": 50012,
      "weapon_icon": "../assets/heroes/ui/weapon_50012.webp",
      "hero_art": "../assets/heroes/super_50012.webp",
      "season_day": 38,
      "level_cap": 30,
      "shards_per_level_curve": 2830,
      "strengthen_levels": 300,
      "strengthen_shards": 13500,
      "max_level_bonus": {
        "Hero HP": 702792.09,
        "Hero ATK": 8365.5,
        "Hero DEF": 4182.75,
        "DMG Resistance": 0.05
      },
      "skill_caps_at_max": [
        40,
        40,
        40,
        1
      ],
      "max_strengthen_personal": {
        "Hero HP": 252000,
        "Hero ATK": 10500,
        "Hero DEF": 900
      },
      "max_strengthen_all_heroes": {
        "Hero HP": 90000,
        "Hero ATK": 1800,
        "Hero DEF": 450
      },
      "keywords": [],
      "skills": [
        {
          "name": "Cartridge Submachine Gun II",
          "description": "Viktor's auto attacks apply 1 stack of [Bleed] to the target",
          "icon": "../assets/heroes/skills/50012_gear_5.webp"
        },
        {
          "name": "Ingenious Blade Wheel II",
          "description": "Viktor's combat skill applies 1 stack of [Bleed] to the target, while reducing all damage he receives by 5%",
          "icon": "../assets/heroes/skills/50012_gear_6.webp"
        },
        {
          "name": "[Faction Boost] Assault Vanguard",
          "description": "In battle, increase all Assault Heroes' HP, Attack, and Defense by 7.5%",
          "icon": "../assets/heroes/skills/50012_gear_7.webp"
        },
        {
          "name": "Relentless Pursuit",
          "description": "When Viktor casts his combat skill, he additionally deals physical damage equal to 800% ATK once to the enemy unit with the most [Bleed] stacks.",
          "icon": "../assets/heroes/skills/50012_gear_8.webp"
        }
      ],
      "upgraded_skills": [
        {
          "slot": 1,
          "name": "Cartridge Submachine Gun II",
          "at_max": "Uses a submachine gun to attack the enemy with the lowest remaining HP percentage, dealing physical damage equal to 422.64% ATK and applying 1 stack of [Bleed]",
          "icon": "../assets/heroes/skills/50012_gear_1.webp"
        },
        {
          "slot": 2,
          "name": "Ingenious Blade Wheel II",
          "at_max": "Throws a blade wheel to randomly attack enemies 3 times, dealing physical damage equal to 799.13% ATK and applying 1 stack of [Bleed] to the target; also reduces all damage taken by 5%. Lasts until the end of battle and cannot stack.",
          "icon": "../assets/heroes/skills/50012_gear_2.webp"
        }
      ]
    },
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Finishes weak enemies",
        "Crit"
      ],
      "summary": "Assault finisher: his SMG always targets the enemy with the lowest HP percentage.",
      "tips": [
        "His SMG always targets the enemy with the lowest HP percentage, so he finishes wounded enemies.",
        "Mechanic adds up to 30.3% Crit Rate. Pair him with heroes that hit everyone (Nicole, Yana)."
      ]
    }
  },
  {
    "id": 50013,
    "damage_type": "Physical",
    "name": "Nicole",
    "display_name": "Nicole",
    "variant_note": null,
    "text_source_id": 50013,
    "quality": 5,
    "quality_name": "UR",
    "army_type": 3,
    "army_name": "Backline Hero",
    "role_short": "Backline",
    "role_description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills.",
    "role_icon": "../assets/heroes/ui/role_3.webp",
    "camp_type": 2,
    "camp_name": "Assault",
    "faction_icon": "../assets/heroes/ui/faction_2.webp",
    "training_center": {
      "building_id": 5045,
      "building_name": "Assault Training Center",
      "level": 20
    },
    "base_stats": {
      "hp": 5933,
      "attack": 14705,
      "defense": 9080
    },
    "stat_ranks": {
      "peer_scope": "UR Backline",
      "peers": {
        "hp": {
          "rank": 6,
          "of": 9
        },
        "attack": {
          "rank": 4,
          "of": 9
        },
        "defense": {
          "rank": 6,
          "of": 9
        }
      },
      "all": {
        "hp": {
          "rank": 19,
          "of": 32
        },
        "attack": {
          "rank": 4,
          "of": 32
        },
        "defense": {
          "rank": 14,
          "of": 32
        }
      }
    },
    "level_curve_id": 2,
    "level_benefits": [
      {
        "source": 705,
        "type": 10012,
        "name": "Assault Hero ATK +",
        "value": 0.005
      }
    ],
    "max_level": 150,
    "image": "../assets/heroes/cards/50013.webp",
    "rarity_logo": "../assets/heroes/ui/rarity_5.webp",
    "camp_shield": "../assets/heroes/ui/camp_2.webp",
    "faction_ring": "../assets/heroes/ui/faction_ring_2.webp",
    "role_ring": "../assets/heroes/ui/role_ring_3.webp",
    "position": "back",
    "counters": "Tactical",
    "countered_by": "Warrior",
    "head": "../assets/heroes/heads/50013.webp",
    "head_sprite": "Icon_Hero_Niko",
    "story": null,
    "skills": [
      {
        "slot": 1,
        "group_id": 5001310,
        "type": 1,
        "type_name": "Auto Attack",
        "name": "Heavy Pulse Grenade Launcher",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 1.45,
        "cooldown_ms": 1350,
        "cooldown": "1.45s",
        "unlock": "Hero Lv. 1",
        "unlock_level": 1,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50013_1.webp",
        "icon_sprite": "skill_icon_common5",
        "gear_upgrades": [],
        "description": "Fires grenades at enemies, dealing damage equal to 413.66% ATK.",
        "description_in_client": true,
        "template": "Fires grenades at enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "59.6%",
              "1.45",
              "0%"
            ],
            "text": "Fires grenades at enemies, dealing damage equal to 59.6% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "77.48%",
              "1.45",
              "0%"
            ],
            "text": "Fires grenades at enemies, dealing damage equal to 77.48% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "113.56%",
              "1.45",
              "0%"
            ],
            "text": "Fires grenades at enemies, dealing damage equal to 113.56% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "166.76%",
              "1.45",
              "0%"
            ],
            "text": "Fires grenades at enemies, dealing damage equal to 166.76% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "267.33%",
              "1.45",
              "0%"
            ],
            "text": "Fires grenades at enemies, dealing damage equal to 267.33% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "413.66%",
              "1.45",
              "0%"
            ],
            "text": "Fires grenades at enemies, dealing damage equal to 413.66% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 2,
        "group_id": 5001320,
        "type": 2,
        "type_name": "Battle Skills",
        "name": "Fine Firepower Net",
        "name_in_client": true,
        "effect_type": "Physical DMG",
        "effect_type_source": "Physical DMG",
        "is_pve_only": false,
        "cooldown_s": 10,
        "cooldown_ms": 10000,
        "cooldown": "10s",
        "unlock": "Hero Lv. 5",
        "unlock_level": 5,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50013_2.webp",
        "icon_sprite": "Hero_Niko_skill_02",
        "gear_upgrades": [],
        "description": "Fires multiple grenades at all enemies, dealing damage equal to 715.95% ATK.",
        "description_in_client": true,
        "template": "Fires multiple grenades at all enemies, dealing damage equal to {0} ATK.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "100.7%",
              "10",
              "0%"
            ],
            "text": "Fires multiple grenades at all enemies, dealing damage equal to 100.7% ATK."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "130.91%",
              "10",
              "0%"
            ],
            "text": "Fires multiple grenades at all enemies, dealing damage equal to 130.91% ATK."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "192.95%",
              "10",
              "0%"
            ],
            "text": "Fires multiple grenades at all enemies, dealing damage equal to 192.95% ATK."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "284.9%",
              "10",
              "0%"
            ],
            "text": "Fires multiple grenades at all enemies, dealing damage equal to 284.9% ATK."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "460.28%",
              "10",
              "0%"
            ],
            "text": "Fires multiple grenades at all enemies, dealing damage equal to 460.28% ATK."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "715.95%",
              "10",
              "0%"
            ],
            "text": "Fires multiple grenades at all enemies, dealing damage equal to 715.95% ATK."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Deals {0}% more damage.",
            "args": [
              "35"
            ],
            "text": "Deals 35% more damage."
          },
          {
            "star": 2,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "75"
            ],
            "text": "Bonus damage is increased to 75%."
          },
          {
            "star": 3,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "130"
            ],
            "text": "Bonus damage is increased to 130%."
          },
          {
            "star": 4,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "190"
            ],
            "text": "Bonus damage is increased to 190%."
          },
          {
            "star": 5,
            "template": "Bonus damage is increased to {0}%.",
            "args": [
              "265"
            ],
            "text": "Bonus damage is increased to 265%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 3,
        "group_id": 5001330,
        "type": 3,
        "type_name": "Passive",
        "name": "Actuary",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 21",
        "unlock_level": 21,
        "unlock_star": 0,
        "icon": "../assets/heroes/skills/50013_3.webp",
        "icon_sprite": "skill_icon_common26",
        "gear_upgrades": [],
        "description": "During battle, own Physical DMG increases by 30.3%.",
        "description_in_client": true,
        "template": "During battle, own Physical DMG increases by {0}.",
        "by_star": [
          {
            "star": 0,
            "skill_level": 1,
            "args": [
              "9.5%",
              "0%"
            ],
            "text": "During battle, own Physical DMG increases by 9.5%."
          },
          {
            "star": 1,
            "skill_level": 1,
            "args": [
              "12.5%",
              "0%"
            ],
            "text": "During battle, own Physical DMG increases by 12.5%."
          },
          {
            "star": 2,
            "skill_level": 5,
            "args": [
              "16.3%",
              "0%"
            ],
            "text": "During battle, own Physical DMG increases by 16.3%."
          },
          {
            "star": 3,
            "skill_level": 10,
            "args": [
              "20.3%",
              "0%"
            ],
            "text": "During battle, own Physical DMG increases by 20.3%."
          },
          {
            "star": 4,
            "skill_level": 20,
            "args": [
              "25.3%",
              "0%"
            ],
            "text": "During battle, own Physical DMG increases by 25.3%."
          },
          {
            "star": 5,
            "skill_level": 30,
            "args": [
              "30.3%",
              "0%"
            ],
            "text": "During battle, own Physical DMG increases by 30.3%."
          }
        ],
        "star_upgrades": [
          {
            "star": 1,
            "template": "Increases Physical DMG by {0}%.",
            "args": [
              "3"
            ],
            "text": "Increases Physical DMG by 3%."
          },
          {
            "star": 2,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "6"
            ],
            "text": "Increases bonus effect to 6%."
          },
          {
            "star": 3,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "9"
            ],
            "text": "Increases bonus effect to 9%."
          },
          {
            "star": 4,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "12"
            ],
            "text": "Increases bonus effect to 12%."
          },
          {
            "star": 5,
            "template": "Increases bonus effect to {0}%.",
            "args": [
              "15"
            ],
            "text": "Increases bonus effect to 15%."
          }
        ],
        "keywords": []
      },
      {
        "slot": 4,
        "group_id": 5001340,
        "type": 4,
        "type_name": "Specialty",
        "name": "Doomsday Judgment",
        "name_in_client": true,
        "effect_type": null,
        "effect_type_source": null,
        "is_pve_only": false,
        "cooldown_s": 0.0,
        "cooldown_ms": 0,
        "cooldown": "Passive",
        "unlock": "Hero Lv. 31 · 4★",
        "unlock_level": 31,
        "unlock_star": 4,
        "icon": "../assets/heroes/skills/50013_4.webp",
        "icon_sprite": "skill_icon_common0",
        "gear_upgrades": [],
        "description": "Increases ATK, DEF, and HP by 20%. Increases Skill Cooldown Speed by 10%.",
        "description_in_client": true
      }
    ],
    "exclusive_gear": null,
    "insight": {
      "focus": "pvp",
      "position": "back",
      "tags": [
        "Hits all enemies",
        "Physical damage"
      ],
      "summary": "Assault grenadier whose firepower net hits every enemy, with a passive that boosts Physical damage.",
      "tips": [
        "Fine Firepower Net hits ALL enemies for up to 716% ATK, one of only three battle skills that hit the whole enemy squad (with Leah and Bekka).",
        "Actuary adds +30.3% Physical damage, so Katya's DEF shred pairs well with her."
      ]
    }
  }
];
const HEROES_META = {
  "sources": {
    "tables": "client 1.44.05 (catalog V202612221423): HeroInfo, HeroLevel, HeroStar, NewHeroSkill, HeroExclusive*; skill values, icons and squad rules from HeroSkillDes, HeroInfo, HeroCamp and HeroCampAttr of catalog V202612221423",
    "text": "lang_hero_en.json from client catalog V202612221423",
    "sprites": "UI_HeroSkill, UI_HeroIcon and UI_Hero sprite atlases from client catalog V202610032200"
  },
  "level_curves": {
    "1": [
      {
        "level": 1,
        "hp": 1163,
        "attack": 30,
        "defense": 6,
        "command": 52
      },
      {
        "level": 10,
        "hp": 3263,
        "attack": 98,
        "defense": 20,
        "command": 70
      },
      {
        "level": 20,
        "hp": 7134,
        "attack": 210,
        "defense": 42,
        "command": 90
      },
      {
        "level": 30,
        "hp": 14140,
        "attack": 396,
        "defense": 79,
        "command": 110
      },
      {
        "level": 40,
        "hp": 25357,
        "attack": 683,
        "defense": 137,
        "command": 130
      },
      {
        "level": 50,
        "hp": 41793,
        "attack": 1094,
        "defense": 219,
        "command": 150
      },
      {
        "level": 65,
        "hp": 77818,
        "attack": 1982,
        "defense": 396,
        "command": 180
      },
      {
        "level": 80,
        "hp": 129500,
        "attack": 3242,
        "defense": 648,
        "command": 210
      },
      {
        "level": 100,
        "hp": 229721,
        "attack": 5668,
        "defense": 1134,
        "command": 250
      },
      {
        "level": 120,
        "hp": 350195,
        "attack": 8576,
        "defense": 1715,
        "command": 290
      },
      {
        "level": 150,
        "hp": 537095,
        "attack": 13026,
        "defense": 2605,
        "command": 351
      },
      {
        "level": 175,
        "hp": 767891,
        "attack": 18521,
        "defense": 3704,
        "command": 400
      }
    ],
    "2": [
      {
        "level": 1,
        "hp": 1703,
        "attack": 43,
        "defense": 9,
        "command": 52
      },
      {
        "level": 10,
        "hp": 4478,
        "attack": 126,
        "defense": 25,
        "command": 70
      },
      {
        "level": 20,
        "hp": 9868,
        "attack": 275,
        "defense": 55,
        "command": 90
      },
      {
        "level": 30,
        "hp": 19960,
        "attack": 535,
        "defense": 107,
        "command": 110
      },
      {
        "level": 40,
        "hp": 36369,
        "attack": 945,
        "defense": 189,
        "command": 130
      },
      {
        "level": 50,
        "hp": 53081,
        "attack": 1363,
        "defense": 273,
        "command": 150
      },
      {
        "level": 65,
        "hp": 77818,
        "attack": 1982,
        "defense": 396,
        "command": 180
      },
      {
        "level": 80,
        "hp": 129500,
        "attack": 3242,
        "defense": 648,
        "command": 210
      },
      {
        "level": 100,
        "hp": 229721,
        "attack": 5668,
        "defense": 1134,
        "command": 250
      },
      {
        "level": 120,
        "hp": 350195,
        "attack": 8576,
        "defense": 1715,
        "command": 290
      },
      {
        "level": 150,
        "hp": 537095,
        "attack": 13026,
        "defense": 2605,
        "command": 351
      },
      {
        "level": 175,
        "hp": 767891,
        "attack": 18521,
        "defense": 3704,
        "command": 400
      }
    ]
  },
  "star_steps": [
    {
      "step": 0,
      "star": 0,
      "shards": 0,
      "hp": 0,
      "attack": 0,
      "defense": 0,
      "skill_cap": 1
    },
    {
      "step": 1,
      "star": 0,
      "shards": 5,
      "hp": 3977.99,
      "attack": 104.248,
      "defense": 20.85,
      "skill_cap": 1
    },
    {
      "step": 2,
      "star": 0,
      "shards": 5,
      "hp": 7955.98,
      "attack": 208.496,
      "defense": 41.7,
      "skill_cap": 1
    },
    {
      "step": 3,
      "star": 0,
      "shards": 5,
      "hp": 11933.97,
      "attack": 312.744,
      "defense": 62.55,
      "skill_cap": 1
    },
    {
      "step": 4,
      "star": 0,
      "shards": 5,
      "hp": 15911.96,
      "attack": 416.992,
      "defense": 83.4,
      "skill_cap": 1
    },
    {
      "step": 5,
      "star": 1,
      "shards": 5,
      "hp": 19889.95,
      "attack": 521.24,
      "defense": 104.25,
      "skill_cap": 1
    },
    {
      "step": 6,
      "star": 1,
      "shards": 10,
      "hp": 24762.44,
      "attack": 646.778,
      "defense": 129.36,
      "skill_cap": 1
    },
    {
      "step": 7,
      "star": 1,
      "shards": 10,
      "hp": 29634.93,
      "attack": 772.316,
      "defense": 154.47,
      "skill_cap": 1
    },
    {
      "step": 8,
      "star": 1,
      "shards": 10,
      "hp": 34507.42,
      "attack": 897.854,
      "defense": 179.58,
      "skill_cap": 1
    },
    {
      "step": 9,
      "star": 1,
      "shards": 10,
      "hp": 39379.91,
      "attack": 1023.392,
      "defense": 204.69,
      "skill_cap": 1
    },
    {
      "step": 10,
      "star": 2,
      "shards": 10,
      "hp": 44252.4,
      "attack": 1148.93,
      "defense": 229.8,
      "skill_cap": 5
    },
    {
      "step": 11,
      "star": 2,
      "shards": 20,
      "hp": 50019.38,
      "attack": 1295.768,
      "defense": 259.17,
      "skill_cap": 5
    },
    {
      "step": 12,
      "star": 2,
      "shards": 20,
      "hp": 55786.36,
      "attack": 1442.606,
      "defense": 288.54,
      "skill_cap": 5
    },
    {
      "step": 13,
      "star": 2,
      "shards": 20,
      "hp": 61553.34,
      "attack": 1589.444,
      "defense": 317.91,
      "skill_cap": 5
    },
    {
      "step": 14,
      "star": 2,
      "shards": 20,
      "hp": 67320.32,
      "attack": 1736.282,
      "defense": 347.28,
      "skill_cap": 5
    },
    {
      "step": 15,
      "star": 3,
      "shards": 20,
      "hp": 73087.3,
      "attack": 1883.12,
      "defense": 376.65,
      "skill_cap": 10
    },
    {
      "step": 16,
      "star": 3,
      "shards": 60,
      "hp": 80643.27,
      "attack": 2072.558,
      "defense": 414.54,
      "skill_cap": 10
    },
    {
      "step": 17,
      "star": 3,
      "shards": 60,
      "hp": 88199.24,
      "attack": 2261.996,
      "defense": 452.43,
      "skill_cap": 10
    },
    {
      "step": 18,
      "star": 3,
      "shards": 60,
      "hp": 95755.21,
      "attack": 2451.434,
      "defense": 490.32,
      "skill_cap": 10
    },
    {
      "step": 19,
      "star": 3,
      "shards": 60,
      "hp": 103311.18,
      "attack": 2640.872,
      "defense": 528.21,
      "skill_cap": 10
    },
    {
      "step": 20,
      "star": 4,
      "shards": 60,
      "hp": 110867.15,
      "attack": 2830.31,
      "defense": 566.1,
      "skill_cap": 20
    },
    {
      "step": 21,
      "star": 4,
      "shards": 100,
      "hp": 120212.12,
      "attack": 3062.338,
      "defense": 612.51,
      "skill_cap": 20
    },
    {
      "step": 22,
      "star": 4,
      "shards": 100,
      "hp": 129557.09,
      "attack": 3294.366,
      "defense": 658.92,
      "skill_cap": 20
    },
    {
      "step": 23,
      "star": 4,
      "shards": 100,
      "hp": 138902.06,
      "attack": 3526.394,
      "defense": 705.33,
      "skill_cap": 20
    },
    {
      "step": 24,
      "star": 4,
      "shards": 100,
      "hp": 148247.03,
      "attack": 3758.422,
      "defense": 751.74,
      "skill_cap": 20
    },
    {
      "step": 25,
      "star": 5,
      "shards": 100,
      "hp": 157592,
      "attack": 3990.45,
      "defense": 798.15,
      "skill_cap": 30
    }
  ],
  "skill_books": {
    "3": [
      730,
      3830,
      44930,
      176730,
      176730
    ],
    "4": [
      1000,
      4600,
      51200,
      199500,
      199500
    ],
    "5": [
      1600,
      6600,
      59100,
      226000,
      576000
    ]
  },
  "global_insights": [
    {
      "title": "Fill the squad with one faction",
      "body": "A squad has 5 heroes. Heroes from the same faction unlock a bonus to HP, ATK and DEF: 3 of one faction gives +5%, 3 plus 2 of another faction +10%, 4 of one faction +15%, and all 5 +20%."
    },
    {
      "title": "Know the counter triangle",
      "body": "Warrior beats Assault, Assault beats Tactical, Tactical beats Warrior. When your faction counters theirs, your heroes take 20% less damage from them. The game's battle report tells you whether your lineup counters the enemy or is countered."
    },
    {
      "title": "Tanks in front, damage in back",
      "body": "A squad has 2 front-row and 3 back-row slots. Frontline heroes have the HP and DEF to absorb hits, so the game tells you to put them in front. Backline heroes deal the damage from behind. Carter (Support) belongs in the back row."
    },
    {
      "title": "Many SSRs only shine against zombies",
      "body": "About half of the SSR heroes have skills that only work against monsters (\"damage to monsters\", \"damage from monsters\"). They are great for zombies, rallies and events but weak in PvP. Rachel, Logan and Celeste have boosts that work everywhere."
    },
    {
      "title": "DEF is a shield",
      "body": "The game describes DEF as a shield that absorbs most damage until it breaks. DEF buffs (Conan, Dirk) add shield; Katya breaks shields faster; damage-reduction passives (Arnold, Dirk, Vince, Virgilio) keep working after the shield is gone."
    },
    {
      "title": "Physical vs Radiation",
      "body": "There are two damage types. Radiation dealers: Monroe, Leah, Yana, Lucian, Silas, Celeste and Carter (plus Conan's and Jack's auto attacks). Everyone else deals Physical damage. Bekka and Virgilio cut Radiation damage; Arnold's Field Support only blocks Physical damage. A front line with both covers you either way."
    },
    {
      "title": "Exclusive weapons are huge",
      "body": "A level-30 exclusive weapon adds about 703k HP, 8.4k ATK, 4.2k DEF and 5% damage resistance to its hero. That is more HP than levelling the hero to 150. It also raises skill caps from 30 to 40. Upgrading it gives every hero up to +40k HP, +800 ATK and +200 DEF, so weapon shards help your whole roster."
    },
    {
      "title": "4★ unlocks a big stat talent",
      "body": "At Hero Lv. 31 and 4★ the 4th slot unlocks a permanent talent: UR heroes get Doomsday Judgment (+20% HP, ATK and DEF, +10% skill cooldown speed), SSR heroes get Wasteland Wanderer (+10%), and SR heroes Survival Expert (+5%). Pushing a hero to 4★ is one of the biggest single upgrades."
    },
    {
      "title": "Raise stars before skill books",
      "body": "Star level caps skill level: 1★ → Lv. 1, 2★ → 5, 3★ → 10, 4★ → 20, 5★ → 30. Stars also multiply skill damage (for example Monroe's sniper shot: 70% ATK at 0★, 486% at 5★). Books beyond the cap are wasted, so star a hero up first. Going from 0 to 5 stars takes 975 shards."
    },
    {
      "title": "UR heroes start faster",
      "body": "UR heroes get about 27–46% more HP, ATK and DEF from levels 1–50. From Lv. 65 every hero gains the same from levelling, and the hero's own base stats make the difference. Troop command rises from 52 at Lv. 1 to 351 at Lv. 150."
    },
    {
      "title": "SR gathering bonus is unverified",
      "body": "Client data lists a Soldier Load benefit for Jackson, Jamal and Hank, but its live gathering effect is unverified. Do not choose them for gathering on this basis."
    }
  ],
  "squad": {
    "size": 5,
    "front_slots": 2,
    "back_slots": 3,
    "lineup_bonus": [
      {
        "condition": "Deploy 3 Heroes of the same type.",
        "effect": "Hero HP, ATK, DEF +5% in battle.",
        "percent": 5,
        "pattern": [
          3
        ]
      },
      {
        "condition": "Deploy 3 Heroes of the same type and 2 of another type.",
        "effect": "Hero HP, ATK, DEF +10% in battle.",
        "percent": 10,
        "pattern": [
          3,
          2
        ]
      },
      {
        "condition": "Deploy 4 Heroes of the same type.",
        "effect": "Hero HP, ATK, DEF +15% in battle.",
        "percent": 15,
        "pattern": [
          4
        ]
      },
      {
        "condition": "Deploy 5 Heroes of the same type.",
        "effect": "Hero HP, ATK, DEF +20% in battle.",
        "percent": 20,
        "pattern": [
          5
        ]
      }
    ],
    "counters": [
      {
        "faction": "Warrior",
        "beats": "Assault",
        "faction_id": 3,
        "beats_id": 2
      },
      {
        "faction": "Assault",
        "beats": "Tactical",
        "faction_id": 2,
        "beats_id": 1
      },
      {
        "faction": "Tactical",
        "beats": "Warrior",
        "faction_id": 1,
        "beats_id": 3
      }
    ],
    "counter_reduction_percent": 20,
    "rules_text": {
      "faction_counter_guide": "Warrior heroes take 20% reduced damage from Assault heroes. Assault heroes take 20% reduced damage from Tactical heroes. Tactical heroes take 20% reduced damage from Warrior heroes.",
      "faction_counter_effect_description": "Faction suppression will reduce damage by 20%",
      "faq_report_contrast_hero_num": "Deploy Heroes: 1. Deploy up to 5 heroes per squad. 2. Deployed heroes activate faction bonuses. 3. Deployed heroes affect Soldier Morale. 4. Deploy all heroes to maximize squad power.",
      "faq_report_contrast_position": "Hero Classes: 1. Heroes have 3 classes: Defense, Attack, and Support. 2. Defense Heroes can take more damage. Place them in the front row to maximize their class effectiveness.",
      "city_popup_messages_text_18": "Heroes come in frontline and backline, corresponding to their optimal battle positions.",
      "loading_tips_09": "During battles, deploy Frontline Heroes in the front row to absorb damage",
      "same_faction_count_bonus_guide": "Deploy enough Heroes from the same faction, or from two different factions, to activate corresponding lineup bonuses.",
      "Equipment_Attribute_Description_4": "When faction counters trigger, the advantaged side takes reduced damage. This effect calculates independently. Hero Faction Counters are: Warrior counters Assault Assault counters Tactical Tactical counters Warrior Damage reduction effect has a base value of 20%"
    },
    "row_evidence": "Skill texts target 'the 2 front enemies' and 'the 3 back enemies' (Bekka, Celeste, Yana), so a squad is 2 front + 3 back."
  },
  "glossary": {
    "Alloy Armor": {
      "text": "Reduces the next auto attack damage taken. Stacks up to 3 times. Taking auto attack damage removes 1 stack.",
      "source": "exclusiveSkillDes_10007_link01",
      "kind": "keyword"
    },
    "Barrage Amplification": {
      "text": "Radiation damage increased by 3%. Stacks up to 15%",
      "source": "exclusiveSkillDes_30006_link01",
      "kind": "keyword"
    },
    "Radiation Charge": {
      "text": "Radiation damage increased by 3%, reduced by 1 stack with each basic attack",
      "source": "exclusiveSkillDes_50006_link01",
      "kind": "keyword"
    },
    "Tactical Surge": {
      "text": "Leah's Attack Speed increased by 20%, up to 100%, lasts 4s",
      "source": "exclusiveSkillDes_50006_link02",
      "kind": "keyword"
    },
    "Overload Charge": {
      "text": "Deals radiation damage equal to 3% of Yana's Attack per second, lasting 30s. Stacks up to 15 times",
      "source": "exclusiveSkillDes_50011_link01",
      "kind": "keyword"
    },
    "Treasure Tracking": {
      "text": "Defeating Metal Zombies, Food Zombies, Oil Zombies, and Zombie Elite Hordes increases Iron Mine, Food, and Oil yields",
      "source": "heroSkillDes_10006_3_link1",
      "kind": "keyword"
    },
    "Zombie Slayer": {
      "text": "Damage to Monsters and Rally Monsters +5%",
      "source": "heroSkillDes_10006_3_link2",
      "kind": "keyword"
    },
    "Stun": {
      "text": "While stunned, skills will fail to activate and immediately enter cooldown.",
      "source": "heroSkillDes_50007_2_link",
      "kind": "keyword"
    },
    "Guard": {
      "text": "Counterattacks the attacker with an auto attack each time you are hit, up to once per second.",
      "source": "heroSkillDes_50009_2_link",
      "kind": "keyword"
    },
    "Warrior Vanguard": {
      "text": "In battle, increases Life, Attack, and Defense of all allied Warrior Heroes by {0}%",
      "source": "exclusiveSkillName_Talent_1",
      "kind": "keyword"
    },
    "Tactical Mastery": {
      "text": "In battle, increases Life, Attack, and Defense of all allied Tactical Heroes by {0}%",
      "source": "exclusiveSkillName_Talent_2",
      "kind": "keyword"
    },
    "Assault Vanguard": {
      "text": "In battle, increase all Assault Heroes' HP, Attack, and Defense by {0}%",
      "source": "exclusiveSkillName_Talent_3",
      "kind": "keyword"
    },
    "Faction Boost": {
      "text": "Exclusive-weapon talent that raises HP, ATK and DEF of all allied heroes of the weapon's faction.",
      "source": "exclusiveSkillDes_Talent_1..3",
      "kind": "keyword"
    },
    "Radiation DMG": {
      "text": "Deals Radiation damage. Grants energy defense that reduces incoming Radiation damage.",
      "source": "hero_skillEffectType_Des_3/4",
      "kind": "term",
      "match": [
        "Radiation DMG",
        "Radiation damage"
      ]
    },
    "Physical DMG": {
      "text": "Deals physical damage. Grants physical defense that reduces incoming physical damage.",
      "source": "hero_skillEffectType_Des_1/2",
      "kind": "term",
      "match": [
        "Physical DMG",
        "Physical damage"
      ]
    },
    "DEF": {
      "text": "The hero's shield value can absorb most enemy damage; once broken, it becomes ineffective.",
      "source": "hero_Attr_Def_Des",
      "kind": "term",
      "match": [
        "DEF"
      ]
    },
    "ATK": {
      "text": "Base damage value when the hero uses their skill.",
      "source": "hero_Attr_Atk_Des",
      "kind": "term",
      "match": [
        "ATK"
      ]
    },
    "Front row": {
      "text": "Heroes come in frontline and backline, corresponding to their optimal battle positions. A squad has 2 front-row slots.",
      "source": "city_popup_messages_text_18",
      "kind": "term",
      "match": [
        "front-row",
        "front row",
        "front enemies"
      ]
    },
    "Back row": {
      "text": "The 3 rear slots of a squad, where Backline heroes deal damage from safety.",
      "source": "squad layout",
      "kind": "term",
      "match": [
        "back-row",
        "back row",
        "back enemies"
      ]
    },
    "Monsters": {
      "text": "Zombies and other PvE enemies (wild, rally and event monsters). Skills that mention monsters do nothing against players.",
      "source": "skill wording",
      "kind": "term",
      "match": [
        "monsters",
        "Monsters"
      ]
    }
  },
  "unreleased": [
    {
      "id": 10009,
      "name": "Travis",
      "story": "The Mech Emperor is the name given by the Mech Combat Alliance, undefeated in the arena and never revealing his true identity. This led people to believe he might actually be an AI controlling the mech. After the apocalypse, he appeared on the battlefield, using his signature moves from the arena to defeat enemy troops. His mystery only adds to his allure, now the dream of countless surviving girls. As long as he's not truly just an AI, they're willing.",
      "skills": [
        {
          "slot": 1,
          "name": "Iron Judgment",
          "description": "Launches an energy orb at enemies, dealing {0} ATK damage (CD: {1}s)",
          "icon": null
        },
        {
          "slot": 2,
          "name": "Meteorite",
          "description": "Launches a massive rocket punch at all enemies, dealing {0} ATK damage and has a {1}% chance to stun them for {2}s (CD: {3}s)",
          "icon": null
        },
        {
          "slot": 3,
          "name": "Heavy Echo",
          "description": "Increases shield by {0} and HP by {1}.",
          "icon": null
        }
      ]
    },
    {
      "id": 10010,
      "name": "Chen Yiwen",
      "story": "The dying quantum scientist Joaquin gently stroked his daughter Joelle's head in a pool of blood. Once the Abyssling broke down the lab door and killed the father and daughter, the city's living population would be reduced to zero. \"Dad said he's leaving.\" Sitting atop a pile of scrapped Abyssling mechs, Joelle told the astonished rescue team, \"I said I wanted to go with him, but he refused.\" Her voice was low and weak yet eerily calm, as if the destruction of the city by the Abyssling had nothing to do with her. She continued, \"I said, if you leave, I can't survive anyway... but he shook his head, looked at me, and smiled, saying he had a way.\" At this point, she turned to look at a scrapped device not far away. She fell silent, leaving the rescue team bewildered. After a moment of stalemate, a team member attempted to help the girl up, but his arm was struck by a blue-white glow, causing him to quickly withdraw. The rescue team was shocked, but the girl slowly stood up, saying, \"I'll go with you, but don't try to touch me again.\"",
      "skills": [
        {
          "slot": 1,
          "name": "Quantum Dad",
          "description": "Attacks enemies with a phantom, dealing {0} ATK damage (CD: {1}s)",
          "icon": "../assets/heroes/skills/10010_1.webp"
        },
        {
          "slot": 2,
          "name": "Father's Love",
          "description": "Uses a phantom to prioritize attacking back-row enemies, dealing {0} ATK damage and reducing their ATK by {1}% for {2}s (CD: {3}s)",
          "icon": "../assets/heroes/skills/10010_2.webp"
        },
        {
          "slot": 3,
          "name": "Don't touch my daughter",
          "description": "Increases shield by {0} and HP by {1}.",
          "icon": "../assets/heroes/skills/10010_3.webp"
        }
      ]
    },
    {
      "id": 20008,
      "name": "\"Pepper\" Harper",
      "story": "In the early stages of the Abyss War, the Abyssling had only fully mechanized units, even the zombified human army was controlled by parasitic machine helmets. It was the emergence of this entity that forced the Abyssling to develop genetic technology and deploy biochemical units on the battlefield. Without this, you would witness large swathes of the Abyssling's mechanical Troop either paralyzed or turning on each other, completely losing combat effectiveness. To the Abyssling's mechanical units, her hacking ability is as terrifying as a plague.",
      "skills": [
        {
          "slot": 1,
          "name": "Disruption Cannon",
          "description": "Attacks enemies with a laser cannon, dealing {0} ATK damage (CD: {1}s)",
          "icon": "../assets/heroes/skills/20008_1.webp"
        },
        {
          "slot": 2,
          "name": "Digital Apocalypse",
          "description": "Launches a simulated black hole to attack enemies, dealing {0} ATK damage to all enemies and increasing damage by {2}% to targets with less than {1}% HP (CD: {3}s)",
          "icon": "../assets/heroes/skills/20008_2.webp"
        },
        {
          "slot": 3,
          "name": "Ruthless Witch",
          "description": "Increases shield by {0} and HP by {1}.",
          "icon": "../assets/heroes/skills/20008_3.webp"
        }
      ]
    },
    {
      "id": 40004,
      "name": "Zoe",
      "story": "Evelyn, oh Evelyn! My creator! I offer you my fervent core, engraved with your name. My reactor emits the glow of your signature color, and my storage is filled with your visage. I sculpt my core in your likeness, tirelessly calculating how to love you. You need not acknowledge or respond to me. I will always watch you, captivated by the exquisite tapestry of the truth seeker.",
      "skills": [
        {
          "slot": 1,
          "name": "Black Mamba",
          "description": "Fires an energy beam at enemies, dealing {0} ATK damage (CD: {1}s)",
          "icon": "../assets/heroes/skills/40004_1.webp"
        },
        {
          "slot": 2,
          "name": "For Evelyn",
          "description": "Attacks all enemies with psychic energy, dealing {0} ATK damage and has a {1}% chance to disable their normal attacks for {2}s (CD: {3}s)",
          "icon": "../assets/heroes/skills/40004_2.webp"
        },
        {
          "slot": 3,
          "name": "Stand in the corner",
          "description": "Increases shield by {0} and HP by {1}.",
          "icon": "../assets/heroes/skills/40004_3.webp"
        }
      ]
    },
    {
      "id": 40011,
      "name": "Caleb",
      "story": "Former naval leader Gustaf was always gloomy, saying his dream was to become a great pirate, yet he couldn't plunder humans, a contradiction that seemed to make his dream unattainable. Now it's different; after his navy was defeated by the Abyss Empire, he fulfilled his dream. Commanding a pirate ship is much easier than leading a military fleet, and he quickly became the Abyssling's maritime nightmare. Humans are no match for the Abyssling on land, yet he remains elusive at sea, repeatedly thwarting reinforcements sent by the Abyss Empire to the mainland.",
      "skills": [
        {
          "slot": 1,
          "name": null,
          "description": null,
          "icon": "../assets/heroes/skills/40011_1.webp"
        },
        {
          "slot": 2,
          "name": null,
          "description": null,
          "icon": "../assets/heroes/skills/40011_2.webp"
        },
        {
          "slot": 3,
          "name": null,
          "description": null,
          "icon": "../assets/heroes/skills/40011_3.webp"
        }
      ]
    },
    {
      "id": 40012,
      "name": "Marcus",
      "story": "No one knows what the world looks like through his profound gaze. To him, it's the reality: both humans and Abysslings are terminally ill. It's the path he believes in: anything can be \"corrected\" through his thorough surgery. Cooperate with caution, but don't attempt to understand or get close to him. His unparalleled nano-medical skills are a disaster for the Abysslings when controlled. In uncontrollable aspects, try to avoid his talents... We can only be grateful that he currently stands with humanity.",
      "skills": [
        {
          "slot": 1,
          "name": "Deathbringer Bolt",
          "description": "Attacks enemies with a crossbow, dealing {0} ATK damage (CD: {1}s)",
          "icon": "../assets/heroes/skills/40012_1.webp"
        },
        {
          "slot": 2,
          "name": "Reaper's Passage",
          "description": "Crafts a hurricane to attack two random enemies on the field, dealing {0} ATK damage and having a {1}% chance to stun the enemy for {2}s (CD: {3}s)",
          "icon": "../assets/heroes/skills/40012_2.webp"
        },
        {
          "slot": 3,
          "name": "Silent to the End",
          "description": "Increases shield by {0} and HP by {1}.",
          "icon": "../assets/heroes/skills/40012_3.webp"
        }
      ]
    }
  ],
  "faction_icons": {
    "Tactical": {
      "shield": "../assets/heroes/ui/camp_1.webp",
      "ring": "../assets/heroes/ui/faction_ring_1.webp",
      "badge": "../assets/heroes/ui/badge_1.webp"
    },
    "Assault": {
      "shield": "../assets/heroes/ui/camp_2.webp",
      "ring": "../assets/heroes/ui/faction_ring_2.webp",
      "badge": "../assets/heroes/ui/badge_2.webp"
    },
    "Warrior": {
      "shield": "../assets/heroes/ui/camp_3.webp",
      "ring": "../assets/heroes/ui/faction_ring_3.webp",
      "badge": "../assets/heroes/ui/badge_3.webp"
    }
  },
  "role_icons": {
    "Frontline": {
      "tile": "../assets/heroes/ui/role_1.webp",
      "ring": "../assets/heroes/ui/role_ring_1.webp",
      "label": "Frontline Hero",
      "description": "Excels at absorbing enemy damage in the frontline, boasting formidable defense with significant HP and shield growth."
    },
    "Support": {
      "tile": "../assets/heroes/ui/role_2.webp",
      "ring": "../assets/heroes/ui/role_ring_2.webp",
      "label": "Support Hero",
      "description": "A well-rounded hero that excels at elevating team performance."
    },
    "Backline": {
      "tile": "../assets/heroes/ui/role_3.webp",
      "ring": "../assets/heroes/ui/role_ring_3.webp",
      "label": "Backline Hero",
      "description": "Excels at dealing damage from the backline, possessing powerful attack capabilities and skills."
    }
  },
  "about": "Plain-language reading of the datamined client data: hero tables from client 1.30.07, skill values and squad rules from the decrypted catalog V202610032200 tables, and English game text from the same catalog. Numbers quoted in tips are the client's displayed values at 5 stars and skill level 30 unless stated."
};
