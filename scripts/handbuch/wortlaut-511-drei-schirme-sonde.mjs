//  Wortlaut 511, la preuve sur TROIS AUTRES ECRANS : la feuille de la liste
//  de la maison (JosanWahl) vit desormais dans le corps du document ; ce
//  qui change pour une liste change pour toutes. Trois listes loin de la
//  LNW-Vorbereitung, a la souris (1280 x 900), au clavier et au doigt
//  (390 x 844) : la langue de la tete du Mitarbeiter, la Wirkung de la
//  Kosten-Zuordnung (Statistik), la personne du Planungsassistent.
//
//  Lancement : node scripts/handbuch/wortlaut-511-drei-schirme-sonde.mjs
//    [--base http://127.0.0.1:5275] [--phase apres]
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { nimmWennFrei, gib } from "../v10/moteur/schleuse.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://127.0.0.1:5275");
const PHASE = arg("--phase", "apres");
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/LN-511");
mkdirSync(OUT, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const demoMid = (() => { try { const m = readFileSync(resolve(ICI, "../../src/lib/demoData.js"), "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; } catch { return ""; } })();

const MOI = `wortlaut-511-drei-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
if (!j.genommen) { console.error("Écluse CHROME non obtenue : " + (j.grund || "occupée")); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

const ergebnis = { erzeugtAm: new Date().toISOString(), phase: PHASE, base: BASE, klausel: 511,
  quelle: "scripts/handbuch/wortlaut-511-drei-schirme-sonde.mjs", schirme: [] };
const log = (...a) => console.log(...a.map((x) => (typeof x === "string" ? x : JSON.stringify(x).slice(0, 700))));

/** Dans la page : l etat d une liste, cherchee par le selecteur de son bouton. */
const LESEN = (sel) => {
  // Le premier bouton VISIBLE du selecteur : au telephone, la liste de la
  // langue de la barre du haut est masquee et celle du tiroir prend le relais.
  const w = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().width > 0) || null;
  if (!w) return { da: false };
  const id = w.getAttribute("aria-controls");
  const blatt = id ? document.getElementById(id) : null;
  const zeilen = blatt ? [...blatt.querySelectorAll(".jw-zeile")].map((z) => {
    const r = z.getBoundingClientRect();
    const mitte = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { text: (z.querySelector(".jw-zeile-t") || z).textContent.trim(), disabled: z.disabled, an: z.classList.contains("jw-an"),
      rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      trifft: mitte && mitte.closest(".jw-zeile") === z };
  }) : null;
  const r = w.getBoundingClientRect();
  return { da: true, disabled: w.disabled, expanded: w.getAttribute("aria-expanded"),
    wert: (w.querySelector(".jw-wert") || w).textContent.trim(),
    knopfRect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
    blattOffen: !!blatt, blattImBody: !!blatt && blatt.parentElement === document.body,
    blattStyle: blatt ? (() => { const s = getComputedStyle(blatt); const b = blatt.getBoundingClientRect(); return { position: s.position, zIndex: s.zIndex, rect: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] }; })() : null,
    zeilen };
};

async function tuile(page, muster) {
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 120000 }).catch(() => {});
  await warte(1200);
  const tiles = await page.$$eval(".pw-tile", (a) => a.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
  const idx = tiles.findIndex((t) => muster.test(t));
  if (idx >= 0) { const ts = await page.$$(".pw-tile"); await ts[idx].evaluate((e) => e.click()); }
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await warte(1000);
  return idx;
}
async function vue(page, id) {
  const ok = await page.evaluate((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (!b) return false; b.click(); return true; }, id);
  await warte(1500);
  return ok;
}
async function knopfMitText(page, muster) {
  return page.evaluate((re) => {
    const r = new RegExp(re, "i");
    const b = [...document.querySelectorAll("button")].find((x) => r.test((x.innerText || "").trim()) && x.getBoundingClientRect().width > 0);
    if (!b) return false; b.click(); return true;
  }, muster);
}

/** Les trois recettes : comment arriver devant la liste, et ou est son bouton. */
const SCHIRME = [
  { name: "ma-sprache", titel: "La langue, tete du Mitarbeiter",
    sel: ".jw.mbt-lang .jw-knopf, .jw.lang-sel .jw-knopf",
    hin: async (page) => {
      await page.goto(BASE + "/?dev=ma" + (demoMid ? "&mid=" + encodeURIComponent(demoMid) : ""), { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForSelector(".jw.mbt-lang, .jw.lang-sel, [data-anker^='ma-tab-']", { timeout: 60000 }).catch(() => {});
      await warte(1500);
      // Au telephone, la banniere d anniversaire de la demo (.bday-banner)
      // couvrait la barre du haut et prenait le doigt : mesure du 08.10,
      // « unterDemFinger: DIV.bday-banner ». Elle n est pas la liste ; on
      // l ote pour mesurer la liste, et on le dit.
      await page.evaluate(() => { const b = document.querySelector(".bday-banner"); if (b) b.remove(); });
      // Au telephone la liste de la langue vit au pied du tiroir ☰ : on l ouvre.
      const breit = await page.evaluate(() => innerWidth);
      if (breit < 600) { await page.evaluate(() => { const b = document.querySelector(".burger"); if (b) b.click(); }); await warte(900); }
    } },
  { name: "kosten-wirkung", titel: "La Wirkung de la Kosten-Zuordnung (Statistik)",
    sel: ".jw.ki-wahl .jw-knopf:not(:disabled)",
    // Cette liste ouvre une QUESTION (frage : « Kostenmodell ändern? ») et ne
    // pose la valeur qu apres le oui ; la sonde repond oui, comme la personne.
    bestaetigen: async (page) => {
      await page.waitForSelector(".frage-bg button, .modal-bg button", { timeout: 8000 }).catch(() => {});
      const ok = await page.evaluate(() => {
        const dlg = document.querySelector(".frage-bg") || document.querySelector(".modal-bg");
        if (!dlg) return false;
        const b = [...dlg.querySelectorAll("button")].find((x) => /Kostenmodell ändern/.test(x.textContent || ""));
        if (!b) return false; b.click(); return true;
      });
      await warte(1200);
      return ok;
    },
    hin: async (page) => {
      await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
      await tuile(page, /Administrator/);
      // Le menu STATISTIK, entree « Kosten-Zuordnung » : data-view statzuord.
      await vue(page, "statzuord");
      await page.waitForSelector(".jw.ki-wahl", { timeout: 30000 }).catch(() => {});
      await warte(800);
    } },
  { name: "planungsassistent", titel: "La personne du Planungsassistent",
    sel: ".jw.pa2-wahl .jw-knopf",
    hin: async (page) => {
      await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
      await tuile(page, /Einsatzleitung|Administrator/);
      await vue(page, "plan");
      await page.evaluate(() => { const b = document.querySelector("[data-anker='planung.tiroir-oeffnen']"); if (b && b.getBoundingClientRect().width > 0) b.click(); });
      await warte(800);
      await page.evaluate(() => { const b = document.querySelector("[data-anker='planung.woche-vorschlagen']"); if (b && !b.disabled) b.click(); });
      await warte(1500);
      // La liste de la personne vit sur l onglet « Vergleich » du panneau.
      await page.evaluate(() => { const b = document.querySelector("[data-anker='planung.reiter-vergleich']"); if (b) b.click(); });
      await page.waitForSelector(".jw.pa2-wahl", { timeout: 30000 }).catch(() => {});
      await warte(800);
    } },
];

async function geste(page, s, art) {
  const sichtbar = async () => page.evaluate((sel) => { const w = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().width > 0); if (!w) return false; w.scrollIntoView({ block: "center", behavior: "instant" }); return true; }, s.sel);
  if (!(await sichtbar())) return { art, da: false };
  await warte(900);
  let vor = await page.evaluate(LESEN, s.sel);
  const k = vor.knopfRect;
  if (art === "souris") await page.mouse.click(k[0] + Math.min(30, k[2] / 2), k[1] + k[3] / 2);
  else if (art === "doigt") await page.touchscreen.tap(k[0] + Math.min(30, k[2] / 2), k[1] + k[3] / 2);
  else { await page.evaluate((sel) => { const w = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().width > 0); if (w) w.focus(); }, s.sel); await page.keyboard.press("Enter"); }
  await warte(500);
  const offen = await page.evaluate(LESEN, s.sel);
  if (!offen.blattOffen) offen.unterDemFinger = await page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return e ? e.nodeName + "." + String(e.className).split(" ")[0] : null; }, k[0] + Math.min(30, k[2] / 2), k[1] + k[3] / 2);
  try { await page.screenshot({ path: join(OUT, `${PHASE}-${s.name}-${art}-offen.png`) }); } catch { /* l oeil */ }
  let ziel = null;
  if (offen.zeilen) {
    const i = offen.zeilen.findIndex((z) => !z.disabled && !z.an);
    ziel = i >= 0 ? { i, ...offen.zeilen[i] } : null;
  }
  if (ziel && art !== "tastatur") {
    const r = ziel.rect;
    if (art === "souris") { await page.mouse.move(r[0] + r[2] / 2, r[1] + r[3] / 2); await warte(150); await page.mouse.down(); await warte(60); await page.mouse.up(); }
    else await page.touchscreen.tap(r[0] + r[2] / 2, r[1] + r[3] / 2);
  } else if (art === "tastatur" && offen.zeilen) {
    // La fleche descend d une ligne a partir de la ligne choisie ; Entree prend.
    const an = offen.zeilen.findIndex((z) => z.an);
    let i = an, n = 0;
    do { i = (i + 1) % offen.zeilen.length; n++; } while (offen.zeilen[i].disabled && n < offen.zeilen.length);
    ziel = { i, ...offen.zeilen[i] };
    const pas = ((i - an) + offen.zeilen.length) % offen.zeilen.length;
    for (let p = 0; p < pas; p++) await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
  }
  await warte(600);
  const bestaetigt = s.bestaetigen ? await s.bestaetigen(page) : undefined;
  const nach = await page.evaluate(LESEN, s.sel);
  const ok = !!ziel && nach.wert === ziel.text && nach.blattOffen === false;
  return { art, da: true, vor: vor.wert, offen: { unterDemFinger: offen.unterDemFinger, blattImBody: offen.blattImBody, blattStyle: offen.blattStyle, zeilen: (offen.zeilen || []).length, alleTreffen: (offen.zeilen || []).every((z) => z.trifft) }, ziel: ziel && ziel.text, bestaetigt, nach: nach.wert, geschlossen: nach.blattOffen === false, ok };
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 240000,
  args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"] });
try {
  for (const s of SCHIRME) {
    const zeile = { name: s.name, titel: s.titel, gesten: [] };
    for (const [bw, bh, arten] of [[1280, 900, ["souris", "tastatur"]], [390, 844, ["doigt"]]]) {
      const page = await browser.newPage();
      await page.setViewport({ width: bw, height: bh, isMobile: bw < 600, hasTouch: bw < 600, deviceScaleFactor: 1 });
      try {
        await s.hin(page);
        for (const art of arten) {
          const g = await geste(page, s, art);
          g.fenster = `${bw}x${bh}`;
          zeile.gesten.push(g);
          log(`${s.name.padEnd(18)} ${g.fenster.padEnd(9)} ${art.padEnd(8)} ${g.da ? (g.ok ? "OK  " : "RATE") : "ABSENT"}`, g);
        }
      } catch (e) {
        zeile.gesten.push({ fenster: `${bw}x${bh}`, fehler: String(e.message || e).slice(0, 300) });
        log(`${s.name} ${bw}x${bh} ERREUR ${String(e.message || e).slice(0, 200)}`);
      }
      await page.close();
    }
    ergebnis.schirme.push(zeile);
  }
} finally {
  await browser.close();
  writeFileSync(join(OUT, `${PHASE}-drei-schirme-mesure.json`), JSON.stringify(ergebnis, null, 2));
}
