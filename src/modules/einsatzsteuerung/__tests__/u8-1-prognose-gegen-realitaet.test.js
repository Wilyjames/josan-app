// ============================================================
//  E8 · U8.1 — CE QU'ON AVAIT PRÉVU, CE QUI A EU LIEU.
//
//  Contrat, verbatim :
//
//      « Après Abschluss, enregistrer PRÉVISION VS RÉALITÉ : heures,
//        kilomètres, carburant, présence, coût. »
//
//  CE QUI EXISTE DÉJÀ, ET POURQUOI ÇA NE RÉPOND PAS. `abschluss/logic.js`
//  tient un `schnappschuss` et un `abweichungZumSchnappschuss` — mais il
//  compare une PHOTO au MOIS QU'ELLE A PHOTOGRAPHIÉ (« le mois clôturé
//  a-t-il bougé depuis ? »). Ce n'est pas la question de E8.
//
//  LE PIÈGE, ET C'EST LE PLUS IMPORTANT DE L'UNITÉ. Une prévision de 8 h
//  face à une réalité INCONNUE donne un écart de… rien. Pas de zéro : de
//  rien. Écrire « écart : −8 h » reviendrait à reprocher au plan une mesure
//  qui n'a pas été prise.
//
//  Et cet écart-là nourrirait ensuite un coefficient de correction (U8.3)
//  qui déformerait les prévisions futures — **sur la foi d'une donnée qui
//  n'a jamais existé**.
//
//  C'est G2 sous sa HUITIÈME forme, et la plus insidieuse : ici l'inconnu ne
//  se contente pas de fausser un affichage, **il s'apprend**.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  les cinq axes du contrat, dans un ordre stable.
//   F2  un écart normal se calcule, en valeur et en pourcentage.
//   F3  réalité inconnue → PAS d'écart. Ni zéro, ni la prévision.
//   F4  prévision inconnue → idem, avec un motif différent.
//   F5  un axe non comparable ne compte dans AUCUNE moyenne.
//   F6  le maillon le plus faible commande l'état de l'écart.
//   F7  une prévision à zéro ne produit pas « +infini % ».
//   F8  le bilan NOMME ce qu'il ignore.
//   F9  la référence voyage avec la ligne — sans elle, U8.2 ne peut rien
//       regrouper et une erreur systématique reste invisible.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ACHSE, ACHSE_LABEL, ACHSEN_REIHENFOLGE, achsenAbweichung,
  prognoseGegenRealitaet, LAGE, darfRanken,
} from "../logic.js";

const REF = { weekTag: "10.08-16.08.26", baustelle: "T4-BAU", tag: 2, funktion: "100 SI" };
const PLAN = { stunden: 8, kilometer: 120, kraftstoff: 28, anwesenheit: 4, kosten: 271.5 };
const IST = { stunden: 9.5, kilometer: 134, kraftstoff: 31.2, anwesenheit: 4, kosten: 298 };

