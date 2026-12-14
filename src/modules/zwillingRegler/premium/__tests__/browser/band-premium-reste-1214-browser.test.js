// ============================================================
//  CONCEPT CACHÉ — GROUPE 1 · la bande premium montre ce qu'elle cachait, clé concept:band_premium_reste_1214 AN, et seulement
//  là. Chromium, scène browser/band-premium-reste.jsx (données inventées).
//   ① clé AN, 390 et 1440, clair et sombre : « geplant », « Vom Zwilling erledigt » + « Rückgängig » (clic → « Zurückgenommen »),
//      sous un fait « Warum? » vivant et « Faden: Schicht » → le fil et « Störung melden » (ouverte, jamais envoyée) ; lisible (contraste ≥ 4.5), aucun débord
//   ② clé AUS : rien de cela (la bande premium d'aujourd'hui)
//  BAND_CAPTURES=<dossier> : les captures (relevés).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const SEITE = "/src/modules/zwillingRegler/premium/__tests__/browser/band-premium-reste.html";
const CAPTURES = process.env.BAND_CAPTURES || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(query, breite = 390) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(CAPTURES ? { deviceScaleFactor: 2 } : {}) });
  page.fehler = [];
  page.on("pageerror", (e) => page.fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}`, { timeout: 120000 });
  await page.waitForSelector("[data-szene='bereit']", { timeout: 90000 });
  await page.waitForTimeout(400);
  return page;
}
const lesbar = (page, sel) => page.evaluate((sel) => {
  const m = document.querySelector(sel);
  if (!m) return 0;
  const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  let e = m, bg = "rgba(0, 0, 0, 0)";
  while (e && /rgba\(.*, 0\)$|transparent/.test(bg)) { bg = getComputedStyle(e).backgroundColor; e = e.parentElement; }
  const a = lum(rgb(getComputedStyle(m).color)), b = lum(rgb(bg));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}, sel);
const zaehlen = (page) => page.evaluate(() => {
  const n = (s) => document.querySelectorAll(s).length;
  return { geplant: n("[data-satz='geplant']"), gehandelt: n("[data-geste='gehandelt']"), lebendig: n("[data-lebendig]"), faden: n("[data-faden='schicht']"),
    text: document.body.innerText, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

describe("BandPremium — groupe 1 clé AN, rien clé AUS", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`① clé AN, ${breite}, ${dunkel ? "sombre" : "clair"}`, async () => {
      const p = await seite(`an=1${dunkel ? "&dark=1" : ""}`, breite);
      const m = await zaehlen(p);
      expect(await p.evaluate(() => document.getElementById("root").dataset.schrift)).toBe("inter");   // la vraie police, vérifiée
      expect([m.gehandelt, m.lebendig, m.faden]).toEqual([1, 2, 2]);
      expect(m.text).toContain("Vom Zwilling erledigt: Einweisung angefordert");
      expect(await lesbar(p, "[data-geste='gehandelt']")).toBeGreaterThanOrEqual(4.5);
      expect(await p.evaluate(() => { const k = document.querySelector("[data-geste='rueckgaengig']"); const r = document.createRange(); r.selectNodeContents(k); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size === 1; })).toBe(true);   // « Rückgängig » d'un seul tenant
      await p.locator("[data-faden='schicht']").first().click();
      await p.waitForSelector("[data-anker='zwilling.faden']", { timeout: 10000 });
      await p.locator("[data-stoerung='sperrpause']").first().click();
      await p.waitForSelector("[role='group'][aria-label='Störung melden']", { timeout: 10000 });
      const nach = await zaehlen(p);
      expect(nach.text).toMatch(/Störung: .+\n?[\s\S]*jetzt melden\?/);
      expect(nach.scroll).toBeLessThanOrEqual(0);
      if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/band-premium-reste-an-${breite}-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
      await p.locator("[data-geste='rueckgaengig']").click();
      await p.waitForFunction(() => document.body.innerText.includes("Zurückgenommen"), null, { timeout: 10000 });
      expect(p.fehler).toEqual([]);
      await p.close();
    }, 180000);
  }
  it("① « geplant » peint, dans la phrase, lisible (un écran dont la phrase n'est pas encore « fait »)", async () => {
    const vues = [];
    for (const view of ["plan", "durchfuehrung", "ln"]) {
      const p = await seite(`an=1&view=${view}`);
      if ((await zaehlen(p)).geplant) { vues.push(view); expect(await lesbar(p, "[data-satz='geplant']")).toBeGreaterThanOrEqual(4.5); if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/band-premium-reste-geplant-390-hell.png`, fullPage: true }); }
      await p.close();
    }
    expect(vues.length).toBeGreaterThan(0);
  }, 240000);
  it("② clé AUS : rien de cela", async () => {
    for (const breite of [390, 1440]) {
      const p = await seite("", breite);
      const m = await zaehlen(p);
      if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/band-premium-reste-aus-${breite}-hell.png`, fullPage: true });
      expect([m.geplant, m.gehandelt, m.lebendig, m.faden]).toEqual([0, 0, 0, 0]);
      expect(m.text).not.toContain("Vom Zwilling erledigt");
      await p.close();
    }
  }, 240000);
});
