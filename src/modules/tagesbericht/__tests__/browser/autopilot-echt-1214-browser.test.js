// ============================================================
//  AUTO-1214 · CAPTURES « ce que l'autopilote montre » avant l'allumage (DOK 14.12), dans la VRAIE police (Inter vérifiée).
//  Scène browser/autopilot-echt.jsx : Abläufe (Cockpit), Selbstständigkeit (Stufe je Bereich), Mein Zwilling ; profils chefin et
//  teamleiter ; 390 et 1440 ; clair et sombre ; AUS et AN.
//   ① la police : Inter chargée et portée par le texte (jamais la police par défaut)
//   ② AUS : ni carte Autopilot, ni Selbstständigkeit, ni « titre seul » — les écrans d'aujourd'hui
//   ③ AN, chefin : carte « Das Netz arbeitet selbst », Selbstständigkeit modifiable (10 domaines), « titre seul »
//   ④ AN, teamleiter : pas de carte Autopilot (le serveur refuse l'Automatik hors Leitung), Selbstständigkeit en lecture
//      (« Nur die Geschäftsführung stellt das ein. »), « titre seul »
//  AUTOPILOT_CAPTURES=<dossier> : les captures.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/autopilot-echt.html";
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

async function seite(query, breite) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(CAPTURES ? { deviceScaleFactor: 2 } : {}) });
  page.fehler = [];
  page.on("pageerror", (e) => page.fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}`, { timeout: 120000 });
  await page.waitForSelector("[data-szene='bereit']", { timeout: 90000 });
  await page.waitForTimeout(500);
  return page;
}
const lesen = (page) => page.evaluate(() => {
  const n = (s) => document.querySelectorAll(s).length;
  const t = document.querySelector(".app-bg");
  return { schrift: document.getElementById("root").dataset.schrift, familie: getComputedStyle(document.querySelector(".content") || document.body).fontFamily,
    karte: n("[data-cockpit='autopilot']"), selbst: n("[data-anker='zwilling.selbststaendigkeit']"), bereiche: n(".zsw-bereich[data-bereich]"), zusatz: n(".zsw-bereich[data-zusatz]"),
    titel: n("[data-anker='mein-zwilling.nur-titel']"), text: t ? t.innerText : "", scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

describe("Autopilot — ce que les 7 clés montrent, vraie police", () => {
  for (const profil of ["chefin", "teamleiter"]) for (const an of [false, true]) for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`${profil} ${an ? "AN" : "AUS"} ${breite} ${dunkel ? "sombre" : "clair"}`, async () => {
      const p = await seite(`profil=${profil}${an ? "&an=1" : ""}${dunkel ? "&dark=1" : ""}`, breite);
      const zu = await lesen(p);
      expect(zu.bereiche).toBe(0);   // « Stufe je Bereich » fermé à l'arrivée ; on l'ouvre pour la capture
      if (zu.selbst) { await p.locator(".zsw-link").first().click(); await p.waitForTimeout(300); }
      const m = await lesen(p);
      if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/autopilot-${profil}-${an ? "an" : "aus"}-${breite}-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
      expect(m.schrift).toBe("inter");
      expect(m.familie).toMatch(/^"?Inter/);
      if (!an) expect([m.karte, m.selbst, m.titel]).toEqual([0, 0, 0]);
      else if (profil === "chefin") {
        expect([m.karte, m.selbst, m.bereiche, m.titel]).toEqual([1, 1, 10, 1]);
        expect(m.text).toContain("Das Netz arbeitet selbst");
        expect(m.text).not.toContain("Nur die Geschäftsführung stellt das ein.");
      } else {
        expect([m.karte, m.selbst, m.bereiche, m.titel]).toEqual([0, 1, 10, 1]);
        expect(m.text).toContain("Nur die Geschäftsführung stellt das ein.");
      }
      expect(m.scroll).toBeLessThanOrEqual(0);
      expect(p.fehler).toEqual([]);
      await p.close();
    }, 180000);
  }
});
