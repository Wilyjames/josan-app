// ============================================================
//  E9 · U9.2 — LE GAIN NE SE MONTRE JAMAIS SEUL.
//
//  Contrat, verbatim :
//
//      « Présenter les optimisations UNE PAR UNE, avec le gain ET les
//        conséquences humaines, ex. `4 € économisés / 6 confirmations à
//        redemander`. »
//
//  L'EXEMPLE DU CONTRAT EST CHOISI, ET IL FAUT LE LIRE. Quatre euros contre
//  six confirmations : c'est une mauvaise affaire, et elle ne se voit QUE si
//  les deux nombres sont côte à côte. Un écran qui annonce « économisez 4 € »
//  obtiendra un clic ; le même écran qui annonce « 4 € · 6 personnes à
//  rappeler » obtiendra une hésitation. **C'est l'hésitation qu'on cherche.**
//
//  UNE PAR UNE, ET POURQUOI. Vingt optimisations présentées ensemble se
//  lisent comme un total — « 340 € d'économies » — et on les accepte en bloc.
//  Séparées, chacune doit justifier son propre coût humain. Le contrat dit
//  « une par une » pour cette raison, pas pour la mise en page.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  la phrase du contrat, avec ses deux moitiés.
//   F2  un gain qu'on n'a pas le droit d'opposer ne s'annonce PAS comme une
//       économie.
//   F3  les personnes sont comptées UNE FOIS — retirer puis replacer
//       quelqu'un ne fait pas deux personnes.
//   F4  le rapport €/personne est dit, et le cas « cher en humain » signalé.
//   F5  un gain sans contrepartie le dit aussi — un gain seul se lit comme
//       un cadeau, et un cadeau ne se refuse pas.
//   F6  aucune somme des gains n'est fournie. C'est délibéré.
//   F7  les propositions restent individuelles et complètes.
//   F8  l'exemple exact du contrat : 4 € / 6 confirmations.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  optimierungVorschlag, optimierungText, optimierungenEinzeln,
  MAGERER_GEWINN_JE_PERSON, LAGE,
} from "../logic.js";

