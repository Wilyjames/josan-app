// ============================================================
//  AUTO-1214 · « Wie selbstständig arbeitet dein Zwilling? » MESURÉ dans Chromium (scène browser/selbst.jsx, données
//  inventées, aucun réseau).
//   ① 390 / 1440 / 2560 × clair / sombre : aucun débord horizontal ; cinq choix ; l'aperçu en une ligne ; un seul Ja ;
//      contraste du titre et de l'aperçu ≥ 4.5
//   ② le geste : choisir 3 → l'aperçu change → « Ja, so einstellen » envoie { stufe: 3 } une fois, puis la page relit ;
//      « Für einen Bereich anders » ouvre les bereiche ; Planung → 2 → Ja envoie { stufe: 2, bereich: "planung" }
//   ③ pas la Geschäftsführung : aucun Ja, les choix sont inertes
//  SELBST_CAPTURES=<dossier> : les captures (aucune n'est commitée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/zwillingRegler/selbst/__tests__/browser/selbst.html";
const CAPTURES = process.env.SELBST_CAPTURES || "";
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
  await page.waitForSelector("[data-anker='zwilling.selbststaendigkeit'] h3", { timeout: 90000 });
  await page.waitForTimeout(500);
  return page;
}
const messen = (page) => page.evaluate(() => {
  const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map((x) => { const v = +x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const grund = (el) => { let e = el; while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return "rgb(255, 255, 255)"; };
  const kontrast = (el) => { const a = lum(getComputedStyle(el).color), b = lum(grund(el)); if (a == null || b == null) return 21; const [h, d] = a > b ? [a, b] : [b, a]; return (h + 0.05) / (d + 0.05); };
  const w = document.querySelector("[data-anker='zwilling.selbststaendigkeit']");
  return {
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    stufen: w.querySelectorAll(".zsw-wahl .zsw-stufe").length,
    ja: [...w.querySelectorAll("button")].filter((b) => b.textContent === "Ja, so einstellen").length,
    vorschau: (w.querySelector("[data-anker='zwilling.selbststaendigkeit.vorschau']") || {}).textContent || "",
    kontrastMin: Math.min(...[...w.querySelectorAll("h3, .zsw-vorschau, .zsw-stufe span")].map(kontrast)),
  };
});

describe("Selbstständigkeit · porte visuelle et geste", () => {
  for (const breite of [390, 1440, 2560]) for (const dunkel of [false, true]) {
    it(`① ${breite} · ${dunkel ? "sombre" : "clair"}`, async () => {
      const page = await seite(dunkel ? "dark=1" : "", breite);
      const m = await messen(page);
      if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/selbst-${breite}-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
      await page.close();
      expect(m.scroll).toBeLessThanOrEqual(0);
      expect(m.stufen).toBe(5);
      expect(m.ja).toBe(1);
      expect(m.vorschau).toContain("661 Aktionen laufen von allein");
      expect(m.kontrastMin).toBeGreaterThanOrEqual(4.5);
    }, 180000);
  }
  it("② le geste : un choix, l'aperçu, un Ja ; puis un bereich", async () => {
    const page = await seite("", 1440);
    await page.click(".zsw-wahl [data-stufe='3']");
    await page.waitForSelector("text=661 nach deinem Ja");
    await page.click("text=Ja, so einstellen");
    await page.waitForFunction(() => window.__aufrufe.length === 1);
    await page.click("text=Für einen Bereich anders");
    if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/selbst-1440-bereiche.png`, fullPage: true });
    await page.click("[data-bereich='planung'] [data-stufe='2']");
    await page.click("[data-bereich='planung'] >> text=Ja, so einstellen");
    await page.waitForFunction(() => window.__aufrufe.length === 2);
    const a = await page.evaluate(() => window.__aufrufe);
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.close();
    expect(a).toEqual([{ stufe: 3 }, { stufe: 2, bereich: "planung" }]);
    expect(scroll).toBeLessThanOrEqual(0);
  }, 180000);
  it("③ pas la Geschäftsführung : aucun Ja, choix inertes", async () => {
    const page = await seite("gf=0", 1440);
    const m = await messen(page);
    const aktiv = await page.evaluate(() => [...document.querySelectorAll(".zsw-wahl .zsw-stufe")].filter((b) => !b.disabled).length);
    await page.close();
    expect(m.ja).toBe(0);
    expect(aktiv).toBe(0);
  }, 180000);
});
