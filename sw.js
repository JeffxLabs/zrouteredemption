const CACHE = "zroute-planner-v51";
const ASSETS = ["./","./index.html","./base/","./base/index.html","./i18n.js","./assets/app.css","./assets/app.js","./assets/buildings/icons.js","./assets/buildings/1001.webp","./assets/buildings/1002.webp","./assets/buildings/1004.webp","./assets/buildings/1006.webp","./assets/buildings/1007.webp","./assets/buildings/1010.webp","./assets/buildings/1016.webp","./assets/buildings/1017.webp","./assets/buildings/1019.webp","./assets/buildings/1020.webp","./assets/buildings/1027.webp","./assets/buildings/5006.webp","./assets/buildings/5013.webp","./assets/buildings/5031.webp","./assets/buildings/5042.webp","./assets/buildings/5043.webp","./assets/buildings/5044.webp","./assets/buildings/5045.webp","./assets/buildings/5046.webp","./assets/ui/food.webp","./assets/ui/metal.webp","./assets/ui/oil.webp","./manifest.webmanifest","./icon.svg","./data/progression.json","./data/resources.json","./fighter/","./fighter/index.html","./fighter/fighter.js?v=24","./fighter/fighter_model.js","./data/fighter.json","./assets/fighter/Icon_Item_drone01.webp","./assets/fighter/Icon_Item_drone02.webp","./assets/fighter/Icon_Item_drone03.webp","./assets/fighter/Icon_Item_drone04.webp","./assets/fighter/Icon_Item_drone05.webp","./assets/fighter/Icon_Item_drone06.webp","./assets/fighter/Icon_Item_drone07.webp","./assets/fighter/Icon_Item_drone08.webp","./assets/fighter/Icon_Item_drone09.webp","./assets/fighter/Icon_Item_drone10.webp","./assets/fighter/Icon_Item_drone11.webp","./assets/fighter/Icon_Item_drone12.webp","./assets/fighter/Icon_Item_drone13.webp","./assets/fighter/Icon_Item_drone14.webp","./assets/fighter/Icon_Item_drone15.webp","./assets/fighter/Icon_Item_drone16.webp","./assets/fighter/Icon_Item_drone17.webp","./assets/fighter/Icon_Item_drone18.webp","./assets/fighter/Icon_Item_drone19.webp","./assets/fighter/Icon_Item_drone20.webp","./assets/fighter/Icon_Item_drone21.webp","./assets/fighter/Icon_Item_drone22.webp","./assets/fighter/Icon_Item_drone23.webp","./assets/fighter/Icon_Item_drone24.webp","./assets/fighter/Icon_Item_drone25.webp","./assets/fighter/Icon_Item_drone26.webp","./assets/fighter/Icon_Item_drone27.webp","./assets/fighter/Icon_Item_drone28.webp","./assets/fighter/Icon_Item_drone29.webp","./assets/fighter/Icon_Item_drone30.webp","./assets/fighter/Icon_Item_drone31.webp","./assets/fighter/Icon_Item_drone32.webp","./assets/fighter/Icon_uav_armor_lv1.webp","./assets/fighter/Icon_uav_armor_lv2.webp","./assets/fighter/Icon_uav_armor_lv3.webp","./assets/fighter/Icon_uav_armor_lv4.webp","./assets/fighter/Icon_uav_battery_lv1.webp","./assets/fighter/Icon_uav_battery_lv2.webp","./assets/fighter/Icon_uav_battery_lv3.webp","./assets/fighter/Icon_uav_battery_lv4.webp","./assets/fighter/Icon_uav_missile_lv1.webp","./assets/fighter/Icon_uav_missile_lv2.webp","./assets/fighter/Icon_uav_missile_lv3.webp","./assets/fighter/Icon_uav_missile_lv4.webp","./assets/fighter/Icon_uav_radar_lv1.webp","./assets/fighter/Icon_uav_radar_lv2.webp","./assets/fighter/Icon_uav_radar_lv3.webp","./assets/fighter/Icon_uav_radar_lv4.webp","./assets/fighter/Icon_uav_thermal_lv1.webp","./assets/fighter/Icon_uav_thermal_lv2.webp","./assets/fighter/Icon_uav_thermal_lv3.webp","./assets/fighter/Icon_uav_thermal_lv4.webp","./assets/fighter/Icon_uav_turbine_lv1.webp","./assets/fighter/Icon_uav_turbine_lv2.webp","./assets/fighter/Icon_uav_turbine_lv3.webp","./assets/fighter/Icon_uav_turbine_lv4.webp","./assets/fighter/UVA_icon_skin_01.webp","./assets/fighter/icon_item_drone_data.webp","./assets/fighter/icon_item_drone_part.webp","./season-1/","./season-1/index.html","./season-1/skills/","./season-1/skills/index.html","./assets/season-1/guide.css","./assets/season-1/activities/warmup-virus.webp","./assets/season-1/activities/gamma-terminator.webp","./assets/season-1/activities/alliance-loot.webp","./assets/season-1/radiated-land.webp","./assets/season-1/engineer.webp","./assets/season-1/war-leader.webp","./assets/season-1/season-buildings.webp","./assets/season-1/virus.webp","./assets/season-1/expedition.webp","./assets/season-1/skills.js","./assets/season-1/icons/1101.webp","./assets/season-1/icons/1102.webp","./assets/season-1/icons/1103.webp","./assets/season-1/icons/1104.webp","./assets/season-1/icons/1105.webp","./assets/season-1/icons/1106.webp","./assets/season-1/icons/1107.webp","./assets/season-1/icons/1108.webp","./assets/season-1/icons/1109.webp","./assets/season-1/icons/1110.webp","./assets/season-1/icons/1111.webp","./assets/season-1/icons/1112.webp","./assets/season-1/icons/1113.webp","./assets/season-1/icons/1114.webp","./assets/season-1/icons/1115.webp","./assets/season-1/icons/1116.webp","./assets/season-1/icons/1117.webp","./assets/season-1/icons/1118.webp","./assets/season-1/icons/1201.webp","./assets/season-1/icons/1202.webp","./assets/season-1/icons/1203.webp","./assets/season-1/icons/1204.webp","./assets/season-1/icons/1205.webp","./assets/season-1/icons/1206.webp","./assets/season-1/icons/1207.webp","./assets/season-1/icons/1208.webp","./assets/season-1/icons/1209.webp","./assets/season-1/icons/2101.webp","./assets/season-1/icons/2102.webp","./assets/season-1/icons/2103.webp","./assets/season-1/icons/2104.webp","./assets/season-1/icons/2105.webp","./assets/season-1/icons/2106.webp","./assets/season-1/icons/2107.webp","./assets/season-1/icons/2108.webp","./assets/season-1/icons/2109.webp","./assets/season-1/icons/2110.webp","./assets/season-1/icons/2111.webp","./assets/season-1/icons/2112.webp","./assets/season-1/icons/2113.webp","./assets/season-1/icons/2114.webp","./assets/season-1/icons/2115.webp","./assets/season-1/icons/2116.webp","./assets/season-1/icons/2117.webp","./assets/season-1/icons/2118.webp","./assets/season-1/icons/class-engineer.webp","./assets/season-1/icons/class-exp.webp","./assets/season-1/icons/class-reset.webp","./assets/season-1/icons/class-shared.webp","./assets/season-1/icons/class-war-leader.webp","./assets/season-1/icons/promotion-medal.webp","./assets/season-1/icons/resistance.webp","./assets/season-1/icons/skill-point.webp","./assets/season-1/icons/skill-reset.webp","./assets/heroes/heads/30003.webp","./assets/heroes/heads/31003.webp","./assets/heroes/heads/30006.webp","./assets/heroes/heads/50006.webp","./assets/heroes/heads/50011.webp","./assets/heroes/ui/weapon_30006.webp","./assets/heroes/ui/weapon_50006.webp","./assets/heroes/ui/weapon_50011.webp","./assets/season-1/field-guide/assault-base.webp","./assets/season-1/field-guide/class-hall.webp","./assets/season-1/field-guide/emergency-center.webp","./assets/season-1/field-guide/radiation-shelter.webp","./assets/season-1/field-guide/refinery.webp","./assets/season-1/field-guide/tactical-base.webp","./assets/season-1/field-guide/unit-type-base.webp","./assets/season-1/field-guide/virus-lab.webp","./assets/season-1/field-guide/warrior-base.webp","./assets/season-1/field-guide/weapon-leah.webp","./assets/season-1/field-guide/weapon-monroe.webp","./assets/season-1/field-guide/weapon-yana.webp","./assets/season-1/field-guide/world-geographic.webp","./i18n/season-1.js","./assets/season-1/localize.js","./assets/app.css?v=26","./assets/app.js?v=26","./i18n.js?v=26","./i18n/home.js?v=26","./assets/season-1/home-banner.webp","./assets/editorial.css","./assets/fonts/noto-sans-thai.woff2","./assets/fonts/lora-latin.woff2","./assets/fonts/lora-latin-ext.woff2","./assets/fonts/lora-cyrillic.woff2"];
ASSETS.push(
  "./season-2/",
  "./season-2/index.html",
  "./gear/",
  "./gear/index.html",
  "./gear/planner.mjs",
  "./gear/model.mjs",
  "./gear/art-picker.mjs",
  "./gear/art-picker.css",
  "./gear/squad.html",
  "./gear/squad.css",
  "./gear/squad.mjs",
  "./gear/allocation.mjs",
  "./assets/field-tools.css",
  "./assets/field-offline.js",
  "./assets/season-2/heat-loop.svg",
  "./assets/season-2/birth-grid.svg",
  "./data/gear-guide.json",
  "./data/equipment.json",
  "./assets/heroes/cards/30001.webp",
  "./assets/season-2/titanium.webp",
  "./assets/season-2/class-exp.webp",
  "./assets/season-2/class-points.webp",
  "./assets/gear/100201.webp",
  "./assets/gear/100202.webp",
  "./assets/gear/100203.webp",
  "./assets/gear/100204.webp",
  "./assets/gear/100301.webp",
  "./assets/gear/100302.webp",
  "./assets/gear/100303.webp",
  "./assets/gear/100304.webp",
  "./assets/gear/100401.webp",
  "./assets/gear/100402.webp",
  "./assets/gear/100403.webp",
  "./assets/gear/100404.webp",
  "./assets/gear/100501.webp",
  "./assets/gear/100502.webp",
  "./assets/gear/100503.webp",
  "./assets/gear/100504.webp",
  "./assets/gear/item_equipment_equipmentDrawing_mythology.webp",
  "./assets/gear/item_equipment_enhanceStone.webp",
  "./assets/gear/item_equip_produce_materials_03.webp",
  "./assets/gear/item_equipment_equipmentDrawing_legendary.webp",
  "./assets/gear/item_equip_produce_materials_04.webp",
  "./assets/gear/item_equip_produce_materials_05.webp",
  "./assets/season-2/recon.webp",
  "./assets/season-2/crisis.webp",
  "./assets/season-2/geographic-s2.webp",
  "./assets/season-2/excavation.webp",
  "./assets/heroes/heads/10005.webp",
  "./assets/heroes/heads/10006.webp",
  "./assets/heroes/heads/10007.webp",
  "./assets/heroes/heads/10008.webp",
  "./assets/heroes/heads/20005.webp",
  "./assets/heroes/heads/20006.webp",
  "./assets/heroes/heads/20009.webp",
  "./assets/heroes/heads/30001.webp",
  "./assets/heroes/heads/30004.webp",
  "./assets/heroes/heads/30005.webp",
  "./assets/heroes/heads/30007.webp",
  "./assets/heroes/heads/30011.webp",
  "./assets/heroes/heads/40001.webp",
  "./assets/heroes/heads/40002.webp",
  "./assets/heroes/heads/40010.webp",
  "./assets/heroes/heads/50001.webp",
  "./assets/heroes/heads/50002.webp",
  "./assets/heroes/heads/50003.webp",
  "./assets/heroes/heads/50004.webp",
  "./assets/heroes/heads/50005.webp",
  "./assets/heroes/heads/50007.webp",
  "./assets/heroes/heads/50008.webp",
  "./assets/heroes/heads/50009.webp",
  "./assets/heroes/heads/50010.webp",
  "./assets/heroes/heads/50012.webp",
  "./assets/heroes/heads/50013.webp",
  "./data/season_tables.json",
  "./data/survivors.json",
  "./data/exclusive_honor.json",
  "./data/base_systems.json",
  "./data/alliance_systems.json",
  "./data/world_systems.json",
  "./gear/exclusive.html",
  "./gear/exclusive_model.mjs",
  "./gear/exclusive.mjs",
  "./survivors/",
  "./survivors/index.html",
  "./survivors/model.mjs",
  "./survivors/survivors.mjs",
  "./troops/",
  "./troops/index.html",
  "./troops/model.mjs",
  "./troops/troops.mjs",
  "./alliance/",
  "./alliance/index.html",
  "./alliance/model.mjs",
  "./alliance/alliance.mjs",
  "./world/",
  "./world/index.html",
  "./world/model.mjs",
  "./world/world.mjs",
  "./events/",
  "./events/index.html",
  "./events/model.mjs",
  "./events/events.mjs",
  "./data/events_shops.json",
  "./pve/",
  "./pve/index.html",
  "./pve/model.mjs",
  "./pve/pve.mjs",
  "./data/pve_systems.json",
  "./assets/pve/Pic_zombie_01.webp",
  "./codex/",
  "./codex/index.html",
  "./codex/model.mjs",
  "./codex/codex.mjs",
  "./data/codex_systems.json",
  "./data/hero_outfits.json",
  "./data/world_matchmaking.json",
  "./assets/world/city-warfare.webp",
  "./assets/world/radar-banner.webp",
  "./assets/heroes/outfits/arnold_skin01.webp",
  "./assets/heroes/outfits/arnold_weapons.webp",
  "./assets/heroes/outfits/bekka_weapons.webp",
  "./assets/heroes/outfits/leah_weapons.webp",
  "./assets/heroes/outfits/monroe_skin01.webp",
  "./assets/heroes/outfits/monroe_weapons.webp",
  "./assets/heroes/outfits/victor_weapons.webp",
  "./assets/heroes/outfits/yana_weapons.webp",
  "./assets/survivors/Pic_WorkerHalf_01.webp",
  "./assets/survivors/Pic_WorkerHalf_02.webp",
  "./assets/survivors/Pic_WorkerHalf_03.webp",
  "./assets/survivors/Pic_WorkerHalf_04.webp",
  "./assets/survivors/Pic_WorkerHalf_05.webp",
  "./assets/survivors/Pic_WorkerHalf_06.webp",
  "./assets/survivors/Pic_WorkerHalf_07.webp",
  "./assets/survivors/Pic_WorkerHalf_08.webp",
  "./assets/survivors/Pic_WorkerHalf_09.webp",
  "./assets/survivors/Pic_WorkerHalf_10.webp",
  "./assets/survivors/Pic_WorkerHalf_11.webp",
  "./assets/survivors/Pic_WorkerHalf_12.webp",
  "./assets/survivors/Pic_WorkerHalf_13.webp",
  "./assets/survivors/Pic_WorkerHalf_14.webp",
  "./assets/survivors/Pic_WorkerHalf_15.webp",
  "./assets/survivors/Pic_WorkerHalf_16.webp",
  "./assets/survivors/Pic_WorkerHalf_17.webp",
  "./assets/survivors/Pic_WorkerHalf_19.webp",
  "./assets/survivors/Pic_WorkerHalf_20.webp",
  "./assets/survivors/Pic_WorkerHalf_21.webp",
  "./assets/survivors/Pic_WorkerHalf_22.webp",
  "./assets/survivors/Pic_WorkerHalf_23.webp",
  "./assets/survivors/Pic_WorkerHalf_24.webp",
  "./assets/survivors/Pic_WorkerHalf_25.webp",
  "./assets/survivors/Pic_WorkerHalf_26.webp",
  "./assets/survivors/Pic_WorkerHalf_27.webp",
  "./assets/survivors/Pic_WorkerHalf_28.webp",
  "./assets/survivors/Pic_WorkerHalf_29.webp",
  "./assets/survivors/Pic_WorkerHalf_30.webp",
  "./assets/survivors/Pic_WorkerHalf_31.webp",
  "./assets/survivors/Pic_WorkerHalf_32.webp",
  "./assets/survivors/Pic_WorkerHalf_34.webp",
  "./assets/survivors/Pic_WorkerHalf_35.webp",
  "./assets/survivors/Pic_WorkerHalf_36.webp",
  "./assets/survivors/Pic_WorkerHalf_37.webp",
  "./assets/survivors/Pic_WorkerHalf_38.webp",
  "./assets/survivors/Pic_WorkerHalf_39.webp",
  "./assets/survivors/Pic_WorkerHalf_41.webp",
  "./assets/survivors/Pic_WorkerHalf_56.webp",
  "./svs/",
  "./svs/index.html",
  "./svs/model.mjs",
  "./svs/svs.mjs",
  "./data/svs_events.json",
  "./data/item_icons.json",
  "./assets/tool-kit.mjs",
  "./assets/svs/volcano-explosion.webp",
  "./assets/troops/T10.webp",
  "./assets/events/black-market-key.webp",
  "./assets/profile-store.mjs",
  "./assets/field-i18n.mjs",
  "./assets/site-shell.css",
  "./assets/site-shell.mjs",
  "./data/deep_systems.json",
  "./data/world_maps.json",
  "./data/search_index.json",
  "./data/i18n_field/fr.json",
  "./data/i18n_field/ru.json",
  "./data/i18n_field/tr.json",
  "./data/i18n_field/pl.json",
  "./data/i18n_field/es.json",
  "./data/i18n_field/pt.json",
  "./data/i18n_field/de.json",
  "./data/i18n_field/ko.json",
  "./data/i18n_field/ja.json",
  "./data/i18n_field/zh.json",
  "./data/i18n_field/th.json"
);
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil((async () => {
  const old = (await caches.keys()).filter(key => key.startsWith("zroute-planner-") && key !== CACHE);
  await Promise.all(old.map(key => caches.delete(key)));
  await self.clients.claim();
})()));
// Pages, scripts, styles and data are network-first so a deploy never pairs a
// fresh page with stale code (e.g. research backup links failing until a refresh).
// The cache is only an offline fallback for them. Immutable artwork stays cache-first.
const CACHE_FIRST = /\.(?:webp|png|jpe?g|gif|svg|ico|woff2?)$/i;
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode !== "navigate" && CACHE_FIRST.test(url.pathname)) {
      const hit = await cache.match(event.request);
      if (hit) return hit;
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    }
    try {
      const response = await fetch(event.request, {cache: "no-cache"});
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      let cached = await cache.match(event.request);
      if (!cached && event.request.mode === "navigate") {
        // Season 1 uses client-side locale queries over the same static pages.
        for (const page of ["./season-1/", "./season-1/skills/", "./season-2/", "./gear/", "./gear/squad.html", "./gear/exclusive.html", "./survivors/", "./troops/", "./alliance/", "./world/", "./events/", "./pve/", "./codex/", "./svs/"]) {
          const route = new URL(page, self.registration.scope);
          if (url.pathname === route.pathname || url.pathname === route.pathname + "index.html") {
            cached = await cache.match(route.href);
            break;
          }
        }
        cached ||= await cache.match("./index.html");
      }
      if (cached) return cached;
      throw error;
    }
  })());
});
