// ============================================================
//  C2-MAQUETTE (lot 29) · écran V2Tafel (c2-ecran-tafel, concept 6.4 + 6.2) contre la maquette (MAQUETTE.md, Lage :
//  « une phrase, une valeur, une action, le détail sous le chiffre »). Le VRAI hôte V2LageKopf (monde inventé
//  hotfix-regler-1213), clés concept:v2_ecran_lage_1217 + concept:v2_ecran_tafel_1219 + concept:v2_chiffres_1219 AN, copie :
//  390 et 1440, clair et sombre — sous la Lage, cadre « neu · V2 », bandeau Kopie, Zähler/Nenner, « nicht gelesen »
//  jamais 0, icône + mot (jamais la couleur seule), contrastes, pas de px, pas de défilement en largeur, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";   import * as __torRechte from "src/lib/rechte.js"; import * as __torProfile from "src/lib/fixProfileSicht1216.js"; import * as __torFaul from "src/components/FaulerBildschirm.jsx";   // A61 : la scène remplit la porte appTor comme l'app (forme « from », seule réécrite par buendeln)
import { appTorSetzen as __torSetzen, appTorTeil as __torTeil } from "src/modules/v2/kern/appTor.js"; import { createElement as __torH } from "react"; __torSetzen({ faul: __torFaul.default, h: __torH, hatRecht: __torRechte.hatRecht, meineProfile: __torProfile.meineProfile }); window.__porteLeer = () => ["faul", "h", "hatRecht", "meineProfile"].filter((k) => typeof __torTeil(k) !== "function");   // I146b : porte A61 remplie EXPLICITEMENT (le dépôt en effet de bord peut ne pas s'exécuter dans l'iife)
window.__zeigen = () => {
  const karte = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }));
};
`;
const Z = '[data-anker="v2.lage.tafel"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · V2Tafel (concept 6.4, 6.2) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/tafel/stil.js", "src/modules/v2/ansicht/tafel/tafelWelt.js", "src/modules/v2/ansicht/tafel/tafelHost.jsx"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Lage · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      expect(await page.evaluate(() => window.__porteLeer()), "porte A61 : faul, h, hatRecht, meineProfile sont des fonctions").toEqual([]);   // I146b
      await page.locator(Z).waitFor();
      expect((await page.locator(Z).innerText()).trim().length, "écran monté, non vide").toBeGreaterThan(0);   // I146b
      expect(await page.locator(`${Z} .v2e-neu .v2e-marke`).count(), wo).toBe(1);
      expect(await page.locator(`${Z} [data-v2-kopie]`).count()).toBe(1);
      expect(await page.evaluate((z) => { const k = document.querySelector('[data-anker="v2.lage.kopf"]'); const s = document.querySelector(z); return !!(k && (k.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)); }, Z), `${wo} : sous la Lage`).toBe(true);
      // maquette (Lage) : le détail est replié sous le chiffre ; on l'ouvre au clavier
      expect(await page.locator(`${Z} [data-v2t-detail]`).evaluate((d) => d.open), `${wo} : replié`).toBe(false);
      await page.locator(`${Z} [data-v2t-detail] > summary`).focus(); await page.keyboard.press("Enter");
      expect(await page.locator(`${Z} [data-v2t-detail]`).evaluate((d) => d.open)).toBe(true);
      expect(await page.locator(`${Z} [data-v2t-kz]`).count()).toBe(8);
      // jamais 0 à la place d'une valeur non lue
      const nichtGelesen = await page.locator(`${Z} [data-v2t-kz][data-zustand=nicht_gelesen] b`).allInnerTexts();
      for (const t of nichtGelesen) expect(t, wo).toMatch(/nicht gelesen|nicht gemessen/);
      // les deux axes : icône + mot
      const urteile = await page.locator(`${Z} .v2t-urteil`).evaluateAll((l) => l.map((x) => [!!x.querySelector("svg"), x.innerText.trim()]));
      expect(urteile.length).toBeGreaterThan(0);
      for (const [svg, w] of urteile) { expect(svg).toBe(true); expect(w).toMatch(/^trägt (k)?eine Entscheidung$/); }
      expect(await page.locator(Z).innerText()).not.toMatch(/€/);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
});
