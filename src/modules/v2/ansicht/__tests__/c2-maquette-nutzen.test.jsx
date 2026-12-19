// ============================================================
//  C2-MAQUETTE (lot 29) · écran V2Nutzen (c2-ecran-nutzen, concept 18.6 + 14.5) contre la maquette (MAQUETTE.md, règles
//  communes et Selbstständigkeit : par domaine, Lohn exclu). Le VRAI hôte V2PilotTor → V2Pilot → nutzenDazu, clés
//  concept:v2_pilot_1219 + concept:v2_ecran_nutzen_1219 + moteurs concept:v2_messen_1219 / concept:v2_niveau4_1219 AN,
//  profil chefin : 390 et 1440, clair et sombre — sous le Pilot, cadre « neu · V2 », « nicht gemessen » / « nicht gelesen »
//  jamais 0, Lohn sans montant, contrastes, pas de px, pas de défilement en largeur, aucun réseau. Disposition : rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import "../../../../lib/rechte.js"; import "../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans kern/appTor.js (V2Pilot les lit par la porte)
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";   import * as __torRechte from "src/lib/rechte.js"; import * as __torProfile from "src/lib/fixProfileSicht1216.js"; import * as __torFaul from "src/components/FaulerBildschirm.jsx";   // A61 : la scène remplit la porte appTor comme l'app (forme « from », seule réécrite par buendeln)
import { appTorSetzen as __torSetzen, appTorTeil as __torTeil } from "src/modules/v2/kern/appTor.js"; import { createElement as __torH } from "react"; __torSetzen({ faul: __torFaul.default, h: __torH, hatRecht: __torRechte.hatRecht, meineProfile: __torProfile.meineProfile }); window.__porteLeer = () => ["faul", "h", "hatRecht", "meineProfile"].filter((k) => typeof __torTeil(k) !== "function");   // I146b : porte A61 remplie EXPLICITEMENT (le dépôt en effet de bord peut ne pas s'exécuter dans l'iife)
window.__zeigen = (drole, motoren) => {
  const karte = { "concept:v2_pilot_1219": "an", "concept:v2_ecran_nutzen_1219": "an", ...(motoren ? { "concept:v2_messen_1219": "an", "concept:v2_niveau4_1219": "an" } : {}) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2PilotTor, { ich: { drole } }));
};
`;
const Z = '[data-anker="v2.nutzen"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · V2Nutzen (concept 18.6, 14.5) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/nutzen/V2Nutzen.jsx", "src/modules/v2/ansicht/nutzen/schalter.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) for (const motoren of [true, false]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}-${motoren ? "motoren-an" : "motoren-aus"}`;
    it(`chefin · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate((m) => window.__zeigen("chefin", m), motoren);
      expect(await page.evaluate(() => window.__porteLeer()), "porte A61 : faul, h, hatRecht, meineProfile sont des fonctions").toEqual([]);   // I146b
      await page.locator(Z).waitFor();
      expect((await page.locator(Z).innerText()).trim().length, "écran monté, non vide").toBeGreaterThan(0);   // I146b
      expect(await page.locator(`${Z} .v2e-neu .v2e-marke`).count(), wo).toBe(1);
      expect(await page.evaluate((z) => { const k = document.querySelector('[data-anker="v2.pilot"]'); const s = document.querySelector(z); return !!(k && (k.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)); }, Z), `${wo} : sous le Pilot`).toBe(true);
      const text = await page.locator(Z).innerText();
      expect(text).toMatch(/nicht gemessen|nicht gelesen/);
      expect(text).not.toMatch(/€/);
      expect(await page.locator(`${Z} button`).count()).toBe(0);
      expect(await page.locator(`${Z} [data-v2n-nutzen]`).getAttribute("data-motor")).toBe(motoren ? "an" : "aus");
      if (motoren) expect(await page.evaluate((z) => { const h4 = document.querySelector(`${z} [data-v2n-ausgang]`); const h3 = document.querySelector(`${z} [data-v2n-nutzen] h3`); return parseFloat(getComputedStyle(h4).fontSize) <= parseFloat(getComputedStyle(h3).fontSize); }, Z), `${wo} : h4 pas plus grand que h3`).toBe(true);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
  it("profil Disposition : l'écran n'existe pas", async (ctx) => {
    if (!b.browser) return ctx.skip(b.grund);
    const page = await seite(b, { breite: 1440, dunkel: false });
    await page.evaluate(() => window.__zeigen("disposition", true));
    expect(await page.evaluate(() => window.__porteLeer()), "porte A61 : faul, h, hatRecht, meineProfile sont des fonctions").toEqual([]);   // I146b
    await page.waitForTimeout(300);
    expect(await page.locator(Z).count()).toBe(0);
    await page.context().close();
  }, 60000);
});
