// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  06.09.2026 · CONFIRMATION KONF2 — ELEMENT S52
//  « Rückzahlung, Lohnart 2000 und der geschlossene Monat »
//
//  CE QUI EST RENDU ROUGE (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05-KONF2/S52.confirm.json) :
//
//    rot[0] · « Deux retenues (Vorschuss + Kraftstoff) du meme mois doivent
//    apparaitre en 2 lignes distinctes dans Abzüge du Lohn-Monat »
//    wo       : VERWALTUNG > Lohn (automatisch) > Lohn-Monat, colonne Abzüge
//    erwartet : « P-KETTE-KONF2-V2-A » et « Tankbeleg-Differenz » lus tous
//               deux, jamais fondus
//    gelesen  : aucun des deux motifs retrouve — la chaine de decisions
//               prealables ne s'est pas achevee (ecran_manquant=false)
//
//  CE QUE LA RELECTURE DES PORTES A TROUVE, ET QUE CE BANC EPINGLE :
//
//  ① LE FICHIER DATEV CONTREDISAIT UNE DECISION DE LE PROPRIÉTAIRE. La passe du
//    05.09 avait lu l'exigence de S52 (« 2 postes 2000 ») comme une exigence
//    du fichier comptable et ouvert une ligne 2000 par retenue. le propriétaire avait
//    tranche la meme question le matin meme, sur S30 : « 2 · Lohnart 2000
//    unique au DATEV — UNE LIGNE, doctrine n°113 tient ; le cahier se
//    corrige » (ENTSCHEIDUNGEN-26-2026-09-05.md). Le correcteur de S30 l'avait
//    d'ailleurs consigne le meme soir (« rien a changer dans le code »),
//    pendant que celui de S52 changeait le code dans l'autre sens. Une
//    decision prime le cahier : le fichier reprend sa ligne unique.
//
//  ② LA COLONNE ABZÜGE, ELLE, GARDE SES DEUX LIGNES. C'est l'ecran que le
//    rouge du mesureur visait (« colonne Abzüge du Lohn-Monat »), et c'est la
//    que l'homme qui conteste UNE des deux retenues lit laquelle. Il porte le
//    total en tete — c'est lui qui descend l'Auszahlung — et chaque decision
//    dessous, avec son motif.
//
//  ③ LE MOTIF DU VORSCHUSS VENAIT DE LA MAUVAISE PORTE. Cote Kraftstoff, la
//    position lisait `l.grund` — le motif signe par qui a DECIDE la coupe.
//    Cote Vorschuss elle ne lisait que `a.grund` — le motif pour lequel
//    l'homme avait DEMANDE son avance. Le motif obligatoire d'un Teilbetrag
//    et le motif d'ecretage que la regle du plafond ecrit elle-meme
//    (`abzuege[].grund`, antraege/repository.js#vorschussAbziehen)
//    n'atteignaient donc jamais l'ecran : l'homme voyait un montant coupe
//    plus petit que son avance, sans un mot pour dire pourquoi. C'est
//    exactement le geste de S52 (« en faire suspendre 15,80 € et confirmer
//    12,57 € »).
//
//  ④ LE PLAFOND DE LA COUPE SE CALCULAIT SUR LE MOIS DE L'ACCORD. L'ecran
//    (LohnabzuegeTab) passait `a.entschiedenAm` brut en repli, la porte
//    calcule par `abzugFaelligkeit` (n°115 : accorde apres le 15 → salaire du
//    15 du mois SUIVANT). Les deux ne visaient pas le meme mois.
//
//  CE QUI RESTE DEHORS, ET POURQUOI : le refus du mois clos (repariert[2] du
//  fix du 05.09) n'est pas rejoue ici — il a son propre banc, cite en
//  `fichiers`. Et S52 exige DEUX propositions de retenue sur une meme dette,
//  que l'app ne connait pas : regle d'argent, rendue en `offen`, non tranchee.
// ============================================================
import { describe, it, expect } from "vitest";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen, csvDatev }
  from "../modules/lohn/logic.js";
import { abzugFaelligkeit } from "../modules/antraege/logic.js";

const MONAT = "2026-09";
const MA = "P-R01-VOLLZEIT";

/** Le decor du mesureur, a l'objet pres : un Vorschuss de 111,00 EUR portant
 *  le motif « P-KETTE-KONF2-V2-A », coupe sur le mois de paie ; et une
 *  retenue carburant du meme mois, motif par defaut « Tankbeleg-Differenz ». */
const VORSCHUSS = () => ([{ id: "v-konf2", typ: "vorschuss", name: MA,
  mitarbeiterId: "ma-r01", grund: "P-KETTE-KONF2-V2-A", status: "abgezogen",
  betrag: 111, abzuege: [{ monat: MONAT, betrag: 111 }] }]);
const KRAFTSTOFF = () => ([{ id: "ka-konf2", maId: "ma-r01", maName: MA,
  betrag: 28.37, monat: MONAT, status: "bestaetigt", grund: "Tankbeleg-Differenz" }]);

const RES = () => ({
  monat: MONAT,
  rows: [{ name: MA, maId: "ma-r01", count: 12, netMin: 5760, grund: 1800,
    zuschlagSum: 0, brutto: 1800, bruttoGerundet: 1800, zuschlaege: {}, katJe: {} }],
  summe: { count: 12, netMin: 5760, grund: 1800, zuschlagSum: 0, brutto: 1800,
    bruttoGerundet: 1800, mitarbeiter: 1 },
  rundung: "none",
});
const SD = { mitarbeiter: [{ id: "ma-r01", name: MA, personalnr: "P-1001", steuerklasse: 1 }] };

