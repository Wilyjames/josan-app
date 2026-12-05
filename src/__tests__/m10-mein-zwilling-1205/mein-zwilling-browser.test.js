// ============================================================
//  « MEIN DIGITALER ZWILLING » MESURÉ dans Chromium (scène browser/mein-zwilling.jsx, données inventées, aucun réseau).
//   ① trois profils (Fuhrpark titulaire + remplaçant, Material remplaçant, sans fonction) × 390/1280 × clair/sombre :
//      aucun débord horizontal ; au plus 2 graisses par carte ; une case par carte, sans contenu collé au bord ;
//      les 4 cartes (ou l'état vide seul) ; aucun ModulKopf héros ;
//   ② les gestes : « Erledigt melden », « … weitergeben », « Übernehmen » appellent les portes d'aujourd'hui avec l'étape
//      ou l'Auftrag de la ligne, puis l'écran relit et dit ce qui s'est passé ;
//   ③ contraste : le texte des titres de carte et des méta a un contraste ≥ 4.5 (AA) sur son fond, clair et sombre.
//  R17_CAPTURES=<dossier> : les captures de la porte visuelle (aucune n'est commitée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m10-mein-zwilling-1205/browser/mein-zwilling.html";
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
  const karten = [...document.querySelectorAll("[data-anker='mein-zwilling'] section.tb-ablauf:not(.tb-mz-leer)")];
  return {
    karten: karten.map((k) => k.getAttribute("data-anker")),
    graisses: karten.map((k) => new Set([...k.querySelectorAll("*")].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => getComputedStyle(e).fontWeight)).size),
    randAbstand: Math.min(...karten.map((k) => { const kb = k.getBoundingClientRect(); return Math.min(...[...k.children].map((c) => c.getBoundingClientRect().left - kb.left)); }), 99),
    leer: !!document.querySelector("[data-anker='mein-zwilling.leer']"),
    held: !!document.querySelector(".modul-kopf, .modul-kopf-held, [data-anker$='.held']"),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    kontrastMin: Math.min(...[...document.querySelectorAll("[data-anker='mein-zwilling'] :is(h2, h3, .tb-mz-meta, .tb-ablauf-titel, .tb-hinweis)")].map(kontrast)),
  };
});

describe("Mein digitaler Zwilling · porte visuelle", () => {
  for (const p of ["fuhrpark", "material", "leer"]) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    it(`① ③ ${p} · ${breite} · ${dunkel ? "sombre" : "clair"}`, async () => {
      const page = await seite(`p=${p}${dunkel ? "&dark=1" : ""}`, breite);
      const m = await messen(page);
      if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${p}-${breite}-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
      await page.close();
      expect(m.scroll).toBeLessThanOrEqual(0);
      expect(m.held).toBe(false);
      expect(m.kontrastMin).toBeGreaterThanOrEqual(4.5);
      if (p === "leer") {
        expect(m.leer).toBe(true);
        expect(m.karten).toEqual([]);
      } else {
        expect(m.karten).toEqual(["mein-zwilling.schritte", "mein-zwilling.auftraege", "mein-zwilling.signale", "mein-zwilling.vertretung"]);
        for (const g of m.graisses) expect(g).toBeLessThanOrEqual(2);
        expect(m.randAbstand).toBeGreaterThanOrEqual(8);
      }
    }, 180000);
  }

  it("② les gestes : les portes d'aujourd'hui avec la ligne, puis une relecture et un mot", async () => {
    const page = await seite("p=fuhrpark", 1280);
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
    expect(a.filter((x) => x.lesen).length).toBe(4);   // la lecture d'ouverture, puis une après chaque geste
  }, 180000);
});
