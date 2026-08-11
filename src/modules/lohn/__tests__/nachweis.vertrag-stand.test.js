// ============================================================
//  Test final 11.08 · DÉFAUT n°66 — L'EN-TÊTE ANNONÇAIT UN CONTRAT QUE LA
//  PAGE CONTREDISAIT.
//
//  Bloc 12 : « Tous les volumes doivent rester configurables » — le catalogue
//  ne donne que des DÉFAUTS, et `sd.vertragStunden` règle le vrai volume.
//  `vertragMitVolumen` remplace bien `stunden`… mais jamais `label`. Or le
//  libellé porte un nombre : « Vollzeit 168 h ».
//
//  Mesuré à l'écran avec un Vollzeit réglé à 60 h :
//
//      en-tête      « Stand – Arbeitsvertrag: Vollzeit 168 h »
//      panneau AZK  « Sollstunden (Vertrag) 60 »
//
//  Deux nombres qui se contredisent sur la MÊME page d'un document remis au
//  Mitarbeiter. L'écran Stundenlöhne avait déjà la bonne forme :
//  « Vollzeit 168 h → 60 h ».
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";

const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();

const sdMit = (vertragStunden) => normSd({
  mitarbeiter: [{ id: "m1", name: "FINALTEST-MA-01", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
  ...(vertragStunden ? { vertragStunden } : {}),
});

const einsatz = {
  name: "FINALTEST-MA-01", monday: MONTAG, tag: 0, funktion: "100 SI",
  von: "08:00", bis: "16:00", net: 450, baustelle: "FINALTEST-BAU-006",
  wirk: statusWirkung(""), uhrzeit: "08:00-16:00",
};

const nw = (sd, extra = {}) =>
  nachweisMonat({ monat: "2026-08", name: "FINALTEST-MA-01", sd, einsaetze: [einsatz], ...extra });

describe("n°66 · l'en-tête dit le volume RÉELLEMENT appliqué", () => {
  it("① sans réglage, le libellé du catalogue suffit", () => {
    const n = nw(sdMit(null));
    expect(n.kopf.standArbeitsvertrag).toBe("Vollzeit 168 h");
    expect(n.azk.soll).toBe(168);
  });

  it("② volume réglé à 60 h → l'en-tête nomme les DEUX nombres", () => {
    const n = nw(sdMit({ vollzeit_168: 60 }));
    expect(n.kopf.standArbeitsvertrag).toBe("Vollzeit 168 h → 60 h");
  });

  it("③ …et il ne ment plus : l'en-tête et l'AZK s'accordent", () => {
    const n = nw(sdMit({ vollzeit_168: 60 }));
    expect(n.azk.soll).toBe(60);
    // Le défaut, reproduit : l'ancien en-tête s'arrêtait au libellé nu.
    expect(n.kopf.standArbeitsvertrag, "« Vollzeit 168 h » seul était le mensonge")
      .not.toBe("Vollzeit 168 h");
    expect(n.kopf.standArbeitsvertrag).toContain(String(n.azk.soll));
  });

  it("④ un volume réglé ÉGAL au catalogue n'ajoute pas de bruit", () => {
    const n = nw(sdMit({ vollzeit_168: 168 }));
    expect(n.kopf.standArbeitsvertrag).toBe("Vollzeit 168 h");
  });

  it("⑤ n°63 tient : le Soll du bureau garde son libellé nu", () => {
    const n = nw(sdMit({ vollzeit_168: 60 }), { sollStunden: 20 });
    expect(n.kopf.standArbeitsvertrag).toBe("Büro-Soll");
    expect(n.azk.soll).toBe(20);
  });

  it("⑥ n°63 tient aussi sans Soll de bureau hinterlegt", () => {
    const n = nw(sdMit({ vollzeit_168: 60 }), { ohneEigenenSoll: true, sollStunden: null });
    expect(n.kopf.standArbeitsvertrag).toBe("Büro-Soll nicht hinterlegt");
  });
});
