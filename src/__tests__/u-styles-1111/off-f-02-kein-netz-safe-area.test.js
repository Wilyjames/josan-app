// PR-off-f-02 (M2.p-off-f, 11.11.2026) — VERT depuis src/styles.js:2773 (ligne remplacée : padding haut = 7px + env(safe-area-inset-top)) ;
// avant : 1 rouge. Le bandeau « Kein Netz » (.off-leiste, sticky top:0) passait sous l'encoche dans la PWA iPhone
// (index.html : viewport-fit=cover, barre d'état black-translucent). Chromium ne simule pas env() : le banc lit la règle
// livrée dans le CSSOM de Chromium (la déclaration doit être valide, sinon elle disparaît), aux trois tailles.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { css } from "../../styles.js";

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("PR-off-f-02 · le bandeau hors ligne réserve l'encoche", () => {
  for (const b of [390, 820, 1440]) {
    it(`${b} px · .off-leiste : padding-top valide, avec env(safe-area-inset-top), 7 px sans encoche`, async () => {
      const p = await browser.newPage({ viewport: { width: b, height: 900 } });
      try {
        await p.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${css}</style></head><body><div class="off-leiste" id="o">Kein Netz</div></body></html>`);
        const r = await p.evaluate(() => {
          const regeln = [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((x) => x.selectorText === ".off-leiste");
          return { haut: regeln.map((x) => x.style.paddingTop || x.style.padding).filter(Boolean).pop() || "", calc: getComputedStyle(document.getElementById("o")).paddingTop };
        });
        expect(r.haut).toMatch(/safe-area-inset-top/);
        expect(r.calc).toBe("7px");
      } finally { await p.close(); }
    }, 30000);
  }
});
