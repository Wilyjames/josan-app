// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G7 — LA FENÊTRE DE RECADRAGE, UN SEUL ENVOI (photo de groupe Team).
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

let c, mit;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) mit = await buendeln(buehne(true)); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!c.browser) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); } return false; };

describe("BildZuschnitt · G7 « Übernehmen » n'envoie qu'une fois", () => {
  it("double tap dans le même instant : un seul `onFertig`, un JPEG", async () => {
    if (ohne()) return;
    const page = await c.seite(mit);
    await page.waitForSelector(BILD_DA);
    await page.evaluate(() => { const k = document.querySelector('[data-anker="bild.zuschnitt.ok"]'); k.click(); k.click(); });
    expect(await page.evaluate(() => window.__fertig)).toEqual(["data:image/jpeg;base64"]);
    await page.context().close();
  }, 60000);
});
