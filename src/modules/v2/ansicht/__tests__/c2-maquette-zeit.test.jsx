// ============================================================
//  C2-MAQUETTE (lot 29) · écran V2ZeitBand (c2-ecran-zeit, concept 13.1, 13.2, 13.5) contre la maquette (MAQUETTE.md,
//  Wochenplan KW 51 : l'ajout V2 au-dessus du plan, mêmes mots). Le VRAI hôte V2WochenplanBand (via PlanZwilling),
//  clés concept:v2_ecran_wochenplan_1217 + concept:v2_ecran_zeit_1219 + concept:v2_zeit_genau_1219 AN, copie : 390 et 1440,
//  clair et sombre — Bezugszeit en bande collée, six vues par boutons (aria-pressed, jamais <select>), « Std. » jamais « h »,
//  quatre dates en Europe/Berlin, « nicht gelesen » / « nicht gemessen », clavier, contrastes, pas de px, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
window.__zeigen = () => {
  const karte = { "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_zeit_1219": "an", "concept:v2_zeit_genau_1219": "an" };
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

describe("C2-MAQUETTE · V2ZeitBand (concept 13.1, 13.2, 13.5) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/zeit/V2ZeitBand.jsx", "src/modules/v2/ansicht/zeit/kopie.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Wochenplan · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(Z).waitFor();
      expect(await page.locator(`${Z} .v2e-marke`).count(), wo).toBeGreaterThan(0);
      expect(await page.locator(`${Z} [data-v2-kopie]`).count()).toBe(1);
      expect(await page.evaluate((z) => { const w = document.querySelector('[data-anker="v2.wochenplan.band"]'); const s = document.querySelector(z); return !!(w && (s.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_FOLLOWING)); }, Z), `${wo} : au-dessus du Wochenplan`).toBe(true);
      expect(await page.locator(`${Z} [data-v2z-bezug]`).evaluate((x) => getComputedStyle(x).position)).toBe("sticky");
      expect(await page.locator(`${Z} [data-geste=v2z-sicht]`).evaluateAll((l) => l.map((x) => x.getAttribute("aria-pressed")))).toEqual(["false", "true", "false", "false", "false", "false"]);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      for (const s of ["30t", "rueck7"]) {
        await page.locator(`${Z} [data-sicht="${s}"]`).focus(); await page.keyboard.press("Enter");
        expect(await page.locator(Z).getAttribute("data-sicht")).toBe(s);
        expect(await pruefen(page, Z, { breite }), `${wo} · ${s}`).toEqual([]);
      }
      expect(await page.locator(`${Z} [data-v2z-hinweis]`).count()).toBe(1);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
});
