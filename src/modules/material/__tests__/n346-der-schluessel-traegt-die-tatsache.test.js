// ============================================================
//  DÉFAUT n°346 — LA CLÉ DU VORSCHLAG PORTE LE FAIT, PAS LA PAIRE À VIE.
//
//  Wortlaut 166 (décision de le propriétaire, 26.08, verbatim « Q11) b ») : « la
//  clé d'un Vorschlag rueckgabe_faellig porte le FAIT […] une NOUVELLE
//  sortie du même article sur le même chantier reproduit un NOUVEAU
//  Vorschlag. Un REFUS continue de faire taire le cas courant. »
//
//  MESURÉ le 21.08 (build index-KQZOijNm.js) : P-TEST40-Kegel re-sorti
//  sur T6-BAU-AUSFALL (Einsatz fini) — le radar affichait ÜBERFÄLLIG 1,
//  et VORSCHLÄGE DES RADARS restait (0) : la clé avait été consommée la
//  veille par une acceptation, et la paire était morte À VIE.
//
//  LA LOI EXÉCUTÉE : le fait = le JOUR de `seit` (la date de ce qui est
//  ENCORE dehors, doctrine du n°290) entre dans la clé. Les décisions
//  d'avant (clé sans fait) couvrent l'occurrence courante si et
//  seulement si leur `ts` tombe pendant elle. Propriété assumée : un
//  retour partiel peut décaler `seit` — la décision cesse de couvrir et
//  la Dispo re-décide pour ce qui reste ; on ne fait jamais taire trop.
//
//  Les attendus viennent du Wortlaut 166 et de la mesure de production,
//  jamais de l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import { materialVorschlaege } from "../logic.js";

const NOW = new Date("2026-08-29T12:00:00Z");
const TAG = 86400000;
const vorTagen = (n) => new Date(NOW.getTime() - n * TAG).toISOString();

const artikel = { id: "mat-n346-kegel", name: "P-N346-Kegel", einheit: "Stk", bestand: 10 };
// La semaine du plan : l'Einsatz de T6 est FINI depuis longtemps — le
// motif « Einsatz laut Plan beendet » est vrai, la relance est due.
const WOCHEN = [];

const rf = (bew, entscheidungen = {}) =>
  materialVorschlaege([artikel], bew, WOCHEN, { now: NOW, entscheidungen })
    .filter((v) => v.typ === "rueckgabe_faellig");

const ausgabe = (id, ts, menge = 6) => ({ id, artikelId: artikel.id, typ: "ausgabe",
  baustelle: "T6-BAU-AUSFALL", menge, wer: "Magazin", empfaenger: "Alex P-Test", ts });
const rueckgabe = (id, ts, menge = 6) => ({ id, artikelId: artikel.id, typ: "rueckgabe",
  baustelle: "T6-BAU-AUSFALL", menge, wer: "Magazin", ts });

describe("n°346 · UNIT — la clé et la couverture des décisions", () => {
  it("① la clé porte le jour de `seit`", () => {
    const [v] = rf([ausgabe("a1", vorTagen(9))]);
    expect(v, "l'Einsatz est fini : la relance est due").toBeTruthy();
    expect(v.key).toBe(`rueckgabe_faellig|${artikel.id}|t6-bau-ausfall|${vorTagen(9).slice(0, 10)}`);
  });

  it("② un refus sur la clé du fait tait SON occurrence", () => {
    const bew = [ausgabe("a1", vorTagen(9))];
    const [v] = rf(bew);
    expect(rf(bew, { [v.key]: { status: "abgelehnt", ts: NOW.toISOString() } })).toHaveLength(0);
  });

  it("③ une décision d'AVANT couvre l'occurrence courante si son ts tombe pendant elle — sinon non", () => {
    const bew = [ausgabe("a1", vorTagen(9))];
    const altKey = `rueckgabe_faellig|${artikel.id}|t6-bau-ausfall`;
    expect(rf(bew, { [altKey]: { status: "akzeptiert", ts: vorTagen(3) } }),
      "prise pendant : elle couvre").toHaveLength(0);
    expect(rf(bew, { [altKey]: { status: "akzeptiert", ts: vorTagen(30) } }),
      "prise avant cette sortie : elle ne couvre plus").toHaveLength(1);
  });
});

describe("n°346 · KETTE — l'histoire mesurée du 21.08, rejouée de bout en bout", () => {
  it("④ sortie → acceptée → rendue → RE-SORTIE : le Vorschlag REVIENT", () => {
    // Acte 1 : la première sortie, la relance naît.
    const acte1 = [ausgabe("a1", vorTagen(20))];
    const [v1] = rf(acte1);
    expect(v1, "acte 1 : la relance est là").toBeTruthy();

    // Acte 2 : la Dispo ACCEPTE (la décision porte la clé du fait et son ts).
    const entscheidungen = { [v1.key]: { status: "akzeptiert", ts: vorTagen(19) } };
    expect(rf(acte1, entscheidungen), "acte 2 : acceptée, la relance se tait").toHaveLength(0);

    // Acte 3 : tout est rendu — plus rien dehors, plus de relance.
    const acte3 = [...acte1, rueckgabe("r1", vorTagen(15))];
    expect(rf(acte3, entscheidungen), "acte 3 : rendu, rien à relancer").toHaveLength(0);

    // Acte 4 : RE-SORTIE deux jours plus tard — le 21.08, ceci rendait (0).
    // la re-sortie a DÉJÀ plus de 7 jours : elle est de nouveau ÜBERFÄLLIG
    const acte4 = [...acte3, ausgabe("a2", vorTagen(8))];
    const wieder = rf(acte4, entscheidungen);
    expect(wieder, "acte 4 : la NOUVELLE sortie reproduit un NOUVEAU Vorschlag").toHaveLength(1);
    expect(wieder[0].key, "et c'est une autre occurrence : une autre clé")
      .not.toBe(v1.key);

    // Acte 5 : le refus de la nouvelle occurrence la tait, elle seule.
    const e2 = { ...entscheidungen, [wieder[0].key]: { status: "abgelehnt", ts: vorTagen(7) } };
    expect(rf(acte4, e2), "acte 5 : refusée, l'occurrence courante se tait").toHaveLength(0);
  });
});
