// ============================================================
//  C2-SEUL-ZEITBAND (I122) · V2ZeitBand + « Liste zur Bezugszeit » (13.1, zeitSchnitt) et « Prognosefehler je Horizont »
//  (13.4, fehlerJeHorizont), sur le VRAI hôte V2WochenplanBand (via PlanZwilling), clés concept:v2_ecran_wochenplan_1217 +
//  concept:v2_ecran_zeit_1219 + concept:v2_zeit_genau_1219 + concept:v2_ecran_zeit_schnitt_1219 + concept:v2_zeit_audit13_1219
//  AN, copie : 390 et 1280, clair et sombre — boutons de vue au clavier (la liste suit), correction tardive à part,
//  « nicht gemessen », « Std. » jamais « h », pas de px, pas de défilement en largeur, contrastes, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
window.__zeigen = () => {
  const karte = { "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_zeit_1219": "an", "concept:v2_zeit_genau_1219": "an",
    "concept:v2_ecran_zeit_schnitt_1219": "an", "concept:v2_zeit_audit13_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(ZwVh.PlanZwilling, { weeks: [], week: null, sd: { mitarbeiter: [] } }));
};
`;
const Z = '[data-anker="v2.zeit"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-SEUL-ZEITBAND · liste coupée et erreur par horizon, 390 / 1280", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/zeit/V2ZeitBand.jsx", "src/modules/v2/ansicht/zeit/kopie.js"])).toEqual([]);
  });
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Wochenplan · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(`${Z} [data-v2z-schnitt]`).waitFor();
      expect(await page.locator(`${Z} [data-v2z-fehler] [data-horizont]`).count(), wo).toBe(5);
      expect(await page.locator(`${Z} [data-v2z-fehler] [data-horizont="90t"]`).innerText()).toBe("90 Tage: nicht gemessen");
      expect(await page.locator(`${Z} [data-v2z-schnitt] [data-zeile]`).allInnerTexts()).toEqual(["Einsatz R-A, KW 51 · veröffentlichter Plan · Ergebnis: nicht gemessen"]);
      // téléphone : une colonne ; bureau : horizon | mesure sur deux colonnes
      expect(await page.locator(`${Z} .v2z-tab`).evaluate((t) => getComputedStyle(t).gridTemplateColumns.split(" ").length), wo).toBe(breite < 640 ? 1 : 2);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      // au clavier : Rückblick 7 Tage → ce que Josan savait, la correction tardive à part
      await page.locator(`${Z} [data-sicht=rueck7]`).focus(); await page.keyboard.press("Enter");
      expect(await page.locator(`${Z} [data-v2z-schnitt]`).getAttribute("data-art")).toBe("rueckblick");
      expect(await page.locator(`${Z} [data-spaeter-korrektur]`).innerText()).toBe("Korrektur zu „Einsatz R-A, KW 50“ · eingegangen 10.12.2026 09:00");
      await page.locator(`${Z} [data-sicht="30t"]`).focus(); await page.keyboard.press("Enter");
      expect(await page.locator(`${Z} [data-v2z-schnitt] [data-zeile]`).getAttribute("data-stand")).toBe("annahme");
      expect(await pruefen(page, Z, { breite }), `${wo} 30t`).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      expect(page.anfragen, wo).toEqual([]);
    }, 60000);
  }
});
