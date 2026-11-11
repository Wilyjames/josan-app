// ============================================================
//  11.11.2026 · MOD-PWA 2 — LA PASTILLE « App aktualisiert » TIENT SUR UNE
//  LIGNE AU TÉLÉPHONE. Chromium réel : `position:fixed; left:50%` sans
//  largeur ne laissait à la pastille que la MOITIÉ de l'écran (180 px à
//  360, 160 px à 320) — le texte se cassait sur deux ou trois lignes dans
//  une forme de pilule. Mesuré avant : 360 → 180×49 ; 320 → 160×65.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import fs from "node:fs";

const quelle = (f) => fs.readFileSync(new URL("../../modules/pwa/" + f, import.meta.url), "utf8").replace(/^import [^\n]*\n/gm, "").replace(/export /g, "");
const HTML = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"></body></html>';
let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(breite, skript, anker) {
  const page = await browser.newPage({ viewport: { width: breite, height: 700 } });
  await page.route("http://pwa.test/", (r) => r.fulfill({ contentType: "text/html", body: HTML }));
  await page.goto("http://pwa.test/");
  const m = await page.evaluate(([src, a]) => {
    new Function(src)();
    const el = document.querySelector('[data-anker="' + a + '"]');
    const q = el.getBoundingClientRect();
    const zeile = parseFloat(getComputedStyle(el).lineHeight);
    return { l: q.left, r: q.right, h: q.height, zeilen: Math.round((q.height - 18) / zeile), sw: document.documentElement.scrollWidth };
  }, [skript, anker]);
  await page.close();
  return m;
}

describe("MOD-PWA 2 · largeur de la pastille", () => {
  const hinweis = quelle("updateHinweis.js") + '; sessionStorage.setItem(UPDATE_HINWEIS_KEY, "b"); updateHinweisZeigen({ ms: 60000 });';
  for (const breite of [360, 412]) {
    it(breite + " px : une seule ligne, dans l'écran, centrée", async () => {
      const m = await messen(breite, hinweis, "pwa.aktualisiert");
      expect(m.zeilen).toBe(1);
      expect(m.l).toBeGreaterThanOrEqual(12);
      expect(m.r).toBeLessThanOrEqual(breite - 12);
      expect(Math.abs((m.l + m.r) / 2 - breite / 2)).toBeLessThan(1);
      expect(m.sw).toBeLessThanOrEqual(breite);
    });
  }
  it("320 px : au plus deux lignes, 12 px de marge de chaque côté, aucun débordement", async () => {
    const m = await messen(320, hinweis, "pwa.aktualisiert");
    expect(m.zeilen).toBeLessThanOrEqual(2);
    expect(m.l).toBeGreaterThanOrEqual(12);
    expect(m.r).toBeLessThanOrEqual(308);
    expect(m.sw).toBeLessThanOrEqual(320);
  });
});
