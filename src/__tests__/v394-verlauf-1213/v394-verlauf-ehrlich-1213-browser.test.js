// ============================================================
//  Z1 · V394 (13.12.2026) — « Noch zu wenig Verlauf » MESURÉ dans Chromium (scène browser/v394.jsx) : AVANT (clé AUS) et APRÈS
//  (zwilling:verlauf_ehrlich_1213), 390×900 et 2560×1080, clair et sombre : aucun débord horizontal ; aucun <select>, aucun champ
//  date ; aucun texte technique ; APRÈS : « Verlauf: 1 von 4 Wochen » et l'avertissement au rejeu, « Noch zu wenig Verlauf: 2 bezahlte
//  LN » au Tracker ; AVANT : rien de cela. V394_CAPTURES=<dossier> : les captures.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/v394-verlauf-1213/browser/v394.html";
const CAPTURES = process.env.V394_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(query, [breite, hoehe], name) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector("[data-szene='projekte'] [data-testid='trl-positionen']", { timeout: 90000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => ({ debord: document.documentElement.scrollWidth - window.innerWidth, text: document.body.innerText,
    verboten: document.querySelectorAll("select, input[type='date']").length,
    abdeckung: [...document.querySelectorAll("[data-verlauf-abdeckung]")].map((e) => e.getAttribute("data-verlauf-abdeckung")),
    hinweisBreit: Math.max(0, ...[...document.querySelectorAll("[data-verlauf-abdeckung], [data-verlauf-ehrlich]")].map((e) => e.getBoundingClientRect().right - window.innerWidth)) }));
  if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, `${name}.png`), fullPage: true });
  await page.close();
  return { ...m, fehler };
}

describe("V394 · avant / après, 390 / 2560×1080, clair / sombre", () => {
  for (const g of [[390, 900], [2560, 1080]]) for (const dark of ["0", "1"]) {
    const tag = `${g[0]}-${dark === "1" ? "dunkel" : "hell"}`;
    it(tag, async () => {
      const vor = await messen(`fall=eine&dark=${dark}`, g, `vorher-${tag}`);
      const nach = await messen(`fall=eine&dark=${dark}&an=1`, g, `nachher-${tag}`);
      for (const m of [vor, nach]) {
        expect(m.fehler, tag).toEqual([]);
        expect(m.debord, tag).toBeLessThanOrEqual(0);
        expect(m.hinweisBreit, tag).toBeLessThanOrEqual(0);
        expect(m.verboten, tag).toBe(0);
        expect(m.text).not.toMatch(/zwilling:|verlauf_ehrlich|undefined|NaN|\[object/);
      }
      expect(vor.abdeckung).toEqual([]);
      expect(vor.text).not.toContain("Noch zu wenig Verlauf");
      expect(vor.text).not.toContain("von 4 Wochen");
      expect(nach.abdeckung).toEqual(["zu_wenig", "zu_wenig"]);
      expect(nach.text).toContain("Verlauf: 1 von 4 Wochen (seit 04.12.)");
      expect(nach.text).toContain("Noch zu wenig Verlauf: 1 Woche – ein belastbarer Test braucht mindestens 2 Wochen.");
      expect(nach.text).toContain("Noch zu wenig Verlauf: 2 bezahlte LN – Prognose für Reichweite und Nachtrag-Bedarf ab 3.");
    }, 180000);
  }
  it("kein / voll (390, hell)", async () => {
    const k = await messen("fall=kein&an=1", [390, 900], "nachher-kein-390-hell");
    expect(k.abdeckung).toEqual(["kein", "kein"]); expect(k.text).toContain("Noch kein Verlauf");
    const v = await messen("fall=voll&an=1", [390, 900], "nachher-voll-390-hell");
    expect(v.abdeckung).toEqual(["genug", "genug"]); expect(v.text).toContain("Verlauf: 4 von 4 Wochen"); expect(v.text).not.toContain("Noch zu wenig Verlauf: 1 Woche");
  }, 180000);
});
