// ============================================================
//  AUTO-RES (14.12) · la carte des Ressourcen chez la GF, mesurée dans Chromium (scène browser/ressourcen-karte.jsx).
//   ① clés AUS : rien peint, rien lu ;  ② AN : « Heute automatisch erledigt » 12 · « Wartet auf dich » 2 (je_bereich.ressourcen) ;
//   ③ AN sans compte du bereich : 0 / 0 ;  390 et 1440, clair et sombre : aucun débord horizontal.
//   RES_CAPTURES=<dossier> : les captures (jamais commitées).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/autopilotRessourcen/__tests__/browser/ressourcen-karte.html";
const CAPTURES = process.env.RES_CAPTURES || "";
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
  await page.goto(`${basis}${SEITE}?${query}`, { timeout: 120000 });
  await page.waitForSelector("[data-szene='bereit']", { timeout: 90000 });
  await page.waitForTimeout(500);
  return page;
}
const messen = (page) => page.evaluate(() => {
  const k = document.querySelector("[data-res-karte='1214']");
  const zahl = (a) => { const e = document.querySelector(`[data-anker='${a}']`); const m = e && e.textContent.match(/\d+/); return m ? Number(m[0]) : null; };
  return { da: !!k, text: k ? k.innerText : "", erledigt: zahl("res-erledigt"), wartet: zahl("res-wartet"), gelesen: window.__gelesen,
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

describe("Ressourcen-Karte (GF) — AUS / AN, 390 et 1440, clair et sombre", () => {
  for (const breite of [390, 1440]) for (const dark of [false, true]) {
    const name = `${breite}-${dark ? "dunkel" : "hell"}`;
    it(`${name} : AUS rien ; AN 12 / 2 ; AN sans compte 0 / 0 ; aucun débord`, async () => {
      const d = dark ? "&dark=1" : "";
      const aus = await seite(`x=1${d}`, breite); const a = await messen(aus); await aus.close();
      const an = await seite(`an=1${d}`, breite); await an.waitForSelector("[data-res-karte='1214']", { timeout: 30000 });
      const b = await messen(an);
      if (CAPTURES) await an.screenshot({ path: `${CAPTURES}/ressourcen-karte-${name}.png`, fullPage: true });
      await an.close();
      const leer = await seite(`an=1&leer=1${d}`, breite); await leer.waitForSelector("[data-res-karte='1214']", { timeout: 30000 });
      const c = await messen(leer); await leer.close();
      expect([a.da, a.gelesen]).toEqual([false, 0]);
      expect([b.da, b.erledigt, b.wartet, b.gelesen]).toEqual([true, 12, 2, 1]);
      expect(b.text).toContain("Heute automatisch erledigt");
      expect(b.text).toContain("Wartet auf dich");
      expect([c.erledigt, c.wartet]).toEqual([0, 0]);
      for (const x of [a, b, c]) expect(x.scroll).toBeLessThanOrEqual(0);
    }, 240000);
  }
});