const lauf = (antraege = VORSCHUSS(), kraftstoff = KRAFTSTOFF()) =>
  mitAbzuegen(RES(), abzuegeJeMitarbeiter({ antraege, kraftstoff, monat: MONAT }));
const colonneAbzuege = (res) => res.rows[0].abzugPositionen || [];
const z2000 = (res) => datevZeilen(res, SD).filter((z) => z.lohnart === 2000);

describe("KONF2 · S52 — la colonne Abzüge porte les deux motifs, le DATEV une seule ligne", () => {
  it("① rot[0] — « P-KETTE-KONF2-V2-A » ET « Tankbeleg-Differenz », jamais fondus", () => {
    const pos = colonneAbzuege(lauf());
    expect(pos, "deux decisions, deux lignes dans la colonne Abzüge").toHaveLength(2);
    const texte = pos.map((p) => p.bezeichnung);
    expect(texte.some((t) => t.includes("P-KETTE-KONF2-V2-A")),
      `attendu le motif du Vorschuss — lu : ${JSON.stringify(texte)}`).toBe(true);
    expect(texte.some((t) => t.includes("Tankbeleg-Differenz")),
      `attendu le motif du Kraftstoff — lu : ${JSON.stringify(texte)}`).toBe(true);
    expect(texte[0]).not.toBe(texte[1]);
    // Chaque motif porte SON montant : c'est ce qui rend la contestation
    // possible sur UNE des deux retenues.
    const par = new Map(pos.map((p) => [p.betrag, p.bezeichnung]));
    expect(par.get(111)).toContain("P-KETTE-KONF2-V2-A");
    expect(par.get(28.37)).toContain("Tankbeleg-Differenz");
  });

  it("② le total reste l'autorite — 139,37 € coupes, 1 660,63 € verses", () => {
    const res = lauf();
    expect(res.rows[0].abzuege).toBe(139.37);
    expect(res.rows[0].auszahlung).toBe(1660.63);
    const somme = colonneAbzuege(res).reduce((s, p) => s + p.betrag, 0);
    expect(Math.round(somme * 100) / 100, "le detail retombe sur le total au centime").toBe(139.37);
  });

  it("③ decision 2 — le DATEV n'ouvre QU'UNE ligne 2000, portant la somme", () => {
    const lignes = z2000(lauf());
    expect(lignes, "« Lohnart 2000 unique au DATEV — une ligne »").toHaveLength(1);
    expect(lignes[0].betrag).toBe(-139.37);
    expect(lignes[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
    const csv = csvDatev(lauf(), SD, null);
    expect(csv).toContain("-139,37");
    expect(csv, "les deux montants ne se dispersent pas dans le fichier").not.toContain("-111,00");
    expect(csv).not.toContain("-28,37");
  });

  it("④ le motif d'un Vorschuss vient de la porte de la COUPE, pas de la DEMANDE", () => {
    const teil = [{ ...VORSCHUSS()[0], status: "genehmigt",
      abzuege: [{ monat: MONAT, betrag: 95.20, grund: "Teilbetrag — Rest im Oktober" }] }];
    const pos = colonneAbzuege(lauf(teil));
    const vor = pos.find((p) => p.bezeichnung.includes("Vorschuss"));
    expect(vor.betrag).toBe(95.20);
    expect(vor.bezeichnung).toContain("Teilbetrag — Rest im Oktober");
    expect(vor.bezeichnung, "le motif de la demande ne masque plus celui de la coupe")
      .not.toContain("P-KETTE-KONF2-V2-A");
  });

  it("⑤ l'ecretage que la regle ecrit elle-meme se lit aussi", () => {
    // `abzugKappung` refuse la coupe qui depasse ce que le mois porte et
    // ecrit son motif dans la coupe. Sans lui a l'ecran, l'homme voit un
    // montant plus petit que son avance sans explication.
    const gekappt = [{ ...VORSCHUSS()[0],
      abzuege: [{ monat: MONAT, betrag: 60, grund: "gekappt auf 60,00 € — Rest im Folgemonat" }] }];
    const pos = colonneAbzuege(lauf(gekappt));
    expect(pos.find((p) => p.betrag === 60).bezeichnung).toContain("gekappt auf 60,00 €");
  });

  it("⑥ le mois qui porte la coupe est celui de l'echeance, pas celui de l'accord", () => {
    // La porte (`vorschussAbziehen`) et l'ecran (`LohnabzuegeTab`) doivent
    // nommer LE MEME mois : accorde apres le 15, le Vorschuss part au salaire
    // du 15 du mois SUIVANT (n°115).
    expect(abzugFaelligkeit("2026-09-20T09:00:00.000Z")).toBe("2026-10-15");
    expect(abzugFaelligkeit("2026-09-05T09:00:00.000Z")).toBe("2026-09-15");
    expect(abzugFaelligkeit("2026-12-20T09:00:00.000Z")).toBe("2027-01-15");
    // …et une coupe portee sur octobre ne compte pas dans la paie de septembre.
    const oktober = [{ ...VORSCHUSS()[0], abzuege: [{ monat: "2026-10", betrag: 111 }] }];
    expect(lauf(oktober, []).rows[0].abzuege).toBe(0);
  });

  it("⑦ une seule retenue n'ajoute aucun bruit sous son chiffre", () => {
    const res = lauf([], KRAFTSTOFF());
    expect(res.rows[0].abzuege).toBe(28.37);
    expect(colonneAbzuege(res), "une seule position — l'ecran ne la deplie pas").toHaveLength(1);
    expect(z2000(res)).toHaveLength(1);
  });
});
