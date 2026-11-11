// ============================================================
//  REVUE gemeinsam 11.11.2026 · R3 — APRÈS LE PINCEMENT, LE DOIGT QUI RESTE DÉPLACE ENCORE.
//  Recadrage de la photo de groupe au téléphone : deux doigts pour zoomer, on en lève un et on
//  cadre avec l'autre — le geste naturel. Avant : lever un doigt mettait `zug` à null, le doigt
//  resté posé ne déplaçait plus rien (il fallait le lever et retoucher). Relevé par de vrais
//  événements tactiles (CDP Input.dispatchTouchEvent) dans Chromium.
// ============================================================
import { describe, it, expect } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { buehne, BILD_DA } from "../mod-gemeinsam-1111/_bildzuschnitt-buehne.js";
import { css } from "../../styles.js";

describe("BildZuschnitt · pincement puis un doigt", () => {
  it("zoom à deux doigts, un doigt levé : l'autre fait glisser la photo", async () => {
    const c = await chromiumOeffnen();
    expect(c.browser, c.grund).toBeTruthy();
    try {
      const page = await c.seite(await buendeln(buehne(true)), { breite: 390, hoehe: 844, touch: true, css });
      await page.waitForSelector(BILD_DA);
      const cdp = await page.context().newCDPSession(page);
      const r = await page.evaluate(() => { const x = document.querySelector('[data-anker="bild.zuschnitt.feld"]').getBoundingClientRect(); return { x: x.left + x.width / 2, y: x.top + x.height / 2 }; });
      const t = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([id, x, y]) => ({ id, x, y })) });
      const lage = () => page.evaluate((s) => { const i = document.querySelector(s); return { l: parseFloat(i.style.left), t: parseFloat(i.style.top), w: parseFloat(i.style.width) }; }, BILD_DA);
      const vorher = await lage();
      await t("touchStart", [[1, r.x - 30, r.y]]);
      await t("touchStart", [[1, r.x - 30, r.y], [2, r.x + 30, r.y]]);
      for (let k = 1; k <= 6; k++) await t("touchMove", [[1, r.x - 30 - 10 * k, r.y], [2, r.x + 30 + 10 * k, r.y]]);
      await t("touchEnd", [[2, r.x + 90, r.y]]);                            // le doigt 2 se lève (CDP : touchEnd nomme le point levé), le 1 reste
      const gezoomt = await lage();
      expect(gezoomt.w).toBeGreaterThan(vorher.w * 1.5);                  // le pincement a zoomé (lu après le lever : le dernier rendu est posé)
      for (let k = 1; k <= 5; k++) await t("touchMove", [[1, r.x - 90 + 10 * k, r.y + 6 * k]]);
      const danach = await lage();
      await t("touchEnd", [[1, r.x - 40, r.y + 30]]);
      expect(danach.l - gezoomt.l).toBeGreaterThan(30);                    // la photo a suivi le doigt resté
      expect(danach.t - gezoomt.t).toBeGreaterThan(20);
      expect(danach.w).toBeCloseTo(gezoomt.w, 0);                           // sans re-zoomer
      expect(page.fehler).toEqual([]);
    } finally { await c.browser.close(); }
  }, 120000);
});
