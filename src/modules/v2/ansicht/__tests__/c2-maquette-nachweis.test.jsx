// ============================================================
//  C2-MAQUETTE (lot 29) · écran V2Nachweis (c2-ressources, concept 7.9) contre la maquette (MAQUETTE.md, Krise A · B · C).
//  Le VRAI hôte V2Krise (copie du ch. 09), clés concept:v2_ecran_krise_1217 + concept:v2_ressourcen_1219 AN, 390 et 1440,
//  clair et sombre : cadre « neu · V2 », bandeau Kopie, verdict = icône + mot, volet « Konflikt » au clavier (aria-expanded),
//  contrastes, « Std. », pas de px, pas de <select>, aucun montant, pas de défilement en largeur, aucun réseau.
//  Données INVENTÉES (kriseWelt.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";   import * as __torRechte from "src/lib/rechte.js"; import * as __torProfile from "src/lib/fixProfileSicht1216.js"; import * as __torFaul from "src/components/FaulerBildschirm.jsx";   // A61 : la scène remplit la porte appTor comme l'app (forme « from », seule réécrite par buendeln)
import { appTorSetzen as __torSetzen, appTorTeil as __torTeil } from "src/modules/v2/kern/appTor.js"; import { createElement as __torH } from "react"; __torSetzen({ faul: __torFaul.default, h: __torH, hatRecht: __torRechte.hatRecht, meineProfile: __torProfile.meineProfile }); window.__porteLeer = () => ["faul", "h", "hatRecht", "meineProfile"].filter((k) => typeof __torTeil(k) !== "function");   // I146b : porte A61 remplie EXPLICITEMENT (le dépôt en effet de bord peut ne pas s'exécuter dans l'iife)
window.__zeigen = () => {
  const karte = { "concept:v2_ecran_krise_1217": "an", "concept:v2_ressourcen_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2Krise, null));
};
`;
const Z = '[data-anker="v2.nachweis"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · V2Nachweis (concept 7.9) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/ressourcen/V2Nachweis.jsx", "src/modules/v2/ansicht/ressourcen/nachweisHost.jsx", "src/modules/v2/ressourcen/nachweisDokument.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Disposition · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      expect(await page.evaluate(() => window.__porteLeer()), "porte A61 : faul, h, hatRecht, meineProfile sont des fonctions").toEqual([]);   // I146b
      await page.locator(`${Z} [data-engagement]`).first().waitFor();
      expect((await page.locator(Z).innerText()).trim().length, "écran monté, non vide").toBeGreaterThan(0);   // I146b
      // la maquette : ajout V2 marqué, sous la Krise existante, bandeau « Kopie » dans l'ajout
      expect(await page.locator(`${Z} .v2e-neu .v2e-marke`).count(), wo).toBe(1);
      expect(await page.locator(`${Z} [data-v2-kopie]`).count()).toBe(1);
      expect(await page.evaluate((z) => { const k = document.querySelector('[data-anker="v2.krise"]'); const s = document.querySelector(z); return !!(k && (k.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)); }, Z)).toBe(true);
      // verdict : icône ET mot, jamais la couleur seule
      const chips = await page.locator(`${Z} [data-engagement] .v2e-vd`).evaluateAll((l) => l.map((x) => ({ svg: !!x.querySelector("svg"), wort: x.innerText.trim() })));
      expect(chips.length).toBeGreaterThan(0);
      for (const c of chips) { expect(c.svg).toBe(true); expect(c.wort).toMatch(/^(bereit|zu bestätigen|nicht möglich)$/); }
      const text = await page.locator(Z).innerText();
      expect(text).toMatch(/Std\./);
      expect(text).not.toMatch(/€|krank|Urlaub|Krankheit/);
      // document lisible en allemand (concept 7.9) : aucun code interne de preuve ou de motif à l'écran
      const umschalten = () => page.locator(Z).evaluate((z) => { z.querySelectorAll("[data-konflikt]").forEach((k) => k.click()); return new Promise((ok) => setTimeout(() => ok(z.innerText), 50)); });
      const codes = (await umschalten()).match(/\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b/g);
      await umschalten();   // volets refermés
      expect(codes, `${wo} : codes bruts`).toBeNull();
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      // volet « Konflikt » : au clavier, aria-expanded suit
      const k = page.locator(`${Z} [data-konflikt]`).first();
      if (await k.count()) {
        expect(await k.getAttribute("aria-expanded")).toBe("false");
        await k.focus(); await page.keyboard.press("Enter");
        expect(await k.getAttribute("aria-expanded")).toBe("true");
        expect(await page.locator(`${Z} [data-konflikt-detail]`).count()).toBe(1);
        expect(await pruefen(page, Z, { breite }), `${wo} · Konflikt offen`).toEqual([]);
        expect(await page.locator(`${Z} [data-konflikt-detail]`).innerText()).toMatch(/Zulässige Ausschlussgründe: [A-ZÄÖÜ][a-zäöüß]/);
      }
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
});
