// ============================================================
//  C2-MAQUETTE (lot 29) · écran Choix (c2-ecran-choix, concept 7.5 + 8.2) contre la maquette (MAQUETTE.md, Vergleich).
//  Le VRAI hôte V2Vergleich (copie), clés concept:v2_ecran_vergleich_1217 + concept:v2_inverse_1219 + concept:v2_ecran_choix_1219
//  + concept:v2_faisable_1219 (la carte 7.5 passe par la porte du moteur, I51)
//  AN, profil chefin (mitChoix par-dessus mitStrategie), 390 et 1440, clair et sombre : cadres « neu · V2 », choix par boutons
//  (aria-pressed, jamais <select>), trois niveaux de certitude, coûts « nicht gemessen », clavier, contrastes, pas de px,
//  pas de défilement en largeur, aucun réseau. Données INVENTÉES (Übung).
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
  // C2-FAISABLE-ROUGE (I51) : la carte 7.5 rappelle le moteur de la demande par sa porte → sa clé « an » aussi.
  const karte = { "concept:v2_ecran_vergleich_1217": "an", "concept:v2_inverse_1219": "an", "concept:v2_ecran_choix_1219": "an", "concept:v2_faisable_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2Vergleich, null));
};
`;
const Z = '[data-anker="v2.choix"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · Choix (concept 7.5, 8.2) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/choix/Choix.jsx", "src/modules/v2/ansicht/choix/choixWelt.js", "src/modules/v2/ansicht/choix/schalter.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`chefin · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate(() => window.__zeigen("chefin"));
      await page.locator(Z).waitFor();
      expect(await page.locator(`${Z} .v2e-neu .v2e-marke`).count(), wo).toBe(2);
      // sous le Vergleich et sous la Strategie (ordre des raccords)
      expect(await page.evaluate((z) => { const v = document.querySelector('[data-anker="v2.strategie"]'); const s = document.querySelector(z); return !!(v && (v.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)); }, Z)).toBe(true);
      expect(await page.locator(`${Z} [data-stufe-zeile]`).count()).toBe(3);
      expect(await page.locator(`${Z} [data-stufe-zeile][aria-current=step]`).count()).toBe(1);
      expect(await page.locator(`${Z} [data-kosten]`).allInnerTexts()).toSatisfy((l) => l.length > 0 && l.every((x) => !/(^|[^\d])0(,0+)?\s?€/.test(x)));
      // dates allemandes à l'écran (jamais AAAA-MM-JJ), un seul numéro par variante
      expect(await page.locator(Z).innerText(), wo).not.toMatch(/\b\d{4}-\d\d-\d\d\b/);
      expect(await page.locator(`${Z} [data-variante]`).evaluateAll((l) => l.map((x) => getComputedStyle(x).listStyleType)), wo).toSatisfy((l) => l.length === 3 && l.every((x) => x === "none"));
      // bureau : variantes côte à côte (3 colonnes) ; téléphone : empilées
      expect(await page.locator(`${Z} .v2c-reihe`).evaluate((r) => getComputedStyle(r).display === "grid" ? getComputedStyle(r).gridTemplateColumns.split(" ").length : 1), wo).toBe(breite < 600 ? 1 : 3);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      // gestes au clavier : Fuhrpark nicht gelesen → la certitude baisse ; Vorrang Kosten → l'état pressé suit
      const vor = await page.locator(`${Z} [data-choix=gewissheit]`).getAttribute("data-stufe");
      await page.locator(`${Z} [data-fuhrpark=fehlt]`).focus(); await page.keyboard.press("Enter");
      expect(await page.locator(`${Z} [data-fuhrpark=fehlt]`).getAttribute("aria-pressed")).toBe("true");
      expect(Number(await page.locator(`${Z} [data-choix=gewissheit]`).getAttribute("data-stufe"))).toBeLessThanOrEqual(Number(vor));
      const knoepfe = page.locator(`${Z} [data-vorrang-knopf]`);
      await knoepfe.last().focus(); await page.keyboard.press("Enter");
      expect(await knoepfe.last().getAttribute("aria-pressed")).toBe("true");
      expect(await pruefen(page, Z, { breite }), `${wo} · nach Gesten`).toEqual([]);
      expect(await page.locator(Z).innerText(), `${wo} · nach Gesten`).not.toMatch(/\b\d{4}-\d\d-\d\d\b/);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
});
