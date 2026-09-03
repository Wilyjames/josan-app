// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — LA RETENUE QUI N'A PAS DE LIGNE OÙ SE POSER.
//  RÉPARÉ le 03.09.2026 — elle en a une.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°113 a posé la règle : ce qui a été coupé du
//  mois doit se retrouver dans le mois, « le seul chiffre qui compte le jour
//  de la paie ». Le Mitarbeiter-Verlauf l'applique dans `logic.js#maVerlauf` —
//  `const abz = rund2(abzuegeJeKey ? (+abzuegeJeKey(g.key, name) || 0) : 0);`
//  — mais cette ligne vit DANS un `.map()` sur `Object.values(groups)`, et
//  `groups` n'était rempli que par deux portes : les Einsätze zählenden, et
//  les catégories payées. Une période qui ne portait QUE de l'argent retenu
//  n'existait donc pas : personne ne demandait sa retenue, parce qu'il n'y
//  avait personne à qui la demander.
//
//  Le cas n'est pas de laboratoire. C'est le mois où un homme ne travaille
//  pas — arrêt long, fin de contrat, entrée en cours d'année — pendant que
//  le Vorschuss de juillet continue de se couper par tranches (§7 du module
//  Anträge : « une coupe partielle ne solde pas l'engagement », la dette
//  s'étale sur les mois SUIVANTS). L'état est bel et bien produit par l'app :
//  `LohnBereich.jsx` fabrique sa carte des mois coupés à partir des seuls
//  `sonstige_antraege` / `lohnabzuege`, sans jamais regarder si le mois porte
//  une Schicht.
//
//  CE QUI A ÉTÉ MESURÉ (avant réparation). Deux faits, jamais supposés : ce
//  que le Verlauf du MOIS disait avoir retenu — 0,00 €, 160,00 € à verser —
//  et ce que le Verlauf de l'ANNÉE — la même fonction, les mêmes données, le
//  même homme — disait avoir retenu : 300,00 €, −140,00 € à verser. Le même
//  écran répondait deux fois, différemment, sur 300 € d'argent réel.
//
//  LA RÉPARATION (03.09.2026). `maVerlauf` reçoit `abzugMonate` : la liste
//  des mois où de l'argent a été coupé à cet homme. Elle dit l'ENDROIT, et
//  rien d'autre — le MONTANT reste demandé à `abzuegeJeKey`, une seule
//  autorité par centime. Un mois annoncé qui rend 0,00 € n'ouvre aucune
//  ligne ; Tag et Woche n'en reçoivent aucune (une retenue mensuelle ne se
//  découpe pas en jours, même règle que la porte de l'écran). La fonction de
//  retenue et la liste de mois passées ici sont celles de l'écran
//  (`LohnBereich.jsx`, `abzugProMonat` → `abzuegeJeKey` + `abzugMonate`).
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
/** …et les mois que cette carte porte — l'endroit, jamais le montant. C'est
 *  `[...abzugProMonat.keys()]` de l'écran, mot pour mot. */
const ABZUG_MONATE = ["2026-09"];

const lauf = (periode) => maVerlauf({
  einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, name: "Max Mustermann",
  periode, abzuegeJeKey: ABZUG_JE_KEY, abzugMonate: ABZUG_MONATE,
});