describe("U8.1 — prévision contre réalité", () => {
  it("F1 · les cinq axes du contrat, dans un ordre stable", () => {
    expect(ACHSEN_REIHENFOLGE).toEqual([
      "stunden", "kilometer", "kraftstoff", "anwesenheit", "kosten",
    ]);
    for (const a of ACHSEN_REIHENFOLGE)
      expect(ACHSE_LABEL[a], `${a} sans libelle`).toBeTruthy();
    const r = prognoseGegenRealitaet({ ref: REF, plan: PLAN, ist: IST });
    expect(Object.keys(r.achsen)).toEqual(ACHSEN_REIHENFOLGE);
  });

  it("F2 · un écart normal se calcule, en valeur et en pourcentage", () => {
    const a = achsenAbweichung(8, 9.5);
    expect(a.differenz).toBe(1.5);
    expect(a.prozent, "18,8 % de plus que prevu").toBeCloseTo(18.8, 1);
    expect(a.vergleichbar).toBe(true);
  });

  it("F3 · réalité inconnue → PAS d'écart", () => {
    // Ni zero, ni la prevision. Ecrire « -8 h » reprocherait au plan une
    // mesure qui n'a pas ete prise.
    const a = achsenAbweichung(8, null);
    expect(a.differenz, "surtout pas -8").toBe(null);
    expect(a.prozent).toBe(null);
    expect(a.lage).toBe(LAGE.UNBEKANNT);
    expect(a.vergleichbar).toBe(false);
    expect(a.grund).toBe("keine_messung");
    expect(a.plan, "…mais la prevision reste lisible").toBe(8);
  });

  it("F4 · prévision inconnue → idem, avec un motif différent", () => {
    // Les deux cas sont ecartes, mais pas pour la meme raison — et le motif
    // change ce qu'on repare.
    const a = achsenAbweichung(null, 9.5);
    expect(a.differenz).toBe(null);
    expect(a.grund).toBe("keine_prognose");
    expect(a.ist).toBe(9.5);
    expect(achsenAbweichung(null, null).grund).toBe("beides_unbekannt");
  });

  it("F5 · un axe non comparable ne compte dans AUCUNE moyenne", () => {
    // C'est ce qui empechera U8.3 d'apprendre sur du vide.
    const r = prognoseGegenRealitaet({ ref: REF, plan: PLAN,
      ist: { ...IST, kraftstoff: null, anwesenheit: null } });
    expect(r.vergleichbareAchsen).toBe(3);
    expect(r.vollstaendig).toBe(false);
    expect(r.achsen[ACHSE.KRAFTSTOFF].vergleichbar).toBe(false);
    expect(r.achsen[ACHSE.STUNDEN].vergleichbar).toBe(true);
  });

  it("F6 · le maillon le plus faible commande l'état de l'écart", () => {
    // Une prevision ESTIMEE face a une mesure reelle donne un ecart ESTIME —
    // il s'affiche, il ne departage pas.
    const a = achsenAbweichung(8, 9.5, { lagePlan: LAGE.GESCHAETZT, lageIst: LAGE.GEMESSEN });
    expect(a.lage).toBe(LAGE.GESCHAETZT);
    expect(darfRanken(a.lage)).toBe(false);
    expect(a.vergleichbar, "un ecart estime ne sert pas de preuve").toBe(false);
    // deux cotes surs -> l'ecart compte
    expect(achsenAbweichung(8, 9.5, { lagePlan: LAGE.BERECHNET, lageIst: LAGE.GEMESSEN })
      .vergleichbar).toBe(true);
  });

  it("F7 · une prévision à zéro ne produit pas « +infini % »", () => {
    // Diviser par zero donnerait un pourcentage qu'un ecran afficherait sans
    // sourciller — et qui dominerait toutes les moyennes.
    const a = achsenAbweichung(0, 12);
    expect(a.differenz).toBe(12);
    expect(a.prozent, "pas de pourcentage sur une base nulle").toBe(null);
    expect(Number.isFinite(a.differenz)).toBe(true);
  });

  it("F8 · le bilan NOMME ce qu'il ignore", () => {
    // Un bilan qui ne dit pas ce qu'il ignore laisse croire qu'il a tout vu.
    const r = prognoseGegenRealitaet({ ref: REF, plan: PLAN,
      ist: { ...IST, kilometer: null } });
    expect(r.fehlend).toHaveLength(1);
    expect(r.fehlend[0]).toMatchObject({ achse: ACHSE.KILOMETER,
      name: ACHSE_LABEL[ACHSE.KILOMETER], grund: "keine_messung" });
  });

  it("F9 · la référence voyage avec la ligne", () => {
    // Sans elle, U8.2 ne peut pas regrouper — et « Frankfurt sous-estime le
    // temps de 12 % depuis 4 mois » reste invisible dans la masse.
    const r = prognoseGegenRealitaet({ ref: REF, plan: PLAN, ist: IST });
    expect(r.ref).toEqual(REF);
    expect(r.ref.baustelle).toBe("T4-BAU");
    expect(r.ref.funktion).toBe("100 SI");
    // sans reference, on ne fabrique rien
    expect(prognoseGegenRealitaet({ plan: PLAN, ist: IST }).ref).toBe(null);
  });
});
