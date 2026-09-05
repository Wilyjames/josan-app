// ============================================================
//  13.08 · DÉFAUT n°113 — LE MOIS DE PAIE S'ARRÊTAIT AU BRUTTO.
//
//  Wilfrid, le 11.08 : « on doit voir le montant SANS Abzüge, après le
//  montant AVEC Abzüge » — et « ça doit être dans Lohn ».
//
//  Le n°72 a répondu… dans le seul Mitarbeiter-Verlauf, qui ne montre QU'UN
//  employé à la fois. Le tableau qu'on lit le jour de la paie — Lohn-Monat,
//  tous les Mitarbeiter, celui qui produit le PDF, l'Excel, le CSV et le
//  DATEV — s'arrêtait à la colonne Brutto.
//
//  MESURÉ EN PRODUCTION le 13.08, josan-cockpit.de, août 2026 :
//
//      Onglet Abzüge   FINALTEST-MA-01  150,00 €  ✂ ABGEZOGEN · 2026-08
//                      FINALTEST-MA-01  300,00 €  ✂ ABGEZOGEN · 2026-08
//                      FINALTEST-MA-01    0,12 €  ✓ ABGEZOGEN (Kraftstoff)
//      Onglet Lohn-Monat                333,28 €  Brutto — et rien d'autre
//
//  450,12 € coupés sur ce mois, et le tableau du mois n'en disait pas un
//  mot. Le montant réellement dû — ici NÉGATIF, un reste à devoir — n'était
//  calculé nulle part.
//
//  Même famille que le n°96 (« le n°50 n'avait été corrigé qu'à un endroit »).
//  D'où la forme de la correction : les retenues n'entrent pas cinq fois,
//  elles entrent UNE fois dans `res` via `mitAbzuegen`, et les cinq sorties
//  la lisent. Ces bancs gardent surtout ÇA.
// ============================================================
import { describe, it, expect } from "vitest";
import { abzuegeJeMitarbeiter, mitAbzuegen, csvMonat, csvDatev, datevZeilen } from "../logic.js";

const MONAT = "2026-08";

/** Les deux Vorschüsse mesurés à l'écran, plus un d'un AUTRE mois. */
const ANTRAEGE = [
  { typ: "vorschuss", name: "FINALTEST-MA-01", status: "abgezogen",
    abzugMonat: "2026-08-15", betrag: 150 },
  { typ: "vorschuss", name: "FINALTEST-MA-01", status: "abgezogen",
    abzugMonat: "2026-08-15", betrag: 300 },
  { typ: "vorschuss", name: "FINALTEST-MA-01", status: "abgezogen",
    abzugMonat: "2026-09-15", betrag: 999 },        // septembre : hors du mois
  { typ: "urlaub", name: "FINALTEST-MA-01", status: "abgezogen",
    abzugMonat: "2026-08-15", betrag: 500 },        // pas une avance
];
const KRAFTSTOFF = [
  { maName: "FINALTEST-MA-01", status: "bestaetigt", monat: "2026-08", betrag: 0.12 },
  { maName: "FINALTEST-MA-02", status: "offen", monat: "2026-08", betrag: 40 }, // pas coupé
];

const RES = {
  monat: MONAT,
  rows: [
    { name: "FINALTEST-MA-01", count: 2, netMin: 900, grund: 270, zuschlagSum: 63.28,
      brutto: 333.28, zuschlaege: {} },
    { name: "FINALTEST-MA-02", count: 1, netMin: 450, grund: 0, zuschlagSum: 0,
      brutto: 0, zuschlaege: {} },
  ],
  summe: { count: 3, netMin: 1350, grund: 270, zuschlagSum: 63.28, brutto: 333.28, mitarbeiter: 2 },
};

const lauf = () => mitAbzuegen(RES,
  abzuegeJeMitarbeiter({ antraege: ANTRAEGE, kraftstoff: KRAFTSTOFF, monat: MONAT }));

