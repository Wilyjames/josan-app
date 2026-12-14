// ============================================================
//  AUTO-1214 · AutopilotKarte et AutopilotNurTitel PEIGNENT clé AN, et seulement là (preuve demandée par DOK pour l'entrée
//  « vides par dessein » de audit-schirm-rendu ⑨). Chromium, scène browser/autopilot-karten.jsx (données inventées).
//   ① clé AN, 390, clair et sombre : les deux cartes peignent (hauteur, textes, 3 étapes, puces Lohn/Geld), aucun débord
//   ② clé AUS : ni l'une ni l'autre (rendu nul voulu : la prop n'existe pas hors clé)
//   ③ clé AN sans étape paie/geld pour mes profils : la carte Cockpit peint, la liste « titre seul » n'a rien à dire
//  AUTOPILOT_CAPTURES=<dossier> : les captures (jamais commitées).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/autopilot-karten.html";
const CAPTURES = process.env.AUTOPILOT_CAPTURES || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(query) {
  const page = await browser.newPage({ viewport: { width: 390, height: 900 }, ...(CAPTURES ? { deviceScaleFactor: 2 } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}`, { timeout: 120000 });
  await page.waitForSelector("[data-szene='bereit']", { timeout: 90000 });
  await page.waitForTimeout(400);
  return page;
}
const messen = (page) => page.evaluate(() => {
  const h = (sel) => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().height) : 0; };
  return { karte: h("[data-cockpit='autopilot']"), titel: h("[data-anker='mein-zwilling.nur-titel']"),
    zeilen: document.querySelectorAll("[data-klasse]").length, lohn: document.querySelectorAll("[data-klasse='lohn']").length,
    text: document.body.innerText, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

describe("AutopilotKarte / AutopilotNurTitel — peignent clé AN, rien clé AUS", () => {
  for (const dunkel of [false, true]) {
    it(`① clé AN, 390, ${dunkel ? "sombre" : "clair"} : les deux cartes peignent`, async () => {
      const p = await seite(`an=1${dunkel ? "&dark=1" : ""}`);
      const m = await messen(p);
      if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/autopilot-karten-an-390-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
      expect(m.karte).toBeGreaterThan(80);
      expect(m.titel).toBeGreaterThan(80);
      expect(m.text).toContain("114");
      expect(m.text).toContain("Schritte, die eine Person entscheidet");
      expect(m.text).toContain("Rückzahlung freigeben");
      expect([m.zeilen, m.lohn]).toEqual([3, 2]);
      expect(m.scroll).toBeLessThanOrEqual(0);
      await p.close();
    }, 180000);
  }
  it("② clé AUS : ni l'une ni l'autre", async () => {
    const p = await seite("");
    const m = await messen(p);
    if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/autopilot-karten-aus-390.png`, fullPage: true });
    expect([m.karte, m.titel, m.zeilen]).toEqual([0, 0, 0]);
    await p.close();
  }, 180000);
  it("③ clé AN sans étape paie/geld : la carte Cockpit peint, la liste « titre seul » reste vide", async () => {
    const p = await seite("an=1&leer=1");
    const m = await messen(p);
    expect(m.karte).toBeGreaterThan(80);
    expect([m.titel, m.zeilen]).toEqual([0, 0]);
    await p.close();
  }, 180000);
});
