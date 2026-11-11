// ============================================================
//  11.11.2026 · REV-PWA 3 — banc manquant de MOD-PWA 2 (P2b) : la pastille
//  du geste « tirer pour actualiser » (ziehenZumAktualisieren.js) reçut la
//  même largeur que « App aktualisiert », sans banc. Chromium réel, vrai
//  geste au doigt : à 360 px elle tient sur une ligne, centrée, dans l'écran.
//  Avant la correction : 180 px de large, texte sur deux lignes.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import fs from "node:fs";

const quelle = (f) => fs.readFileSync(new URL("../../modules/pwa/" + f, import.meta.url), "utf8").replace(/^import [^\n]*\n/gm, "").replace(/export /g, "");
const HTML = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;height:2000px"><p id="z">Plan</p></body></html>';
let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("REV-PWA 3 · pastille du geste au téléphone", () => {
  for (const breite of [360, 320]) {
    it(breite + " px : « Loslassen zum Aktualisieren » tient dans l'écran, centrée, sans débordement", async () => {
      const page = await browser.newPage({ viewport: { width: breite, height: 700 }, hasTouch: true, isMobile: true });
      await page.route("http://pwa.test/", (r) => r.fulfill({ contentType: "text/html", body: HTML }));
      await page.goto("http://pwa.test/");
      const src = quelle("neue-version.js") + ";" + quelle("ziehenZumAktualisieren.js") +
        ";Object.defineProperty(navigator,'standalone',{value:true});ziehenZumAktualisierenInstallieren({ neuladen(){} });";
      const m = await page.evaluate((s) => {
        new Function(s)();
        const z = document.getElementById("z");
        const t = (y) => new Touch({ identifier: 1, target: z, clientX: 100, clientY: y });
        window.dispatchEvent(new TouchEvent("touchstart", { touches: [t(50)] }));
        window.dispatchEvent(new TouchEvent("touchmove", { touches: [t(170)] }));
        const el = document.querySelector('[data-anker="pwa.ziehen"]');
        const q = el.getBoundingClientRect();
        return { text: el.textContent, l: q.left, r: q.right, h: q.height, lh: parseFloat(getComputedStyle(el).lineHeight), sw: document.documentElement.scrollWidth };
      }, src);
      await page.close();
      expect(m.text).toBe("↻ Loslassen zum Aktualisieren");
      expect(Math.round((m.h - 16) / m.lh)).toBe(1);
      expect(m.l).toBeGreaterThanOrEqual(12);
      expect(m.r).toBeLessThanOrEqual(breite - 12);
      expect(Math.abs((m.l + m.r) / 2 - breite / 2)).toBeLessThan(1);
      expect(m.sw).toBeLessThanOrEqual(breite);
    });
  }
});
