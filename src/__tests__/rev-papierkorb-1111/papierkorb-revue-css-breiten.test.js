// ============================================================
//  11.11.2026 · REVUE papierkorb (M1.r27) — CSS aux trois largeurs de la revue :
//  390 (téléphone), 820 (tablette), 1440 (bureau). Constat, pas une correction :
//  la page ne roule jamais de côté, le rahmen ne déborde pas de la carte,
//  les gestes restent dans l'écran et se saisissent (≥ 36 px), et au-dessus de
//  620 px la table reste une table (PK-8 : en dessous, des cartes étiquetées).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/rev-papierkorb-1111/browser/bank.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("Papierkorb : 390 / 820 / 1440", () => {
  for (const breite of [390, 820, 1440]) {
    it(`${breite} px : pas de roulement latéral, gestes dans l'écran et saisissables, forme attendue`, async () => {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
      await page.goto(basis + SEITE + "?n=6");
      await page.waitForSelector('[data-testid="papierkorb-zeile"]', { timeout: 90000 });
      // Comme dans l'app : la grille .shell porte sa colonne latérale (styles.js:205) ; la scène n'en a pas, on pose une colonne vide.
      await page.evaluate(() => { const s = document.querySelector(".shell"); s.insertBefore(document.createElement("aside"), s.firstChild); });
      const m = await page.evaluate(() => {
        const r = document.querySelector(".pk-rahmen"), karte = document.querySelector('[data-testid="papierkorb"]');
        const k = [...document.querySelectorAll('[data-testid="papierkorb-zeile"] button')].map((b) => b.getBoundingClientRect());
        return { seite: document.documentElement.scrollWidth, rahmen: r.clientWidth, rahmenScroll: r.scrollWidth,
          rahmenRechts: r.getBoundingClientRect().right, karteRechts: karte.getBoundingClientRect().right,
          knopfHoehe: Math.min(...k.map((x) => x.height)), knopfRechts: Math.max(...k.map((x) => x.right)),
          zeile: getComputedStyle(document.querySelector(".pk-tbl tbody tr")).display };
      });
      expect(m.seite, "pas de roulement latéral de la page").toBeLessThanOrEqual(breite);
      expect(m.rahmenScroll, "pas de roulement dans le rahmen").toBeLessThanOrEqual(m.rahmen + 1);
      expect(m.rahmenRechts, "le rahmen reste dans la carte").toBeLessThanOrEqual(m.karteRechts + 1);
      expect(m.knopfRechts, "gestes dans l'écran").toBeLessThanOrEqual(breite);
      expect(m.knopfHoehe, "gestes saisissables").toBeGreaterThanOrEqual(36);
      if (breite > 620) expect(m.zeile, "table au-dessus de 620 px").toBe("table-row");
      else expect(m.zeile, "cartes au téléphone (PK-8)").not.toBe("table-row");
      await page.close();
    }, 120000);
  }
});