describe("n°113 · ce qui a été coupé du mois se retrouve dans le mois", () => {
  it("① le cas mesuré : 150 + 300 + 0,12 = 450,12 € sur MA-01", () => {
    const m = abzuegeJeMitarbeiter({ antraege: ANTRAEGE, kraftstoff: KRAFTSTOFF, monat: MONAT });
    expect(m.get("FINALTEST-MA-01")).toBe(450.12);
  });

  it("② une avance coupée en SEPTEMBRE ne pèse pas sur août", () => {
    const sept = abzuegeJeMitarbeiter({ antraege: ANTRAEGE, kraftstoff: [], monat: "2026-09" });
    expect(sept.get("FINALTEST-MA-01"), "les 999 € de septembre").toBe(999);
  });

  it("③ une retenue carburant PAS ENCORE confirmée ne se déduit pas", () => {
    const m = abzuegeJeMitarbeiter({ antraege: [], kraftstoff: KRAFTSTOFF, monat: MONAT });
    expect(m.get("FINALTEST-MA-02"), "statut « offen » : rien n'est coupé").toBeUndefined();
  });

  it("④ le défaut, reproduit : le mois porte enfin les deux montants", () => {
    const A = lauf().rows.find((x) => x.name === "FINALTEST-MA-01");
    expect(A.brutto, "le montant AVEC — inchangé").toBe(333.28);
    expect(A.abzuege).toBe(450.12);
    expect(A.auszahlung, "333,28 − 450,12 : on a retenu plus que le mois ne produit")
      .toBe(-116.84);
  });

  it("⑤ un versement NÉGATIF n'est pas ramené à zéro — le reste dû se voit", () => {
    expect(lauf().rows.find((x) => x.name === "FINALTEST-MA-01").auszahlung)
      .toBeLessThan(0);
  });

  it("⑥ qui n'a rien à rendre garde son brut, sans colonne vide inventée", () => {
    const B = lauf().rows.find((x) => x.name === "FINALTEST-MA-02");
    expect(B.abzuege).toBe(0);
    expect(B.auszahlung).toBe(0);
  });

  it("⑦ la somme du mois se boucle : Brutto − Abzüge = Auszahlung", () => {
    const s = lauf().summe;
    expect(s.abzuege).toBe(450.12);
    expect(s.auszahlung).toBe(rund(s.brutto - s.abzuege));
  });

  // Q49, 02.09.2026 — RÈGLE RETENUE PAR WILFRID : « arrondir l'Auszahlung
  // seulement ; Brutto et Abzüge restent au centime ; Brutto − Abzüge =
  // Auszahlung tient ». Le n°113 avait fait de `bruttoGerundet` l'autorité de
  // la soustraction : le CSV du mois publiait alors un Brutto au centime à
  // côté d'une Auszahlung descendue d'un Brutto arrondi, et la ligne du
  // Steuerberater ne s'additionnait plus. `bruttoGerundet` ne décide plus
  // d'un euro — il reste sur la ligne pour l'affichage des Konditionen.
  it("⑧ un Brutto arrondi ne commande plus la soustraction — on ne paie pas deux arrondis", () => {
    const r = mitAbzuegen(
      { ...RES, rows: [{ ...RES.rows[0], bruttoGerundet: 333 }], summe: { ...RES.summe, bruttoGerundet: 333 } },
      abzuegeJeMitarbeiter({ antraege: ANTRAEGE, kraftstoff: KRAFTSTOFF, monat: MONAT }));
    expect(r.rows[0].auszahlung).toBe(rund(RES.rows[0].brutto - 450.12));
    expect(r.rows[0].rundung, "regime 'none' : aucun centime a expliquer").toBe(0);
  });
});

