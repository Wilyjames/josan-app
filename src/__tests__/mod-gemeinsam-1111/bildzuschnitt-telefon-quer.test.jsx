// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G8 — LA FENÊTRE DE RECADRAGE, TÉLÉPHONE COUCHÉ (photo de groupe Team).
//  Relevés dans Chromium, avec le vrai composant :
//  G6  la photo était RELUE (createObjectURL + décodage + nouvel <img>) à chaque rendu du parent — les trois
//      appelants passent un `onAbbrechen` neuf à chaque rendu, et l'effet de lecture en dépendait ; sans la prop
//      `tt`, le défaut `(s) => s` faisait même une boucle sans fin (24 lectures avant le premier geste, 126 après
//      trois rendus). Voulu : UNE lecture par photo choisie.
//  G7  double tap sur « Übernehmen » : `onFertig` partait deux fois → deux envois de la photo (server.bildSetzen).
//  G8  téléphone couché (740 × 360) : « Übernehmen » était à y = 375…419 pour un écran de 360, et le voile fixe
//      ne défile pas : le bouton était hors d'atteinte. Voulu : on l'atteint en faisant défiler, sans perdre le haut.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { buehne, BILD_DA } from "./_bildzuschnitt-buehne.js";
import { css } from "../../styles.js";   // la vraie feuille (box-sizing, boutons) : les mesures sont celles de l'app

let c, mit;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) mit = await buendeln(buehne(true)); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!c.browser) { console.warn("[mod-gemeinsam] kein Chromium — übersprungen: " + c.grund); return true; } return false; };

describe("BildZuschnitt · G8 téléphone couché", () => {
  it("740 × 360 : « Übernehmen » s'atteint en défilant, le titre reste joignable, la page ne déborde pas en largeur", async () => {
    if (ohne()) return;
    const page = await c.seite(mit, { breite: 740, hoehe: 360, touch: true, css });
    await page.waitForSelector(BILD_DA);
    const lage = () => page.evaluate(() => {
      const r = (s) => { const x = document.querySelector(s).getBoundingClientRect(); return { o: Math.round(x.top), u: Math.round(x.bottom) }; };
      return { ok: r('[data-anker="bild.zuschnitt.ok"]'), dialog: r("[role=dialog]"), hoehe: innerHeight, breit: document.documentElement.scrollWidth <= innerWidth };
    });
    const oben = await lage();
    expect(oben.dialog.o).toBeGreaterThanOrEqual(0);                 // le haut n'est pas coupé
    await page.evaluate(() => { const v = document.querySelector('[data-anker="bild.zuschnitt"]'); v.scrollTop = v.scrollHeight; });
    const unten = await lage();
    expect(unten.ok.u).toBeLessThanOrEqual(unten.hoehe);             // le bouton entier dans l'écran
    expect(unten.ok.o).toBeGreaterThanOrEqual(0);
    expect(unten.breit).toBe(true);
    await page.click('[data-anker="bild.zuschnitt.ok"]');            // et il répond
    expect(await page.evaluate(() => window.__fertig.length)).toBe(1);
    await page.context().close();
  }, 60000);
  it("témoin : debout (360 × 740) et au bureau, rien ne défile et la fenêtre reste centrée", async () => {
    if (ohne()) return;
    for (const [breite, hoehe] of [[360, 740], [1280, 900]]) {
      const page = await c.seite(mit, { breite, hoehe, css });
      await page.waitForSelector(BILD_DA);
      const m = await page.evaluate(() => { const v = document.querySelector('[data-anker="bild.zuschnitt"]'), d = document.querySelector("[role=dialog]").getBoundingClientRect(); return { defile: v.scrollHeight > v.clientHeight, ecartV: Math.abs((d.top + d.bottom) / 2 - innerHeight / 2), ecartH: Math.abs((d.left + d.right) / 2 - innerWidth / 2), dansLargeur: d.left >= 0 && d.right <= innerWidth, lateral: getComputedStyle(v).overflowX }; });
      // Le voile ne défile jamais de côté : à 360 px la fenêtre mesure 332 px pour 328 de place (le carré = largeur − 64,
      // formule épinglée par komm-12, quand le cadre en coûte 68) — 2 px d'écart au centre, relevés AVANT cette correction.
      expect(m, breite + "×" + hoehe).toEqual({ defile: false, ecartV: expect.any(Number), ecartH: expect.any(Number), dansLargeur: true, lateral: "hidden" });
      expect(m.ecartV).toBeLessThanOrEqual(1); expect(m.ecartH).toBeLessThanOrEqual(2);
      await page.context().close();
    }
  }, 60000);
});
