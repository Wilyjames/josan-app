// ============================================================
//  AUTO-1214 · « Abläufe · Netz » AVANT (clé AUS) / APRÈS (clé AN, niveau 4), mesuré dans Chromium (scène
//  browser/autopilot-cockpit.jsx : la FORME de l'écran de prod du 14.12 — 100 / 29 / 0 / 30 ; données inventées).
//   ① AVANT : « Heute erledigt » 0 · « Wartet auf dich » 100 · « Probleme » 29 ; « Alle vermerken » présent
//   ② APRÈS : « Heute automatisch erledigt » > 0 · « Wartet auf dich » = le vrai humain (Lohn, Projekte, Einspruch) avec sa
//      raison en une ligne · « Probleme » = les seuls Abläufe humains + l'étape refusée ; Wochenplan / Tankbeleg plus en attente
//   ③ 390 / 1440 / 2560×1080 : aucun débord horizontal. AUTOPILOT_CAPTURES=<dossier> : les captures (jamais commitées).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/autopilot-cockpit.html";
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

async function seite(query, breite, hoehe = 900) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe }, ...(CAPTURES ? { deviceScaleFactor: 2 } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}`, { timeout: 120000 });
  await page.waitForSelector("[data-cockpit='zahlen']", { timeout: 90000 });
  await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length > 0, null, { timeout: 90000 });
  await page.waitForTimeout(600);
  return page;
}
const messen = (page) => page.evaluate(() => {
  const text = (document.querySelector("[data-cockpit='status']") || {}).textContent || "";
  const zahl = (label) => { const m = text.match(new RegExp(`${label}: (\\d+)`)); return m ? Number(m[1]) : null; };
  return { erledigt: zahl("Heute (?:automatisch )?erledigt"), warten: zahl("Wartet auf dich"), probleme: zahl("Probleme"),
    auto: /Heute automatisch erledigt/.test(text), alles: document.body.innerText, karte: ((document.querySelector("[data-cockpit='autopilot']") || {}).textContent || ""),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

describe("Abläufe · Netz — avant / après l'autopilote", () => {
  for (const [breite, hoehe] of [[390, 900], [1440, 900], [2560, 1080]]) {
    it(`${breite}×${hoehe} : avant 0 / 100 / 29 ; après automatique, ne reste que le vrai humain`, async () => {
      const vor = await seite("", breite, hoehe);
      const a = await messen(vor);
      if (CAPTURES) await vor.screenshot({ path: `${CAPTURES}/abläufe-netz-vorher-${breite}.png`, fullPage: breite !== 2560 });
      await vor.close();
      const nach = await seite("ap=1", breite, hoehe);
      const b = await messen(nach);
      if (CAPTURES) await nach.screenshot({ path: `${CAPTURES}/abläufe-netz-nachher-${breite}.png`, fullPage: breite !== 2560 });
      await nach.close();
      expect([a.erledigt, a.warten, a.probleme, a.auto]).toEqual([0, 100, 29, false]);
      expect(a.scroll).toBeLessThanOrEqual(0);
      expect(b.auto).toBe(false); expect(b.karte).toContain("Heute automatisch erledigt"); expect(b.karte).toContain("Das Netz arbeitet selbst");   // DOK 14.12 : le bandeau compte personnes + automatiques → « Heute erledigt » ; « automatisch » sur la carte seule
      expect(b.erledigt).toBeGreaterThanOrEqual(91);
      expect(b.warten).toBe(9);                               // 3 Lohn + 4 Projekte + 2 Einspruch
      expect(b.probleme).toBe(10);                            // Urlaub (Lohn) et Nachtrag (Projekte) : 6 retards + 3 Weitergaben ; + l'étape refusée
      expect(b.alles).toContain("Lohn – das entscheidest du selbst.");
      expect(b.alles).toContain("Projekte – das entscheidest du selbst.");
      expect(b.alles).toContain("Einspruch möglich");
      expect(b.alles).not.toMatch(/Tankbeleg beim Mitarbeiter anmahnen[^\n]*\n?[^\n]*Alle vermerken/);
      expect(b.scroll).toBeLessThanOrEqual(0);
    }, 300000);
  }
});
