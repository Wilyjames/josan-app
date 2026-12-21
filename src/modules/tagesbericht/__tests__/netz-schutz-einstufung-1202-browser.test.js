// ============================================================
//  NETZ · « Einstufung » MESURÉ dans Chromium (M9, 02.12, lot netz-schutz-erweitert).
//  Scène browser/netz-schutz-einstufung.jsx : la vraie Steuerung ouverte + le vrai bloc ouvert (question « frei » ouverte), libellés et ids longs (inventés).
//  À 320 px (et 375, 1024) : aucun débordement horizontal de la page ni d'une ligne ; les lignes sont rendues.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-schutz-einstufung.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("NETZ · Einstufung — aucun débordement (Chromium)", () => {
  for (const breite of [320, 375, 1024]) {
    it(`${breite} px : page et lignes sans défilement horizontal`, async () => {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(basis + SEITE);
      await page.waitForSelector("[data-einstufung-element]", { timeout: 90000 });
      const m = await page.evaluate(() => {
        const zeilen = [...document.querySelectorAll("[data-einstufung-element]")];
        return {
          seite: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          zeilen: zeilen.length,
          zuBreit: zeilen.filter((z) => z.scrollWidth > z.clientWidth + 1 || z.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5).map((z) => z.getAttribute("data-einstufung-element")),
          knopf: !!document.querySelector("[data-anker='tagesbericht.netz.steuerung.einstufung'] button.tb-knopf"),
          frage: [...document.querySelectorAll("[data-einstufung-frage]")].map((f) => ({ zuBreit: f.scrollWidth > f.clientWidth + 1, text: f.textContent.includes("automatisch") })),
          nativ: document.querySelectorAll("[data-anker='tagesbericht.netz.steuerung.einstufung'] select").length,
        };
      });
      expect(m.zeilen).toBe(6);   // + une ligne périmée, + une ligne « frei » (relecture M3)
      expect(m.knopf).toBe(true);
      expect(m.frage).toEqual([{ zuBreit: false, text: true }]);
      expect(m.nativ).toBe(0);
      expect(m.seite, "défilement horizontal de la page").toBeLessThanOrEqual(0);
      expect(m.zuBreit).toEqual([]);
      await page.close();
    }, 180000);
  }
});
