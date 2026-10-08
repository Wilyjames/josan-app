// ============================================================
//  WORTLAUT 455 LOTS E ET F, ET 469 · 08.10.2026 — MESURÉ AU NAVIGATEUR.
//
//    JOSAN_URL=http://localhost:5247 node scripts/handbuch/lot-ef-455-messen.mjs
//
//  Une seule session de Chrome sans tête, démo locale (?dev=dispo), tuile
//  Administrator, Wochenplan, à 1280 x 900 puis 375 x 812. AUCUN cliché : on
//  mesure le DOM (les noms de la démo ne quittent pas la machine).
//
//  CE QUI SE MESURE : 469, la hauteur de chaque case d'une ligne (toutes
//  égales, case vide comprise), la carte la plus chargée qui défile en dedans
//  (scrollHeight > clientHeight), aucun débordement horizontal de la page ;
//  lot E, les flèches de ligne, « bis <jour> » sur une Nacht ; lot F, les
//  ancres du Planungsassistent et de l'onglet Einstellungen, le Zwilling.
// ============================================================
import puppeteer from "puppeteer-core";
import process from "node:process";
import { demo, klick, da, ansicht } from "./revue-premium-30-09.mjs";

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BREITEN = [{ w: 1280, h: 900, name: "buero" }, { w: 375, h: 812, name: "telefon" }];

async function wochenplan(page) {
  return page.evaluate(() => {
    const zellen = [...document.querySelectorAll(".wm-linien .wm-linie:not(.wm-linie-neu) .wm-zelle")];
    const hoehen = [...new Set(zellen.map((z) => Math.round(z.getBoundingClientRect().height)))];
    const crews = [...document.querySelectorAll(".wm-linien .wm-linie:not(.wm-linie-neu) .wm-crew")];
    const maxPers = crews.reduce((m, c) => Math.max(m, c.querySelectorAll(".wm-crow").length), 0);
    const minPers = crews.reduce((m, c) => Math.min(m, c.querySelectorAll(".wm-crow").length), 99);
    const scrollend = crews.filter((c) => c.scrollHeight > c.clientHeight + 1).length;
    const karten = [...document.querySelectorAll(".wm-linien .wm-card")];
    const ueberKarte = karten.filter((k) => k.scrollHeight > k.clientHeight + 1).length;
    return {
      zellen: zellen.length, hoehen, crews: crews.length, maxPers, minPers, scrollend, ueberKarte,
      hscroll: document.documentElement.scrollWidth > innerWidth,
      pfeile: document.querySelectorAll('[data-anker="wochenplan.zeile-hoch"]').length,
      bis: document.querySelectorAll('[data-anker="wochenplan.bis-folgetag"]').length,
      zwilling: !!document.querySelector('[data-anker="planung.zwilling"], [data-anker="planung.zwilling-an"]'),
    };
  });
}

async function anker(page, liste) {
  return page.evaluate((liste) => Object.fromEntries(liste.map((a) => [a, document.querySelectorAll(`[data-anker="${a}"]`).length])), liste);
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--disable-gpu"] });
try {
  const page = await browser.newPage();
  for (const b of BREITEN) {
    await page.setViewport({ width: b.w, height: b.h });
    await demo(page);
    if (!(await ansicht(page, "plan"))) { await page.goto(process.env.JOSAN_URL + "/plan?dev=dispo", { waitUntil: "networkidle2" }); await sleep(2500); }
    await da(page, '[data-anker="wochenplan.raster"]', 20000);
    await sleep(1200);
    const r = { breite: b.name, ...(await wochenplan(page)) };
    // Une équipe LONGUE, dans le DOM seulement (aucune donnée écrite) : la
    // carte la plus chargée reçoit douze rangées de plus. La case garde sa
    // hauteur, l'équipe défile en dedans, la page ne déborde pas.
    r.lang = await page.evaluate(() => {
      const crews = [...document.querySelectorAll(".wm-linien .wm-linie:not(.wm-linie-neu) .wm-crew")];
      const c = crews.sort((a, b) => b.querySelectorAll(".wm-crow").length - a.querySelectorAll(".wm-crow").length)[0];
      if (!c) return null;
      const zelle = c.closest(".wm-zelle");
      const vor = Math.round(zelle.getBoundingClientRect().height);
      const reihe = c.querySelector(".wm-crow");
      const rh = reihe ? Math.round(reihe.getBoundingClientRect().height) : null;
      const sichtbar = rh ? Math.floor(c.clientHeight / rh) : null;
      for (let i = 0; i < 12 && reihe; i++) c.appendChild(reihe.cloneNode(true));
      const nach = Math.round(zelle.getBoundingClientRect().height);
      const out = { vor, nach, crewClient: c.clientHeight, crewScroll: c.scrollHeight, reiheHoehe: rh, sichtbar,
        overscroll: getComputedStyle(c).overscrollBehaviorY, hscroll: document.documentElement.scrollWidth > innerWidth };
      for (let i = 0; i < 12; i++) c.lastChild.remove();
      return out;
    });
    // Le Planungsassistent : « Woche vorschlagen », puis les onglets.
    await klick(page, { anker: "planung.tiroir-oeffnen" }); await sleep(400);
    await klick(page, { anker: "planung.reiter-vorschlag" }); await sleep(300);
    r.vorschlag = await anker(page, ["planung.tag-vorschlagen"]);
    await klick(page, { anker: "planung.reiter-zutun" }); await sleep(300);
    r.zutun = await anker(page, ["planung.schicht-vorschlagen", "planung.baustelle-vorschlagen"]);
    await klick(page, { anker: "planung.reiter-einstellungen" }); await sleep(300);
    await klick(page, { anker: "planung.verantwortung-lesen" }); await sleep(600);
    r.einstellungen = await anker(page, ["planung.reihenfolge", "planung.matrix", "planung.matrix-paare", "planung.verantwortung", "planung.verantwortung-zeile"]);
    r.einstellungenText = await page.evaluate(() => { const e = document.querySelector('[data-anker="planung.matrix-paare"]'); return e ? e.innerText.replace(/\d+/g, "#") : null; });
    r.hscrollPanel = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await klick(page, { anker: "planung.tiroir-schliessen" });
    console.log(JSON.stringify(r));
  }
} finally {
  await browser.close();
}
