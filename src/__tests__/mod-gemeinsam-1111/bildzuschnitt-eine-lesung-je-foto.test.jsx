// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G6 — LA FENÊTRE DE RECADRAGE, UNE LECTURE PAR PHOTO (photo de groupe Team).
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

let c, mit, ohneTt;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) { mit = await buendeln(buehne(true)); ohneTt = await buendeln(buehne(false)); } }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!c.browser) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); } return false; };
const elternNeu = async (page, n) => { for (let i = 0; i < n; i++) { await page.evaluate(() => window.__elternNeu()); await page.waitForTimeout(60); } };

describe("BildZuschnitt · G6 une lecture par photo", () => {
  for (const [nom, mitTt] of [["avec tt (les appelants de la maison)", true], ["sans tt (le défaut)", false]]) {
    it(nom + " : le parent se re-rend cinq fois, la photo n'est lue qu'une fois et le cadrage reste", async () => {
      if (ohne()) return;
      const page = await c.seite(mitTt ? mit : ohneTt);
      await page.waitForSelector(BILD_DA);
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => window.__urls)).toBe(1);
      await page.fill('[data-anker="bild.zuschnitt.zoom"]', "2");
      const src0 = await page.getAttribute(BILD_DA, "src");
      await elternNeu(page, 5);
      expect(await page.evaluate(() => window.__urls)).toBe(1);
      expect(await page.getAttribute(BILD_DA, "src")).toBe(src0);
      expect(await page.inputValue('[data-anker="bild.zuschnitt.zoom"]')).toBe("2");
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
  it("témoin : une photo illisible appelle toujours `onAbbrechen` (le dernier donné), une fois", async () => {
    if (ohne()) return;
    const page = await c.seite(mit.replace('c.toBlob((b) => setDatei(b))', 'setDatei(new Blob(["kein Bild"], { type: "image/png" }))'));
    await page.waitForFunction(() => window.__zu > 0);
    await page.waitForTimeout(150);
    expect(await page.evaluate(() => window.__zu)).toBe(1);
    await page.context().close();
  }, 60000);
});