describe("LOHNKERN · la retenue d'un mois sans travail", () => {
  it("le socle du scénario tient : août paie 8 h à 20,00 €, septembre ne travaille pas", () => {
    const v = lauf("monat");
    const aout = v.rows.find((g) => g.key === "2026-08");
    expect(aout.brutto).toBeCloseTo(160, 2);
    expect(aout.n).toBe(1);
    // Septembre ne produit RIEN : ni Einsatz, ni Brutto. Ce qu'il porte, il
    // le porte du seul fait de la retenue.
    const sept = v.rows.find((g) => g.key === "2026-09");
    expect(sept.n).toBe(0);
    expect(sept.brutto).toBeCloseTo(0, 2);
  });

  // RÉPARÉ — le mois qui ne porte que de l'argent retenu a désormais sa ligne.
  it("le Verlauf par MOIS montre les 300 € coupés en septembre", () => {
    const v = lauf("monat");
    // Mesuré le 02.09 : `v.summe.abzuege` valait 0 — la clé « 2026-09 »
    // n'était jamais demandée, faute de groupe à qui la demander.
    // Mesuré le 03.09, après `abzugMonate` : 300,00 €.
    expect(v.summe.abzuege).toBeCloseTo(300, 2);
    expect(v.rows.map((g) => g.key)).toEqual(["2026-08", "2026-09"]);
  });

  // RÉPARÉ — la MÊME fonction, le MÊME homme, un seul total d'argent retenu.
  it("le mois et l'année s'accordent sur ce qui a été retenu à cet homme", () => {
    const parMois = lauf("monat").summe;
    const parAn = lauf("jahr").summe;
    // Mesuré le 02.09 : 0,00 € au mois contre 300,00 € à l'année. L'année
    // trouvait sa ligne (août l'avait créée) et sommait les mois ; le mois de
    // septembre, lui, n'avait jamais de ligne.
    // Mesuré le 03.09 : 300,00 € des deux côtés, et −140,00 € à verser des
    // deux côtés (160,00 € gagnés en août − 300,00 € coupés en septembre).
    expect(parMois.abzuege).toBeCloseTo(parAn.abzuege, 2);
    expect(parMois.auszahlung).toBeCloseTo(parAn.auszahlung, 2);
    expect(parMois.auszahlung).toBeCloseTo(-140, 2);
  });

  // RÉPARÉ — le versé du mois peut devenir négatif, parce qu'il existe.
  it("un mois sans heures et avec une coupe montre une Auszahlung négative", () => {
    const sept = lauf("monat").rows.find((g) => g.key === "2026-09");
    // Mesuré le 02.09 : `sept` était `undefined`. Le n°113 promet pourtant
    // qu'un versé négatif « doit se voir — l'écran le montre en rouge plutôt
    // que de le cacher derrière un zéro rassurant ». Il n'y avait même pas de
    // zéro. Mesuré le 03.09 : Brutto 0,00 €, Abzüge 300,00 €,
    // Auszahlung −300,00 € — et l'écran la peint en rouge (classe `red`).
    expect(sept).toBeTruthy();
    expect(sept.abzuege).toBeCloseTo(300, 2);
    expect(sept.auszahlung).toBeCloseTo(-300, 2);
    expect(sept.titel).toBe("September 2026");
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
      name: "Max Mustermann", periode: "monat", abzugMonate: ABZUG_MONATE });
    // Une liste de mois SANS porte à qui demander le montant n'ouvre aucune
    // ligne : la liste dit l'endroit, jamais l'argent.
    expect(v.rows.map((g) => g.key)).toEqual(["2026-08"]);
    expect(v.summe.abzuege).toBe(0);
    expect(v.summe.auszahlung).toBeCloseTo(v.summe.brutto, 2);
  });

  it("SAIN · un mois annoncé mais à 0,00 € n'ouvre pas de ligne vide", () => {
    // Le mois de juillet est dans la liste, la porte y répond 0 € : une ligne
    // « rien retenu, rien versé » ne renseignerait personne.
    const v = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
      name: "Max Mustermann", periode: "monat", abzuegeJeKey: ABZUG_JE_KEY,
      abzugMonate: ["2026-07", "2026-09"] });
    expect(v.rows.map((g) => g.key)).toEqual(["2026-08", "2026-09"]);
  });

  it("SAIN · Tag et Woche n'inventent aucune ligne : une retenue MENSUELLE ne s'y découpe pas", () => {
    // Même règle que la porte de l'écran, qui rend 0 pour une clé de jour ou
    // de semaine : on ne saurait pas SUR QUEL JOUR poser les 300 €.
    expect(lauf("tag").rows.map((g) => g.key)).toEqual(["2026-08-03"]);
    expect(lauf("woche").rows.map((g) => g.key)).toEqual(["2026-W32"]);
    expect(lauf("tag").summe.abzuege).toBe(0);
    expect(lauf("woche").summe.abzuege).toBe(0);
  });

  it("SAIN · le Brutto ne bouge jamais quand une retenue entre", () => {
    expect(lauf("monat").summe.brutto).toBeCloseTo(160, 2);
    expect(lauf("jahr").summe.brutto).toBeCloseTo(160, 2);
  });
});
