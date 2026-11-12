//  Wortlaut 511 (08.10.2026, 15 h 12) : « ici beuague je ne peux pas
//  selectionner le chantier pour le LN-vorbereitung » (le propriétaire, CEO).
//
//  Cette sonde reproduit le geste au BUREAU (1280 x 900, souris), au clavier
//  et au doigt (390 x 844) sur l'écran LNW · LEISTUNGSNACHWEIS VORBEREITEN,
//  dans la liste de la maison (JosanWahl, clause 459). Elle rend la mesure
//  brute : la valeur posée, les événements reçus par la ligne, l'état de la
//  feuille avant et après, les styles calculés du conteneur. Elle ne
//  conclut pas ; le rapport conclut.
//
//  Lancement : node scripts/handbuch/wortlaut-511-baustelle-wahl-sonde.mjs
//    [--base http://127.0.0.1:5275] [--phase avant|apres]
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { nimmWennFrei, gib } from "../v10/moteur/schleuse.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://127.0.0.1:5275");
const PHASE = arg("--phase", "avant");
// --welt prod : les deux semaines KW 41 et 42 de la PRODUCTION (sauvegarde de la
// clause 377) remplacent la demo ; c est le monde que le propriétaire regardait.
const WELT = arg("--welt", "demo");
const WELT_WOCHEN = WELT === "prod" ? JSON.parse(readFileSync(resolve(ICI, "../../docs/AUTOPILOT/CLAUSE-377-SAUVEGARDE-prod-2026-10-07T21-29-53-262Z.json"), "utf8")).wochen.map((w) => w.week) : null;
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/LN-511");
mkdirSync(OUT, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const MOI = `wortlaut-511-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
if (!j.genommen) { console.error("Écluse CHROME non obtenue : " + (j.grund || "occupée")); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

const ergebnis = { erzeugtAm: new Date().toISOString(), phase: PHASE, base: BASE, klausel: 511,
  quelle: "scripts/handbuch/wortlaut-511-baustelle-wahl-sonde.mjs", schritte: [] };
const notiere = (name, wert) => { ergebnis.schritte.push({ name, ...wert }); console.log(name, JSON.stringify(wert).slice(0, 900)); };

/** Dans la page : le journal des événements et de la feuille. */
const INSTRUMENT = () => {
  window.__511 = { ereignisse: [], blatt: [] };
  const j = window.__511;
  const beschreibe = (e) => {
    if (!e || !e.closest) return String(e && e.nodeName);
    const z = e.closest(".jw-zeile"); if (z) return "zeile:" + (z.textContent || "").trim().slice(0, 40);
    const b = e.closest(".jw-blatt"); if (b) return "blatt";
    const k = e.closest(".jw-knopf"); if (k) return "knopf";
    return e.nodeName + (e.className ? "." + String(e.className).split(" ")[0] : "");
  };
  for (const t of ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "focusout", "touchstart", "touchend"]) {
    document.addEventListener(t, (ev) => j.ereignisse.push({ t, ziel: beschreibe(ev.target), zeit: Math.round(performance.now()) }), true);
  }
  document.addEventListener("scroll", (ev) => { const t = ev.target; j.ereignisse.push({ t: "scroll", ziel: t === document ? "document" : beschreibe(t), top: t === document ? Math.round(scrollY) : Math.round(t.scrollTop), zeit: Math.round(performance.now()) }); }, true);
  document.addEventListener("focusin", (ev) => j.ereignisse.push({ t: "focusin", ziel: beschreibe(ev.target), zeit: Math.round(performance.now()) }), true);
  const mo = new MutationObserver((ms) => {
    for (const m of ms) {
      for (const n of m.removedNodes) if (n.nodeType === 1 && n.classList && n.classList.contains("jw-blatt")) j.blatt.push({ was: "entfernt", zeit: Math.round(performance.now()) });
      for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList && n.classList.contains("jw-blatt")) j.blatt.push({ was: "angelegt", zeit: Math.round(performance.now()) });
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
};

const LESEN = () => {
  const w = document.querySelector("[data-anker='lnw.baustelle-waehlen']");
  const jw = w && w.closest(".jw");
  // Apres 511 la feuille vit dans le corps du document : on la trouve par
  // son ancre, pas par son enveloppe.
  const blatt = document.querySelector("[data-anker='lnw.baustelle-waehlen.blatt']") || (jw && jw.querySelector(".jw-blatt"));
  const cs = (e) => { if (!e) return null; const s = getComputedStyle(e); return { position: s.position, zIndex: s.zIndex, overflow: s.overflow, pointerEvents: s.pointerEvents, display: s.display, visibility: s.visibility }; };
  const ahnen = []; let p = jw; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.overflow !== "visible" || s.transform !== "none" || s.pointerEvents === "none") ahnen.push({ el: p.nodeName + "." + String(p.className).split(" ")[0], overflow: s.overflow, transform: s.transform, pointerEvents: s.pointerEvents, zIndex: s.zIndex }); p = p.parentElement; }
  const zeilen = blatt ? [...blatt.querySelectorAll(".jw-zeile")].map((z) => { const r = z.getBoundingClientRect(); const mitte = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { text: (z.textContent || "").trim().slice(0, 50), disabled: z.disabled, role: z.getAttribute("role"), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], trifft: mitte ? (mitte.closest(".jw-zeile") === z ? "zeile" : mitte.nodeName + "." + String(mitte.className).split(" ")[0]) : null }; }) : null;
  return {
    da: !!w, disabled: w ? w.disabled : null, expanded: w ? w.getAttribute("aria-expanded") : null,
    wert: w ? (w.querySelector(".jw-wert") || {}).textContent : null,
    knopfRect: w ? (() => { const r = w.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })() : null,
    blattOffen: !!blatt, blattImBody: !!blatt && blatt.parentElement === document.body, blattStyle: cs(blatt), blattRect: blatt ? (() => { const r = blatt.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })() : null,
    ahnenMitClip: ahnen, zeilen,
    secRect: (() => { const sec = w && w.closest(".sec"); if (!sec) return null; const r = sec.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), "scrollTop=" + sec.scrollTop]; })(),
    leer: !!document.querySelector("[data-anker='lnw.leer']"),
    leitfadenFertig: [...document.querySelectorAll("[data-anker='lnw.leitfaden'] li")].map((l) => l.className),
    journal: window.__511 ? { ereignisse: window.__511.ereignisse.slice(-24), blatt: window.__511.blatt } : null,
  };
};

async function versLnw(page, { mobil }) {
  if (WELT_WOCHEN) await page.evaluateOnNewDocument((w) => { globalThis.__WELT511 = w; }, WELT_WOCHEN);
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 120000 }).catch(() => {});
  await warte(1500);
  const tiles = await page.$$eval(".pw-tile", (a) => a.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
  const idx = tiles.findIndex((t) => /LN.Management/i.test(t));
  notiere("tuiles", { tiles, idx });
  if (idx >= 0) { const ts = await page.$$(".pw-tile"); await ts[idx].evaluate((e) => e.click()); }
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await warte(1200);
  const ok = await page.evaluate(() => { const b = document.querySelector('[data-view="ln"]'); if (!b) return false; b.click(); return true; });
  notiere("menu ln", { ok });
  await warte(1500);
  const onglet = await page.evaluate(async () => {
    for (let i = 0; i < 40; i++) {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "LNW-Vorbereitung");
      if (b) { b.click(); return true; }
      await new Promise((r) => setTimeout(r, 300));
    }
    return false;
  });
  notiere("onglet lnw", { onglet });
  await warte(1500);
  await page.evaluate(INSTRUMENT);
  const avant = await page.evaluate(LESEN);
  notiere((mobil ? "doigt" : "bureau") + " avant", avant);
  return avant;
}

const NUR = arg("--nur", "bureau,doigt");
const ZEILE = arg("--zeile", "1");
const BUERO = (arg("--buero", "1280x900")).split("x").map(Number);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 240000,
  args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"] });
try {
  // 1. BUREAU, souris.
  if (NUR.includes("bureau")) {
  const page = await browser.newPage();
  await page.setViewport({ width: BUERO[0], height: BUERO[1], deviceScaleFactor: 1 });
  await versLnw(page, { mobil: false });
  await page.evaluate(() => document.querySelector("[data-anker='lnw.baustelle-waehlen']").scrollIntoView({ block: "center", behavior: "instant" }));
  await warte(1200);
  let z = await page.evaluate(LESEN);
  await page.mouse.click(z.knopfRect[0] + 40, z.knopfRect[1] + z.knopfRect[3] / 2);
  await warte(500);
  z = await page.evaluate(LESEN);
  notiere("bureau feuille ouverte", z);
  await page.screenshot({ path: join(OUT, `${PHASE}-${WELT}-bureau${BUERO[1] === 900 ? "" : "-" + BUERO[1]}-feuille-ouverte.png`) });
  let zi = ZEILE === "kante" ? (z.zeilen || []).findIndex((q) => q.rect[1] + q.rect[3] > z.secRect[1] + z.secRect[3] && q.rect[1] < z.secRect[1] + z.secRect[3]) : +ZEILE;
  // Plus de ligne a cheval sur le bord (la feuille n est plus coupee) : on
  // vise la premiere ligne qui etait INVISIBLE avant, la cinquieme.
  if (zi < 0) zi = Math.min(4, (z.zeilen || []).length - 1);
  notiere("bureau ligne visee", { zi, zeile: z.zeilen[zi], secRect: z.secRect });
  if (z.zeilen && z.zeilen[zi]) {
    const r = z.zeilen[zi].rect;
    await page.mouse.move(r[0] + r[2] / 2, r[1] + r[3] / 2);
    await warte(200);
    await page.mouse.down(); await warte(60); await page.mouse.up();
    await warte(600);
    const nach = await page.evaluate(LESEN);
    notiere("bureau après clic souris ligne " + zi, nach);
    await page.screenshot({ path: join(OUT, `${PHASE}-${WELT}-bureau${BUERO[1] === 900 ? "" : "-" + BUERO[1]}-apres-clic.png`) });
  }
  // 2. BUREAU, clavier : Échap, puis bouton, Entrée, Flèche bas x2, Entrée.
  await page.keyboard.press("Escape"); await warte(200);
  await page.evaluate(() => { window.__511.ereignisse = []; window.__511.blatt = []; });
  await page.focus("[data-anker='lnw.baustelle-waehlen']");
  await page.keyboard.press("Enter"); await warte(300);
  await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await warte(200);
  await page.keyboard.press("Enter"); await warte(600);
  notiere("bureau clavier", await page.evaluate(LESEN));
  await page.close();
  }

  // 3. DOIGT, 390 x 844.
  if (NUR.includes("doigt")) {
  const tel = await browser.newPage();
  await tel.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await versLnw(tel, { mobil: true });
  await tel.evaluate(() => document.querySelector("[data-anker='lnw.baustelle-waehlen']").scrollIntoView({ block: "center", behavior: "instant" }));
  await warte(900);
  let t = await tel.evaluate(LESEN);
  await tel.touchscreen.tap(t.knopfRect[0] + 40, t.knopfRect[1] + t.knopfRect[3] / 2);
  await warte(600);
  t = await tel.evaluate(LESEN);
  notiere("doigt feuille ouverte", t);
  await tel.screenshot({ path: join(OUT, `${PHASE}-${WELT}-doigt-feuille-ouverte.png`) });
  if (t.zeilen && t.zeilen[1]) {
    const r = t.zeilen[1].rect;
    await tel.touchscreen.tap(r[0] + r[2] / 2, r[1] + r[3] / 2);
    await warte(600);
    notiere("doigt après tap ligne 2", await tel.evaluate(LESEN));
    await tel.screenshot({ path: join(OUT, `${PHASE}-${WELT}-doigt-apres-tap.png`) });
  }
  await tel.close();
  }
} finally {
  await browser.close();
  writeFileSync(join(OUT, `${PHASE}-${WELT}-mesure.json`), JSON.stringify(ergebnis, null, 2));
}
