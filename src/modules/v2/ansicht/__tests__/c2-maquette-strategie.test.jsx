// ============================================================
//  C2-MAQUETTE (lot 29) · écran StrategieGF (c2-inverse, concept 8.5) contre la maquette (MAQUETTE.md, Vergleich).
//  Le VRAI hôte V2Vergleich (copie), clés concept:v2_ecran_vergleich_1217 + concept:v2_inverse_1219 AN, profil chefin,
//  390 et 1440, clair et sombre : cadre « neu · V2 », boutons (pas de <select>), aria-pressed, clavier, contrastes,
//  « Std. », « nicht gemessen » pour les coûts, pas de px, pas de défilement en largeur, aucun réseau.
//  Profil Disposition : rien. Données INVENTÉES (Übung).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
window.__zeigen = (drole) => {
  const karte = { "concept:v2_ecran_vergleich_1217": "an", "concept:v2_inverse_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2Vergleich, null));
};
`;
const Z = '[data-anker="v2.strategie"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · StrategieGF (concept 8.5) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/inverse/StrategieGF.jsx", "src/modules/v2/ansicht/inverse/strategieWelt.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`chefin · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate(() => window.__zeigen("chefin"));
      await page.locator(Z).waitFor();
      // la maquette : un ajout V2 = cadre pointillé + marque « neu · V2 », sous le Vergleich existant, bandeau Kopie au-dessus
      expect(await page.locator(`${Z} .v2e-neu .v2e-marke`).count(), wo).toBe(1);
      expect(await page.evaluate((z) => { const v = document.querySelector('[data-anker="v2.vergleich"]'); const s = document.querySelector(z); return !!(v && (v.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)); }, Z)).toBe(true);
      expect(await page.locator("[data-v2-kopie]").count()).toBeGreaterThan(0);
      const text = await page.locator(Z).innerText();
      expect(text).toMatch(/Std\./);
      expect(await page.locator(`${Z} [data-kosten]`).allInnerTexts()).toEqual(["nicht gemessen", "nicht gemessen", "nicht gemessen", "nicht gemessen"]);
      expect(text).not.toMatch(/€/);
      // bureau : options côte à côte (deux colonnes) ; téléphone : une carte par option, empilées
      const spalten = await page.locator(`${Z} [data-optionen]`).evaluate((r) => getComputedStyle(r).gridTemplateColumns.split(" ").length);
      expect(spalten, `${wo} : colonnes`).toBe(breite < 600 ? 1 : 2);
      // le choix du horizon : boutons à état (aria-pressed), jamais une liste
      expect(await page.locator(`${Z} [data-horizont]`).evaluateAll((l) => l.map((x) => x.getAttribute("aria-pressed")))).toEqual(["true", "false"]);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      // geste au clavier : Entrée sur « 90 Tage » change l'état pressé
      await page.locator(`${Z} [data-horizont="90"]`).focus();
      await page.keyboard.press("Enter");
      expect(await page.locator(`${Z} [data-horizont="90"]`).getAttribute("aria-pressed")).toBe("true");
      expect(await pruefen(page, Z, { breite }), `${wo} · 90 Tage`).toEqual([]);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
  it("profil Disposition : l'écran n'existe pas", async (ctx) => {
    if (!b.browser) return ctx.skip(b.grund);
    const page = await seite(b, { breite: 1440, dunkel: false });
    await page.evaluate(() => window.__zeigen("disposition"));
    await page.locator('[data-anker="v2.vergleich"]').waitFor();
    expect(await page.locator(Z).count()).toBe(0);
    await page.context().close();
  }, 60000);
});
