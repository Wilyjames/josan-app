// ============================================================
//  C2-MAQUETTE (lot 29) · écran V2StammQualitaet (c2-stammqualitaet, lot F14 — livré NON monté) contre la maquette
//  (règles communes). Rendu SEUL, clé concept:v2_stammqualitaet_1219 AN, `stand` injecté (fiches inventées, même jeu que
//  le banc stammqualitaet-1219) : profil bureau (noms visibles) et sans profil bureau (nombres seulement) ; état non lu
//  (« nicht gelesen », jamais 0) ; 390 et 1440, clair et sombre : volets au clavier, bouton « Zur Fiche » (geste de l'hôte),
//  pas de ville, pas de motif, contrastes, pas de px, dates TT.MM.JJJJ, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2StammQualitaet } from "src/modules/v2/ansicht/stammqualitaet/V2StammQualitaet.jsx";
const sd = { mitarbeiter: [{ id: "m1", name: "Anna A", ort: "Berlin" }, { id: "m2", name: "Ben B" }, { id: "m3", name: "Cem C", aktiv: false },
  { id: "m4", name: "Dora D", austritt: "2026-11-30" }, { id: "m5", name: "Emil E", einsatzbereich: "buero" }, { id: "m6", name: "Fritz F" }] };
const qualis = [{ maId: "m1", name: "SIPO", ablauf: "2027-05-01" }, { maId: "fritz-f", name: "BÜP" }, { maId: "m2", name: "" }];
const fuhrpark = { fahrzeuge: [{ id: "f1", kennzeichen: "B-JO 1", typ: "bus" }, { id: "f2", kennzeichen: "B-JO 2" }, { id: "f3", kennzeichen: "B-JO 3", typ: "lkw" }, { id: "f4", kennzeichen: "B-JO 4", status: "stillgelegt" }],
  fuehrerscheine: { m1: { nummer: "X1", klasse: "B" }, m2: { nummer: "X2", klasse: "" }, m6: { nummer: "" }, m4: { nummer: "X4" } } };
const inventar = Array.from({ length: 16 }, (_, i) => ({ id: "a" + (i + 1), name: "Artikel " + (i + 1), bestand: 3, mindest: i === 0 ? 5 : i === 1 ? "" : i === 2 ? null : 0 }));
window.__zeigen = (art) => {
  const karte = { "concept:v2_stammqualitaet_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  window.__geh = [];
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  const stand = art === "leer" ? null : { sd, qualis, fuhrpark, material: { inventar, bewegungen: [] } };
  window.__root.render(h(V2StammQualitaet, { stand, buero: art === "buero", heute: "2026-12-19", onGehZu: (z) => window.__geh.push(z) }));
};
`;
const Z = '[data-anker="v2.stammqualitaet"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · V2StammQualitaet (F14) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/stammqualitaet/V2StammQualitaet.jsx", "src/modules/v2/stammqualitaet/stammQualitaet.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) for (const art of ["buero", "ohne", "leer"]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}-${art}`;
    it(wo, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate((a) => window.__zeigen(a), art);
      await page.locator(Z).waitFor();
      expect(await page.locator(`${Z} .v2e-neu .v2e-marke`).count(), wo).toBe(1);
      for (const s of await page.locator(`${Z} details > summary`).all()) { await s.focus(); await page.keyboard.press("Enter"); }
      const text = await page.locator(Z).innerText();
      expect(text, wo).not.toMatch(/Berlin|krank|Urlaub|€/);
      if (art === "buero") expect(text).toMatch(/Anna A|Ben B|Fritz F/);
      if (art === "ohne") expect(text).not.toMatch(/Anna A|Ben B|Fritz F/);
      if (art === "leer") { expect(text).toMatch(/nicht gelesen/); expect(text).not.toMatch(/\b0 \/ /); }
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      const k = page.locator(`${Z} [data-geste=v2-stamm-zur-fiche]`).first();
      await k.focus(); await page.keyboard.press("Enter");
      expect((await page.evaluate(() => window.__geh)).length).toBe(1);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
});
