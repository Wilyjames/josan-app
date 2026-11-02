// ============================================================
//  E7 · U7.2 — LE BARÈME UTILISÉ EST ENREGISTRÉ AVEC LA PROPOSITION.
//
//  Contrat, verbatim :
//
//      « Chaque proposition acceptée doit enregistrer l'ID du barème
//        utilisé. Un changement de barème ne doit s'appliquer qu'aux FUTURES
//        propositions. »
//
//  POURQUOI. Six mois après, quelqu'un demande « pourquoi Anna et pas
//  Bernd ? ». Si on rejoue le classement avec le barème d'AUJOURD'HUI, on
//  répond à une question qu'on n'a pas posée : la décision a été prise avec
//  d'autres poids. Sans l'ID, l'explication est fausse — **et elle a l'air
//  vraie**, ce qui est pire que de ne pas savoir.
//
//  C'est la doctrine de U2.2 (« ne pas convertir le passé ») appliquée au
//  classement.
//
//  L'ID EST DÉRIVÉ, PAS TIRÉ. Un identifiant aléatoire obligerait à faire
//  confiance à ce qu'on a écrit à côté. Un identifiant dérivé se
//  re-vérifie — même décision qu'en U3.1 pour la clé des Fälle.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  mêmes poids → même empreinte, quel que soit l'ordre d'écriture.
//   F2  un seul poids qui bouge → empreinte différente.
//   F3  une proposition acceptée porte son barème ET ses nombres.
//   F4  un enregistrement modifié en douce se VOIT.
//   F5  changer le barème aujourd'hui ne touche pas une proposition d'hier.
//   F6  « quel barème valait ce jour-là » — pas « quel est le barème actuel ».
//   F7  aucun barème avant la date demandée → `null`, jamais l'actuel.
//   F8  l'empreinte ignore ce qui n'est pas un poids connu.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  baremId, vorschlagFestschreiben, festschreibungIntakt, baremAm,
  gewichteFuer, STRATEGIE,
} from "../logic.js";

describe("U7.2 — le barème est figé avec la proposition", () => {
  it("F1 · mêmes poids → même empreinte, quel que soit l'ordre", () => {
    // Deux baremes identiques ecrits dans un ordre different doivent donner
    // la MEME empreinte, sinon l'historique se fragmente sans raison.
    const a = gewichteFuer(STRATEGIE.AUSGEWOGEN);
    const b = {}; for (const k of Object.keys(a).reverse()) b[k] = a[k];
    expect(baremId(a)).toBe(baremId(b));
    expect(baremId(a)).toMatch(/^barem:/);
  });

  it("F2 · un seul poids qui bouge → empreinte différente", () => {
    const base = gewichteFuer(STRATEGIE.AUSGEWOGEN);
    expect(baremId({ ...base, satz: base.satz - 0.1 })).not.toBe(baremId(base));
    expect(baremId(gewichteFuer(STRATEGIE.GUENSTIG)))
      .not.toBe(baremId(gewichteFuer(STRATEGIE.AUSGEWOGEN)));
  });

  it("F3 · une proposition acceptée porte son barème ET ses nombres", () => {
    // L'empreinte seule ne suffit pas : pour REJOUER le classement six mois
    // apres, il faut les poids eux-memes.
    const v = vorschlagFestschreiben({ wer: "Sabrina K.", wann: "2026-08-15",
      strategie: STRATEGIE.GUENSTIG, kandidat: "ma-anna" });
    expect(v.kandidat).toBe("ma-anna");
    expect(v.strategie).toBe(STRATEGIE.GUENSTIG);
    expect(v.baremId).toBeTruthy();
    expect(typeof v.gewichte.satz, "les nombres sont figes, pas seulement l'ID")
      .toBe("number");
    expect(festschreibungIntakt(v)).toBe(true);
  });

  it("F4 · un enregistrement modifié en douce se VOIT", () => {
    // C'est tout l'interet d'un ID DERIVE plutot que tire : on recalcule et
    // on compare.
    const v = vorschlagFestschreiben({ strategie: STRATEGIE.AUSGEWOGEN, wann: "2026-08-15" });
    const falsifie = { ...v, gewichte: { ...v.gewichte, satz: 0 } };
    expect(festschreibungIntakt(falsifie), "les poids ne collent plus a l'ID")
      .toBe(false);
    expect(festschreibungIntakt({ ...v, baremId: "barem:invente" })).toBe(false);
    expect(festschreibungIntakt(null)).toBe(false);
  });

  it("F5 · changer le barème aujourd'hui ne touche pas une proposition d'hier", () => {
    const hier = vorschlagFestschreiben({ strategie: STRATEGIE.AUSGEWOGEN,
      wann: "2026-08-14", kandidat: "ma-anna" });
    const gele = JSON.stringify(hier);
    // le monde change : on passe a « Gunstig »
    const aujourdhui = vorschlagFestschreiben({ strategie: STRATEGIE.GUENSTIG,
      wann: "2026-08-15", kandidat: "ma-bernd" });
    expect(aujourdhui.baremId).not.toBe(hier.baremId);
    expect(JSON.stringify(hier), "la proposition d'hier est intacte").toBe(gele);
    expect(festschreibungIntakt(hier)).toBe(true);
  });

  it("F6 · « quel barème valait CE jour-là »", () => {
    const historie = [
      { abIso: "2026-08-01", strategie: STRATEGIE.AUSGEWOGEN, wer: "GF" },
      { abIso: "2026-08-10", strategie: STRATEGIE.GUENSTIG, wer: "GF" },
      { abIso: "2026-09-01", strategie: STRATEGIE.WENIGSTE_AENDERUNGEN, wer: "GF" },
    ];
    expect(baremAm(historie, "2026-08-05").strategie).toBe(STRATEGIE.AUSGEWOGEN);
    expect(baremAm(historie, "2026-08-10").strategie, "le jour meme compte")
      .toBe(STRATEGIE.GUENSTIG);
    expect(baremAm(historie, "2026-08-31").strategie).toBe(STRATEGIE.GUENSTIG);
    expect(baremAm(historie, "2026-09-02").strategie).toBe(STRATEGIE.WENIGSTE_AENDERUNGEN);
    // …et l'ordre d'entree n'a pas d'importance
    expect(baremAm([...historie].reverse(), "2026-08-05").strategie)
      .toBe(STRATEGIE.AUSGEWOGEN);
  });

  it("F7 · aucun barème avant la date → `null`, jamais l'actuel", () => {
    // Inventer le bareme actuel serait precisement le mensonge que cette
    // unite empeche.
    const historie = [{ abIso: "2026-08-10", strategie: STRATEGIE.GUENSTIG }];
    expect(baremAm(historie, "2026-08-01")).toBe(null);
    expect(baremAm([], "2026-08-15")).toBe(null);
    expect(baremAm(historie, ""), "sans date, on ne juge pas").toBe(null);
  });

  it("F8 · l'empreinte ignore ce qui n'est pas un poids connu", () => {
    const base = gewichteFuer(STRATEGIE.AUSGEWOGEN);
    expect(baremId({ ...base, darfEingeplantWerden: false, inventee: 42 }))
      .toBe(baremId(base));
    expect(baremId({}), "rien de ponderable = pas d'empreinte").toBe("");
    expect(baremId(null)).toBe("");
  });
});
