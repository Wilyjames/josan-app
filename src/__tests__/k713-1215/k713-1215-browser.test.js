// ============================================================
//  REPRISE K7/13 (15.12.2026) — corrections 7 et 13 dans Chromium (scène browser/k713.jsx), en Inter, sous la vraie
//  feuille de l'app et la carte de prod. 390 et 1440, clair et sombre, AUS et AN :
//   · la Lage (monde R51) : AUS « … erreichen 280,5 Std. das Ende der Kette nicht » ; AN « 69 Std. zu prüfen », la base,
//     la semaine, aucun « Verlust » ; « zu prüfen » ne nomme que 69, l'écart au Soll dit sa base (E7) ;
//   · le Vorausblick (monde R39, trois Kästen 1 × SI) : AUS « 2 · Lücken · 3 offen » ; AN « 2 · Posten fehlen · 3 offen
//     · in 2 Blöcken », comme la Deckung (−2) ;
//   · aucun défilement horizontal ; la police est Inter.
//  RELEVES=<dossier> : écrit les captures (commit de relevés à part). DONNÉES INVENTÉES, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/k713-1215/browser/k713.html";
const RELEVES = process.env.RELEVES ? path.resolve(WURZEL, process.env.RELEVES) : null;
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
  if (RELEVES) fs.mkdirSync(RELEVES, { recursive: true });
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const WARTEN = { lage: '[data-anker="zwilling.leitstand.held"]', voraus: '[data-anker="zwilling.q3.voraus-o2"]' };
async function oeffnen({ s, an, breite, dark }) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?s=${s}${an ? "&an=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector(WARTEN[s], { timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  return page;
}

describe("corrections 7 et 13 · Chromium", () => {
  for (const s of ["lage", "voraus"]) {
    it(`${s} : 390 / 1440, clair / sombre, AUS / AN — les mots, sans défilement horizontal, en Inter`, async () => {
      for (const an of [false, true]) for (const breite of [390, 1440]) for (const dark of [false, true]) {
        const page = await oeffnen({ s, an, breite, dark });
        const m = `${s} ${an ? "AN" : "AUS"} ${breite} ${dark ? "dunkel" : "hell"}`;
        const t = (await page.locator(".content").innerText()).replace(/\s+/g, " ");
        if (s === "lage" && an) {
          expect(t, m).toContain("69 Std. zu prüfen.");
          expect([...new Set([...t.matchAll(/(\d[\d.,]*) (?:Std\.|Stunden) zu prüfen|zu prüfen (\d[\d.,]*)/g)].map((x) => x[1] || x[2]))], m).toEqual(["69"]);   // E7 : un seul « zu prüfen »
          expect(t, m).toContain("69 Std. unter dem Soll von „Bestätigt“");
          expect(t, m).toContain("211,5 von 280,5 Std. bestätigt (75,4 %) · KW 51.");
          expect(t.replace("Nichts davon gilt als endgültig verloren.", ""), m).not.toMatch(/Verlust|verloren|Verloren/);
        }
        if (s === "lage" && !an) expect(t, m).toContain("erreichen 280,5 Std. das Ende der Kette nicht");
        const kachel = (await page.locator('[data-anker="zwilling.q3.machbarkeit"]').allInnerTexts()).map((x) => x.replace(/\s+/g, " ").trim());
        if (s === "voraus") expect(kachel, m).toEqual([an ? "KW 51 2 Posten fehlen · 3 offen · in 2 Blöcken" : "KW 51 2 Lücken · 3 offen"]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), m).toBe(true);
        expect(await page.$eval(".content", (e) => getComputedStyle(e).fontFamily), m).toMatch(/Inter/);
        if (RELEVES) {
          const hoehe = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
          await page.setViewportSize({ width: breite, height: Math.min(hoehe, 12000) });
          await page.screenshot({ path: path.join(RELEVES, `${s}-${an ? "an" : "aus"}-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: true });
        }
        await page.close();
      }
    }, 600000);
  }
});
