// ============================================================
//  « MEIN ZWILLING PREMIUM » MESURÉ dans Chromium (scène browser/premium.jsx, données inventées, aucun réseau).
//   ① clé AN, 5 états (tout plein, une section, tout vide, Vertretung seule, sans fonction) × 390/1280 × clair/sombre :
//      aucun débord horizontal ; aucun ModulKopf héros ; contraste ≥ 4.5 de tout texte de l'écran sur son fond ; au plus
//      2 graisses par carte ; rien collé au bord d'une carte (≥ 12 px) ; à 1280, aucune colonne vide dans la grille
//      (chaque rangée va jusqu'au bord droit) ; les cartes attendues, dans l'ordre ;
//   ② clé AN : les gestes (« Erledigt melden », « … weitergeben », « Übernehmen ») appellent les portes d'aujourd'hui avec
//      la ligne, puis l'écran relit et dit ce qui s'est passé (comme sous AUS) ;
//   ③ R17_CAPTURES=<dossier> : avant (AUS = la prod) / après (AN), tout vide et tout plein, 390/1280, clair/sombre
//      (aucune capture n'est commitée par ce banc).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m10-mein-zwilling-premium-1205/browser/premium.html";
const CAPTURES = process.env.R17_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(query, breite) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(CAPTURES ? { deviceScaleFactor: 2 } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector("[data-anker='mein-zwilling'] h2", { timeout: 90000 });
  await page.waitForTimeout(500);
  return page;
}
const messen = (page) => page.evaluate(() => {
  const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map((x) => { const v = +x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const grund = (el) => { let e = el; while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return "rgb(255, 255, 255)"; };
  const kontrast = (el) => { const a = lum(getComputedStyle(el).color), b = lum(grund(el)); if (a == null || b == null) return 21; const [h, d] = a > b ? [a, b] : [b, a]; return (h + 0.05) / (d + 0.05); };
  const wurzel = document.querySelector("[data-anker='mein-zwilling']");
  const texte = [...wurzel.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const karten = [...wurzel.querySelectorAll(":is(.tb-mzp-karte,.tb-mzp-ruhe)")];
  const raster = wurzel.querySelector(".tb-mzp-raster");
  let luecke = 0;
  if (raster) {
    const rb = raster.getBoundingClientRect();
    const reihen = new Map();
    for (const k of raster.children) { const b = k.getBoundingClientRect(); const top = Math.round(b.top); reihen.set(top, Math.max(reihen.get(top) || 0, b.right)); }
    luecke = Math.max(...[...reihen.values()].map((r) => rb.right - r));
  }
  return {
    premium: wurzel.getAttribute("data-premium") === "ja",
    karten: karten.map((k) => k.getAttribute("data-anker")),
    graisses: karten.map((k) => new Set([...k.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => getComputedStyle(e).fontWeight)).size),
    rand: Math.min(...karten.map((k) => { const kb = k.getBoundingClientRect(); return Math.min(...[...k.children].map((c) => c.getBoundingClientRect().left - kb.left)); }), 99),
    held: !!document.querySelector(".modul-kopf, .modul-kopf-held, [data-anker$='.held']"),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    kontrastMin: Math.min(...texte.map(kontrast)),
    kontrastSchwach: texte.filter((e) => kontrast(e) < 4.5).map((e) => e.className + ":" + e.textContent.trim().slice(0, 30)),
    luecke,
    svg: !!wurzel.querySelector("svg.sx-ic"),
  };
});

const ERWARTET = {
  fuhrpark: ["mein-zwilling.schritte", "mein-zwilling.auftraege", "mein-zwilling.signale", "mein-zwilling.vertretung"],
  eins: ["mein-zwilling.auftraege"],
  ruhe: ["mein-zwilling.ruhe"],
  vertretung: ["mein-zwilling.ruhe"],
  leer: ["mein-zwilling.leer"],
};

describe("Mein Zwilling premium · porte visuelle (clé AN)", () => {
  for (const p of Object.keys(ERWARTET)) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    it(`① ${p} · ${breite} · ${dunkel ? "sombre" : "clair"}`, async () => {
      const page = await seite(`p=${p}&an=1${dunkel ? "&dark=1" : ""}`, breite);
      const m = await messen(page);
      if (CAPTURES && (p === "fuhrpark" || p === "ruhe")) await page.screenshot({ path: `${CAPTURES}/nachher-${p}-${breite}-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
      await page.close();
      expect(m.premium).toBe(true);
      expect(m.scroll).toBeLessThanOrEqual(0);
      expect(m.held).toBe(false);
      expect(m.kontrastSchwach).toEqual([]);
      expect(m.kontrastMin).toBeGreaterThanOrEqual(4.5);
      expect(m.karten).toEqual(ERWARTET[p]);
      for (const g of m.graisses) expect(g).toBeLessThanOrEqual(2);
      expect(m.rand).toBeGreaterThanOrEqual(12);
      expect(m.luecke).toBeLessThanOrEqual(2);
      if (p === "ruhe" || p === "vertretung" || p === "leer") expect(m.svg).toBe(true);
    }, 180000);
  }

  it("② les gestes sous la clé : les portes d'aujourd'hui avec la ligne, puis une relecture et un mot", async () => {
    const page = await seite("p=fuhrpark&an=1", 1280);
    await page.click("[data-aufgabe='kette:funktion_folge:fuhrpark_check:a1:folge_1'] [data-geste='weitergeben']");
    await page.waitForSelector("text=Erledigt und weitergegeben.");
    await page.click("[data-aufgabe='kette:funktion_folge:neue_baustelle:b4:folge_3'] [data-geste='erledigt']");
    await page.waitForSelector("text=Als erledigt gemeldet.");
    await page.click("[data-auftrag='tba-aaaaaaaa-0001'] [data-geste='uebernehmen']");
    await page.waitForSelector("text=Auftrag übernommen.");
    const a = await page.evaluate(() => window.__aufrufe);
    await page.close();
    expect(a.filter((x) => !x.lesen)).toEqual([
      { weitergeben: "kette:funktion_folge:fuhrpark_check:a1:folge_1", mit: true },
      { weitergeben: "kette:funktion_folge:neue_baustelle:b4:folge_3", mit: false },
      { uebernehmen: "tba-aaaaaaaa-0001" },
    ]);
    expect(a.filter((x) => x.lesen).length).toBe(4);
  }, 180000);

  if (CAPTURES) {
    for (const p of ["fuhrpark", "ruhe"]) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
      it(`③ avant (AUS = prod) · ${p} · ${breite} · ${dunkel ? "sombre" : "clair"}`, async () => {
        const page = await seite(`p=${p}${dunkel ? "&dark=1" : ""}`, breite);
        const m = await messen(page);
        await page.screenshot({ path: `${CAPTURES}/vorher-${p}-${breite}-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
        await page.close();
        expect(m.premium).toBe(false);
      }, 180000);
    }
  }
});
