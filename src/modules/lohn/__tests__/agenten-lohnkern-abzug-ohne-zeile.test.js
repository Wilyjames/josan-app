// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — LA RETENUE QUI N'A PAS DE LIGNE OÙ SE POSER.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°113 a posé la règle : ce qui a été coupé du
//  mois doit se retrouver dans le mois, « le seul chiffre qui compte le jour
//  de la paie ». Le Mitarbeiter-Verlauf l'applique à `logic.js:419` —
//  `const abz = rund2(abzuegeJeKey ? (+abzuegeJeKey(g.key, name) || 0) : 0);`
//  — mais cette ligne vit DANS un `.map()` sur `Object.values(groups)`
//  (`logic.js:413`), et `groups` n'est rempli que par deux portes : les
//  Einsätze zählenden, et les catégories payées. Une période qui ne porte
//  QUE de l'argent retenu n'existe donc pas : personne ne demande sa
//  retenue, parce qu'il n'y a personne à qui la demander.
//
//  Le cas n'est pas de laboratoire. C'est le mois où un homme ne travaille
//  pas — arrêt long, fin de contrat, entrée en cours d'année — pendant que
//  le Vorschuss de juillet continue de se couper par tranches (§7 du module
//  Anträge : « une coupe partielle ne solde pas l'engagement », la dette
//  s'étale sur les mois SUIVANTS).
//
//  CE QUI EST MESURÉ. Deux faits, jamais supposés : ce que le Verlauf du
//  MOIS dit avoir retenu, et ce que le Verlauf de l'ANNÉE — la même
//  fonction, les mêmes données, le même homme — dit avoir retenu. La
//  fonction de retenue passée aux deux est celle de l'écran
//  (`LohnBereich.jsx:610-621`) : un total par mois, et l'année qui somme
//  les mois qu'elle contient.
// ============================================================
import { describe, it, expect } from "vitest";
import { maVerlauf } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";

const SD = normSd({
  mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", vertrag: "vollzeit_168" }],
  loehne: { "ma-1": { std: 20 } },
});
const KONFIG = { nurBestaetigt: false, rundung: "none" };

/** Août : une journée travaillée. Septembre : RIEN — l'homme est absent tout
 *  le mois, et il n'y a pas une seule Schicht à son nom. */
const EINSAETZE = [
  { id: "e-1", name: "Max Mustermann", date: "2026-08-03", von: "08:00", bis: "16:00",
    net: 480, funktion: "100 SI", baustelle: "BAU-001", wirk: statusWirkung("") },
];

/** La retenue telle que l'écran la fabrique : 300 € coupés sur la paie de
 *  SEPTEMBRE (deuxième tranche du Vorschuss de juillet). Au mois, la clé
 *  demandée est « 2026-09 » ; à l'année, « 2026 » somme les mois. */
const ABZUG_JE_KEY = (key) => {
  const k = String(key || "");
  if (/^\d{4}-\d{2}$/.test(k)) return k === "2026-09" ? 300 : 0;
  if (/^\d{4}$/.test(k)) return k === "2026" ? 300 : 0;
  return 0;
};

const lauf = (periode) => maVerlauf({
  einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, name: "Max Mustermann",
  periode, abzuegeJeKey: ABZUG_JE_KEY,
});

describe("LOHNKERN · la retenue d'un mois sans travail", () => {
  it("le socle du scénario tient : août paie 8 h à 20,00 €, septembre ne paie rien", () => {
    const v = lauf("monat");
    expect(v.rows.map((g) => g.key)).toEqual(["2026-08"]);
    expect(v.rows[0].brutto).toBeCloseTo(160, 2);
  });

  // DÉFAUT — le mois qui ne porte que de l'argent retenu n'a pas de ligne.
  it.fails("le Verlauf par MOIS montre les 300 € coupés en septembre", () => {
    const v = lauf("monat");
    // Mesure : `v.summe.abzuege` vaut 0 — la clé « 2026-09 » n'est jamais
    // demandée, faute de groupe à qui la demander.
    expect(v.summe.abzuege).toBeCloseTo(300, 2);
  });

  // DÉFAUT — la MÊME fonction, le MÊME homme, deux totaux d'argent retenu.
  it.fails("le mois et l'année s'accordent sur ce qui a été retenu à cet homme", () => {
    const parMois = lauf("monat").summe.abzuege;
    const parAn = lauf("jahr").summe.abzuege;
    // Mesure : 0,00 € au mois contre 300,00 € à l'année. L'année trouve sa
    // ligne (août l'a créée) et somme les mois ; le mois de septembre, lui,
    // n'a jamais de ligne. Le même écran répond deux fois, différemment.
    expect(parMois).toBeCloseTo(parAn, 2);
  });

  // DÉFAUT — le versé du mois ne peut pas devenir négatif s'il n'existe pas.
  it.fails("un mois sans heures et avec une coupe montre une Auszahlung négative", () => {
    const sept = lauf("monat").rows.find((g) => g.key === "2026-09");
    // Mesure : `sept` est `undefined`. Le n°113 promet pourtant qu'un versé
    // négatif « doit se voir — l'écran le montre en rouge plutôt que de le
    // cacher derrière un zéro rassurant ». Ici il n'y a même pas de zéro.
    expect(sept && sept.auszahlung).toBeCloseTo(-300, 2);
  });

  it("SAIN · l'année somme bien les mois qu'elle contient : 300 € une seule fois", () => {
    const v = lauf("jahr");
    expect(v.rows).toHaveLength(1);
    expect(v.rows[0].abzuege).toBeCloseTo(300, 2);
    expect(v.summe.abzuege).toBeCloseTo(300, 2);
  });

  it("SAIN · deux appels identiques rendent le même euro (rejeu, double-clic)", () => {
    expect(lauf("monat").summe).toEqual(lauf("monat").summe);
    expect(lauf("jahr").summe).toEqual(lauf("jahr").summe);
  });

  it("SAIN · sans fonction de retenue, la fonction n'invente rien", () => {
    const v = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
      name: "Max Mustermann", periode: "monat" });
    expect(v.summe.abzuege).toBe(0);
    expect(v.summe.auszahlung).toBeCloseTo(v.summe.brutto, 2);
  });

  it("SAIN · le Brutto ne bouge jamais quand une retenue entre", () => {
    expect(lauf("monat").summe.brutto).toBeCloseTo(160, 2);
    expect(lauf("jahr").summe.brutto).toBeCloseTo(160, 2);
  });
});
