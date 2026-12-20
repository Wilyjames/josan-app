// ============================================================
//  NETZ · « Q-E anlegen » MESURÉ dans Chromium à 320 px (M9, 02.12, lot netz-qe-saisie).
//  Scène browser/qe-anlegen.jsx : le vrai onglet Abläufe, la vraie feuille, la clé « an », dépôts simulés.
//   ① le bouton, puis ② la confirmation, puis ③ le résultat (« Bitte prüfen » orange, Fristen aus) et « Q-E angelegt »… :
//      à chaque état, AUCUN défilement horizontal de la page, aucun élément du bloc ne dépasse la fenêtre ; un seul appel.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/qe-anlegen.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = () => {
  const d = document.documentElement;
  const block = document.querySelector("[data-anker='tagesbericht.ablauf.qe']");
  const rechts = block ? Math.max(...[block, ...block.querySelectorAll("*")].map((e) => e.getBoundingClientRect().right)) : null;
  return { scroll: d.scrollWidth - d.clientWidth, body: document.body.scrollWidth - window.innerWidth, rechts, breite: window.innerWidth,
    text: block ? block.innerText : "" };
};

describe("NETZ · Q-E anlegen — 320 px, aucun défilement horizontal (Chromium)", () => {
  it("bouton, confirmation, résultat : tout tient dans 320 px", async () => {
    const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(basis + SEITE);
    await page.waitForSelector("[data-qe-geste='frage']", { timeout: 90000 });
    const zustaende = [];
    zustaende.push(["knopf", await page.evaluate(messen)]);
    await page.click("[data-qe-geste='frage']");
    await page.waitForSelector("[data-qe-geste='ja']");
    zustaende.push(["frage", await page.evaluate(messen)]);
    await page.click("[data-qe-geste='ja']");
    await page.waitForSelector("[data-qe-pruefen]");
    zustaende.push(["ergebnis", await page.evaluate(messen)]);
    for (const [name, m] of zustaende) {
      expect(m.breite, name).toBe(320);
      expect(m.scroll, `${name} : défilement horizontal`).toBeLessThanOrEqual(0);
      expect(m.body, `${name} : body`).toBeLessThanOrEqual(0);
      expect(m.rechts, `${name} : le bloc dépasse`).toBeLessThanOrEqual(320);
    }
    expect(zustaende[0][1].text).toContain("Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)");
    expect(zustaende[2][1].text).toMatch(/Bitte prüfen/i);
    expect(zustaende[2][1].text).toContain("Aufgaben: 11 neu, 1 schon vorhanden");
    expect(await page.evaluate(() => window.__aufrufe)).toBe(1);
    await page.close();
  }, 180000);
});
