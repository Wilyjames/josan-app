// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G12 — AU TÉLÉPHONE, LA FENÊTRE DE RECADRAGE TIENT DANS SA MARGE.
//  Le carré valait « largeur − 64 » alors que son cadre en coûte 68 (voile 16 + 16, fenêtre 18 + 18) :
//  à 360 px la fenêtre mesurait 332 px pour 328 de place — marge 16 à gauche, 12 à droite, et 4 px de
//  contenu hors du voile (relevé Chromium : scrollWidth 364 pour 360). Voulu : 16 px de chaque côté.
//  La décision de le propriétaire (« le carré suit l'écran », 240 → 440 px) reste entière.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { buehne, BILD_DA } from "./_bildzuschnitt-buehne.js";
import { css } from "../../styles.js";

let c, mit;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) mit = await buendeln(buehne(true)); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const messen = async (breite, hoehe) => {
  const page = await c.seite(mit, { breite, hoehe, css });
  await page.waitForSelector(BILD_DA);
  const m = await page.evaluate(() => { const v = document.querySelector('[data-anker="bild.zuschnitt"]'), d = document.querySelector("[role=dialog]").getBoundingClientRect(), f = document.querySelector('[data-anker="bild.zuschnitt.feld"]').getBoundingClientRect(); return { links: Math.round(d.left), rechts: Math.round(innerWidth - d.right), ueber: v.scrollWidth - v.clientWidth, feld: Math.round(f.width), feldHoch: Math.round(f.height) }; });
  await page.context().close();
  return m;
};

describe("BildZuschnitt · G12 la marge du téléphone", () => {
  it("360 × 740 et 320 × 640 : 16 px de chaque côté, rien ne dépasse du voile, le carré reste carré", async () => {
    if (!c.browser) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); }
    expect(await messen(360, 740)).toEqual({ links: 16, rechts: 16, ueber: 0, feld: 292, feldHoch: 292 });
    expect(await messen(320, 640)).toEqual({ links: 16, rechts: 16, ueber: 0, feld: 252, feldHoch: 252 });
  }, 60000);
  it("390 × 844 : pareil (carré 322) ; témoin : au bureau le carré garde ses 440 px", async () => {
    if (!c.browser) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); }
    expect((await messen(1280, 900)).feld).toBe(440);
    expect(await messen(390, 844)).toEqual({ links: 16, rechts: 16, ueber: 0, feld: 322, feldHoch: 322 });
  }, 60000);
});
