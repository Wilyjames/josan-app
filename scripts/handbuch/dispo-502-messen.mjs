// ============================================================
//  WORTLAUT 502 · LA MESURE DU WOCHENPLAN AU TÉLÉPHONE, LA DISPO EN HAUT.
//
//    node scripts/handbuch/dispo-502-messen.mjs [--base http://localhost:5264]
//         [--breiten 375x812,412x915] [--out docs/AUTOPILOT/DISPO-502]
//
//  « Qui t a demander de mettre ceci en bas du plannung  dans la version
//  mobile? Ca doit etre en haut du tel » (le propriétaire, 08.10.2026, 10 h 45).
//  Une seule session de Chrome (l'écluse CHROME de la maison), l'app locale
//  par son harnais `?dev=dispo`, la première tuile de profil qui porte le
//  Wochenplan. À chaque largeur, clair puis sombre, facteur 3 :
//   · la capture du haut de la page (les dépliants repliés, avant la grille) ;
//   · la capture de la grille, la page défilée jusqu'à elle ;
//   · la hauteur à laquelle la grille commence (le haut de .wm, en px de
//     page), le haut et la hauteur de la rangée des dépliants, le nombre de
//     lignes, l'ordre des blocs tel que le DOM le rend.
//  Les chiffres vont dans messung.json ; le BERICHT les reprend.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { nimmWennFrei, gib } from "../v10/moteur/schleuse.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://localhost:5264");
const BREITEN = (arg("--breiten", "375x812,412x915")).split(",").map((s) => s.split("x").map(Number));
const OUT = resolve(ICI, "../..", arg("--out", "docs/AUTOPILOT/DISPO-502"));
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
mkdirSync(OUT, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const LADEN = /Wird geladen|Chargement|Loading/;

const MOI = `dispo-502-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
if (!j.genommen) { console.error("Écluse CHROME non obtenue : " + (j.grund || "occupée")); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

/** La mesure, dans la page. */
function messen() {
  const top = (e) => Math.round(e.getBoundingClientRect().top + scrollY);
  const raster = document.querySelector(".wm");
  const reihe = document.querySelector(".dispo-falten");
  const suche = document.querySelector(".fsearch");
  const werkzeug = document.querySelector(".plan-toolbar");
  const falten = [...document.querySelectorAll(".dispo-falten > .dispo-falte, .dispo-falten > .pa2-zeile")];
  const bloecke = [["werkzeug", werkzeug], ["dispo", reihe], ["suche", suche], ["plan", raster]]
    .filter(([, e]) => e).map(([k, e]) => ({ k, top: top(e) })).sort((a, b) => a.top - b.top).map((b) => b.k);
  return {
    breite: innerWidth, hoehe: innerHeight, seite: document.documentElement.scrollHeight,
    rasterTop: raster ? top(raster) : null,
    reiheTop: reihe ? top(reihe) : null,
    reiheHoehe: reihe ? Math.round(reihe.getBoundingClientRect().height) : null,
    sucheTop: suche ? top(suche) : null,
    falten: falten.length,
    faltenOffen: falten.filter((e) => e.matches("[open]") || e.querySelector(".pa2-koerper.pa2-auf")).length,
    zeilenHoehen: falten.map((e) => Math.round((e.querySelector(".dispo-falte-kopf") || e).getBoundingClientRect().height)),
    reihenfolge: bloecke,
    ekrane: raster ? +((top(raster)) / innerHeight).toFixed(2) : null,
  };
}

async function thema(page, th) {
  await page.evaluate((th) => {
    document.documentElement.dataset.theme = th;
    try { localStorage.setItem("josan-theme", th); } catch { /* le stockage est un confort */ }
  }, th);
  await warte(300);
}

async function bereit(page, sekunden = 20) {
  const t0 = Date.now();
  while (Date.now() - t0 < sekunden * 1000) {
    const ok = await page.evaluate((src) => {
      const c = document.querySelector(".content"); if (!c) return false;
      const t = c.textContent.replace(/\s+/g, " ").trim();
      return t.length > 0 && !new RegExp(src).test(t.slice(0, 400)) && !!document.querySelector(".wm");
    }, LADEN.source).catch(() => false);
    if (ok) return true;
    await warte(400);
  }
  return false;
}

const ergebnis = { erzeugtAm: new Date().toISOString(), base: BASE, quelle: "scripts/handbuch/dispo-502-messen.mjs", klausel: 502, vorher474: { rasterTop: 341, quelle: "docs/AUTOPILOT/RESPONSIVE-474/RELEVE.md" }, zeilen: [] };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"] });
try {
  for (const [bw, bh] of BREITEN) {
    const page = await browser.newPage();
    await page.setViewport({ width: bw, height: bh, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.waitForSelector(".pw-tile, .side-wechsel, [data-view]", { timeout: 120000 }).catch(() => {});
    await warte(1500);
    if (!(await page.$(".pw-tile"))) {
      const k = await page.$(".side-wechsel");
      if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); }
    }
    const tiles = await page.$$(".pw-tile");
    let profil = "(sans tuile)";
    for (const t of tiles) {
      const nom = await t.$eval(".pw-role", (e) => e.textContent.trim()).catch(() => "?");
      await t.evaluate((e) => e.click());
      await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
      await warte(800);
      const ok = await page.evaluate(() => { const b = document.querySelector('.side-grp-items [data-view="plan"]'); if (!b) return false; b.click(); return true; });
      if (ok) { profil = nom; break; }
      await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForSelector(".pw-tile", { timeout: 60000 }).catch(() => {});
      await warte(800);
    }
    await bereit(page, 25);
    await warte(2000);
    for (const th of ["light", "dark"]) {
      await thema(page, th);
      await page.evaluate(() => scrollTo(0, 0));
      await warte(400);
      const m = await page.evaluate(messen);
      const z = { profil, fenster: `${bw}x${bh}`, thema: th, ...m };
      ergebnis.zeilen.push(z);
      console.log(`${z.fenster} ${th.padEnd(5)} ordre ${z.reihenfolge.join(">")} rangee ${z.reiheTop}+${z.reiheHoehe} (${z.falten} lignes, ${z.faltenOffen} ouvertes) suche ${z.sucheTop} raster ${z.rasterTop} px = ${z.ekrane} ecran`);
      await page.screenshot({ path: join(OUT, `wochenplan-oben-${bw}x${bh}-${th}.png`) });
      if (z.rasterTop != null) {
        await page.evaluate((y) => scrollTo(0, Math.max(0, y - 8)), z.rasterTop);
        await warte(500);
        await page.screenshot({ path: join(OUT, `wochenplan-raster-${bw}x${bh}-${th}.png`) });
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
writeFileSync(resolve(OUT, "messung.json"), JSON.stringify(ergebnis, null, 1) + "\n");
console.log("écrit", resolve(OUT, "messung.json"));