// ------------------------------------------------------------
//  LA VRAIE LEÇON DU n°96 : une source, toutes les sorties.
// ------------------------------------------------------------
describe("n°113 bis · les cinq sorties disent la même chose", () => {
  it("⑨ le CSV du mois porte les colonnes Abzuege et Auszahlung", () => {
    const csv = csvMonat(lauf(), { mitarbeiter: [] });
    expect(csv.split("\n")[0]).toContain("Brutto;Abzuege;Auszahlung");
    const ligne = csv.split("\n").find((l) => l.includes("FINALTEST-MA-01"));
    expect(ligne, "450,12 retenus").toContain("450.12");
    expect(ligne, "et le reste dû, en négatif").toContain("-116.84");
  });

  it("⑩ le CSV se boucle aussi à la ligne Summe", () => {
    const somme = csvMonat(lauf(), { mitarbeiter: [] })
      .split("\n").find((l) => l.includes("Summe"));
    expect(somme).toContain("450.12");
  });

  // 05.09.2026 · S52 — MÊME DOCTRINE, LUE SUR LES LIGNES QU'ELLE PRODUIT.
  // Le n°113 garde ceci : « sans cette ligne, le Steuerberater fait virer le
  // brut entier » — la retenue PART, en NÉGATIF, sous la Lohnart 2000. Rien
  // n'y touche. Ce qui a changé, c'est que trois décisions distinctes
  // (150,00 € · 300,00 € · 0,12 €) ne se fondent plus en un seul montant sans
  // motif : S52 l'exige en toutes lettres (« deux transactions, deux motifs,
  // jamais fondues en une »). Le banc mesure donc CE QUI COMPTE — que TOUT
  // l'argent retenu sorte, en négatif, à l'euro près — au lieu de la forme
  // incidente qu'avait le fichier le 13.08. Le total est plus fort ici qu'une
  // ligne unique : il tient quel que soit le nombre de retenues du mois.
  it("⑪ le DATEV emporte la retenue, en négatif, sous sa propre Lohnart", () => {
    const zs = datevZeilen(lauf(), { mitarbeiter: [] })
      .filter((x) => x.lohnart === 2000 && x.name === "FINALTEST-MA-01");
    expect(zs.length, "sans ces lignes, le Steuerberater fait virer le brut entier").toBeGreaterThan(0);
    for (const z of zs) expect(z.betrag, "un montant RETIRÉ est négatif").toBeLessThan(0);
    const somme = Math.round(zs.reduce((s, z) => s + z.betrag, 0) * 100) / 100;
    expect(somme).toBe(-450.12);
    // Les trois décisions du cas mesuré, chacune dans le fichier.
    const csv = csvDatev(lauf(), { mitarbeiter: [] });
    expect(csv).toContain("-150.00");
    expect(csv).toContain("-300.00");
    expect(csv).toContain("-0.12");
  });

  it("⑫ aucune ligne DATEV pour qui n'a rien à rendre — pas de zéros à relire", () => {
    const z = datevZeilen(lauf(), { mitarbeiter: [] })
      .filter((x) => x.lohnart === 2000 && x.name === "FINALTEST-MA-02");
    expect(z).toHaveLength(0);
  });

  it("⑬ SANS enrichissement, les sorties ne mentent pas : Auszahlung = Brutto", () => {
    // Un appelant qui oublierait `mitAbzuegen` obtient un fichier cohérent
    // — jamais une colonne « Auszahlung » vide qu'on lirait comme un zéro dû.
    const csv = csvMonat(RES, { mitarbeiter: [] });
    const ligne = csv.split("\n").find((l) => l.includes("FINALTEST-MA-01"));
    expect(ligne).toContain("333.28;0.00;333.28");
  });

  it("⑭ un mois sans retenue du tout laisse chaque ligne intacte", () => {
    const vide = mitAbzuegen(RES, abzuegeJeMitarbeiter({ antraege: [], kraftstoff: [], monat: MONAT }));
    expect(vide.rows.map((x) => x.auszahlung)).toEqual([333.28, 0]);
    expect(vide.summe.abzuege).toBe(0);
  });

  it("⑮ sans mois demandé, on ne devine pas — aucune retenue n'est rattachée", () => {
    expect(abzuegeJeMitarbeiter({ antraege: ANTRAEGE, kraftstoff: KRAFTSTOFF }).size).toBe(0);
  });
});

const rund = (x) => Math.round(x * 100) / 100;
