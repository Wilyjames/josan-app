// ============================================================
//  S-050 · LES COÛTS DE NUITÉE ARRIVENT CHEZ LE STATISTIKER —
//  UNE SEULE FOIS, SUR LA BONNE BAUSTELLE.
//
//  Mesuré à l'écran (Kosten-Zuordnung), FINALTEST-UK-01, 3 000 €/mois,
//  12 places, août 2026 :
//
//      Unterkunft UK-01 · 2026-08 (FINALTEST-BAU-001)     450,00 €
//      Unterkunft UK-01 · 2026-08 (FINALTEST-BAU-002)     300,00 €
//      Leerstand  UK-01 · 2026-08                       2 250,00 €
//                                                   ──────────────
//                                                     3 000,00 €
//
//  Le calcul se refait à la main : BAU-001 occupe 3 places du 11 au 31
//  (63 nuits-places), BAU-002 en occupe 2 du 17 au 31 (30) → 93 sur
//  12 × 31 = 372, soit **25 %** du mois réellement utilisé. 3 000 × 25 % =
//  750 €, répartis 3:2 entre les deux chantiers → 450 / 300. Le reste,
//  2 250 €, est du Leerstand.
//
//  Et le bandeau de la Rentabilität le confirme au même instant :
//  « — 2250,00 € nicht umgelegt (Gemeinkosten, bewusst keiner Baustelle) ».
//
//  **PASS, sans défaut.** Ce banc garde ce qui compte : la somme des parts
//  et du Leerstand vaut le loyer — ni plus (double comptage), ni moins
//  (euro évaporé).
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusUnterkunft } from "../sammler.js";

const UK = { id: "u1", name: "FINALTEST-UK-01", plaetze: 12, belegungen: [] };
// Le loyer d'un contrat = `betrag` + `nebenkosten` (`monatsKostenAm`), jamais
// un champ « betragMonat » — je m'y suis trompé en écrivant ce banc, et il
// rendait un tableau VIDE : la leçon vaut d'être posée ici.
const VERTRAG = { id: "v1", unterkunftId: "u1", betrag: 3000, nebenkosten: 0,
  von: "2026-08-01", bis: "" };
const Z = (id, baustelle, geplant, von) => ({ id, unterkunftId: "u1", baustelle, geplant,
  tatsaechlich: 0, von, bis: "" });

const lauf = (zuordnungen) => kostenAusUnterkunft(
  { unterkuenfte: [UK] },
  { bisMonat: "2026-08", unterkunftZuordnungen: zuordnungen, unterkunftVertraege: [VERTRAG] });

describe("S-050 · le loyer arrive entier, et une seule fois", () => {
  const ZS = [Z("z1", "FINALTEST-BAU-001", 3, "2026-08-11"),
    Z("z2", "FINALTEST-BAU-002", 2, "2026-08-17")];

  // R3.4 S2 (28.10.2026) : la part de chaque Baustelle suit ses NUITS-PLACES
  // (3 × 21 contre 2 × 15), plus les seules têtes (3 contre 2 → 450 · 300).
  // La part utilisée (750) et le Leerstand (2250) ne bougent pas.
  // ENTSCHEID DU PROPRIÉTAIRE (28.10.2026) : coûts par nuits-lits et par
  // Baustelle ; le Leerstand reste visible et n'est imputé à personne. S-050
  // (partage par têtes) est remplacé.
  it("① le cas mesuré : 508,06 · 241,94 · 2250 (nuits-places, R3.4 S2)", () => {
    const p = lauf(ZS);
    const par = Object.fromEntries(p.map((x) => [x.baustelle || "leerstand", x.betrag]));
    expect(par["FINALTEST-BAU-001"]).toBe(508.06);
    expect(par["FINALTEST-BAU-002"]).toBe(241.94);
    expect(par.leerstand).toBe(2250);
  });

  it("② UNE SEULE FOIS : la somme vaut le loyer, au centime", () => {
    const total = lauf(ZS).reduce((s, x) => s + x.betrag, 0);
    expect(Math.round(total * 100) / 100, "ni double comptage, ni euro évaporé").toBe(3000);
  });

  it("③ chaque part nomme SA Baustelle — aucune position anonyme en trop", () => {
    const p = lauf(ZS);
    expect(p.filter((x) => x.baustelle)).toHaveLength(2);
    expect(p.filter((x) => x.leerstand)).toHaveLength(1);
    expect(p, "pas de position « historique » en plus des parts").toHaveLength(3);
  });

  it("④ le Leerstand ne se répartit PAS — il se classe", () => {
    const l = lauf(ZS).find((x) => x.leerstand);
    expect(l.baustelle).toBe(null);
    expect(l.wirkung, "« nicht umgelegt », visible au bandeau").toBe("nicht_umlegen");
  });

  it("⑤ les ids sont déterministes — relancer n'empile pas les doublons", () => {
    const a = lauf(ZS).map((x) => x.id);
    const b = lauf(ZS).map((x) => x.id);
    expect(a).toEqual(b);
    expect(new Set(a).size, "aucun id répété").toBe(a.length);
  });

  it("⑥ sans aucune Zuordnung : une position par mois, et le loyer entier", () => {
    const p = lauf([]);
    expect(p).toHaveLength(1);
    expect(p[0].betrag).toBe(3000);
  });

  it("⑦ maison PLEINE tout le mois : plus de Leerstand du tout", () => {
    const plein = [Z("z9", "FINALTEST-BAU-001", 12, "2026-08-01")];
    const p = lauf(plein);
    expect(p.find((x) => x.leerstand), "rien n'est payé pour personne").toBeUndefined();
    expect(p.reduce((s, x) => s + x.betrag, 0)).toBe(3000);
  });

  it("⑧ l'invariant tient quelle que soit l'occupation", () => {
    for (const g of [[1], [3, 2], [5, 4, 2], [12]]) {
      const zs = g.map((n, i) => Z("z" + i, "BAU-" + i, n, "2026-08-01"));
      const total = lauf(zs).reduce((s, x) => s + x.betrag, 0);
      expect(Math.round(total * 100) / 100, JSON.stringify(g)).toBe(3000);
    }
  });
});