describe("U9.2 — le gain ne se montre jamais seul", () => {
  it("F1 · la phrase du contrat, avec ses deux moitiés", () => {
    const v = optimierungVorschlag({
      titel: "Anna statt Bernd", ersparnis: 42, ersparnisLage: LAGE.BERECHNET,
      bestaetigungenNeu: 2, entfernte: ["Bernd Klein"], hinzugefuegte: ["Anna Weber"],
    });
    const txt = optimierungText(v);
    expect(txt).toContain("42");
    expect(txt).toContain("EUR");
    expect(txt).toContain("/");
    expect(txt, "les consequences humaines sont dans la meme phrase")
      .toMatch(/Bestätigungen erneut einholen/);
  });

  it("F2 · un gain non comparable ne s'annonce pas comme une économie", () => {
    // Sinon l'optimiseur promettrait des euros sortis d'un poste manquant
    // compte zero — et le chiffre serait cru parce qu'il est precis.
    const v = optimierungVorschlag({
      ersparnis: 40, ersparnisLage: LAGE.GESCHAETZT, bestaetigungenNeu: 6,
    });
    expect(v.gewinn).toBe(null);
    expect(v.gewinnGrund).toBe("nicht_vergleichbar");
    expect(optimierungText(v)).toMatch(/Ersparnis unbekannt/);
    // …mais les consequences humaines restent affichees : elles, on les sait
    expect(optimierungText(v)).toMatch(/6/);
  });

  it("F3 · les personnes sont comptées une seule fois", () => {
    // Quelqu'un qu'on retire ET qu'on replace ailleurs n'est pas deux
    // personnes derangees — c'est une, derangee deux fois.
    const v = optimierungVorschlag({
      ersparnis: 40, ersparnisLage: LAGE.BERECHNET,
      entfernte: ["Anna Weber", "Bernd Klein"],
      hinzugefuegte: ["Anna Weber", "Carla Meier"],
    });
    expect(v.folgen.anzahlPersonen).toBe(3);
    expect(v.folgen.personen.sort())
      .toEqual(["Anna Weber", "Bernd Klein", "Carla Meier"]);
  });

  it("F4 · le rapport €/personne est dit, et le cas maigre signalé", () => {
    const maigre = optimierungVorschlag({
      ersparnis: 4, ersparnisLage: LAGE.BERECHNET,
      entfernte: ["a", "b", "c"], hinzugefuegte: ["d", "e", "f"],
    });
    expect(maigre.verhaeltnis).toBeCloseTo(4 / 6, 2);
    expect(maigre.mager, "moins de 5 EUR par personne derangee").toBe(true);

    const bon = optimierungVorschlag({
      ersparnis: 180, ersparnisLage: LAGE.BERECHNET, entfernte: ["a"], hinzugefuegte: ["b"],
    });
    expect(bon.verhaeltnis).toBe(90);
    expect(bon.mager).toBe(false);
    expect(MAGERER_GEWINN_JE_PERSON).toBe(5);
  });

  it("F5 · un gain sans contrepartie le dit aussi", () => {
    // Un gain seul se lit comme un CADEAU, et un cadeau ne se refuse pas.
    const v = optimierungVorschlag({ ersparnis: 40, ersparnisLage: LAGE.BERECHNET });
    expect(v.folgen.anzahlPersonen).toBe(0);
    expect(v.folgen.bestaetigungenNeu).toBe(0);
    expect(optimierungText(v)).toMatch(/keine Rückfragen nötig/);
    expect(optimierungText(v), "les deux moities, toujours").toContain("/");
  });

  it("F6 · aucune somme des gains n'est fournie", () => {
    // « 340 EUR d'economies » se signe d'un clic ; vingt decisions separees
    // non. L'absence de total est DELIBEREE.
    const vingt = Array.from({ length: 20 }, (_, i) => optimierungVorschlag({
      titel: `opt-${i}`, ersparnis: 17, ersparnisLage: LAGE.BERECHNET,
      entfernte: [`ma-${i}`], bestaetigungenNeu: 1,
    }));
    const r = optimierungenEinzeln(vingt);
    expect(r.anzahl).toBe(20);
    expect(r.gesamtGewinn, "pas de total, c'est voulu").toBeUndefined();
    expect(r.summe).toBeUndefined();
    expect(Object.keys(r).sort()).toEqual(["anzahl", "mager", "vorschlaege"]);
  });

  it("F7 · les propositions restent individuelles et complètes", () => {
    const r = optimierungenEinzeln([
      optimierungVorschlag({ titel: "a", ersparnis: 4, ersparnisLage: LAGE.BERECHNET,
        entfernte: ["x"], hinzugefuegte: ["y"] }),
      optimierungVorschlag({ titel: "b", ersparnis: 200, ersparnisLage: LAGE.BERECHNET,
        entfernte: ["z"] }),
    ]);
    expect(r.vorschlaege[0].titel).toBe("a");
    expect(r.vorschlaege[1].titel).toBe("b");
    expect(r.mager, "une seule est maigre").toBe(1);
    for (const v of r.vorschlaege) expect(v.folgen).toBeTruthy();
  });

  it("F8 · l'exemple exact du contrat : 4 € / 6 confirmations", () => {
    const v = optimierungVorschlag({
      ersparnis: 4, ersparnisLage: LAGE.BERECHNET, bestaetigungenNeu: 6,
      entfernte: ["a", "b", "c"], hinzugefuegte: ["d", "e", "f"],
    });
    const txt = optimierungText(v);
    expect(txt).toMatch(/^4 EUR/);
    expect(txt).toMatch(/6 Bestätigungen erneut einholen/);
    expect(v.mager, "c'est une mauvaise affaire, et ca se voit").toBe(true);
  });
});
