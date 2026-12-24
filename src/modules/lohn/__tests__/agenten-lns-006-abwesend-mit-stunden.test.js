// ============================================================
//  VT-LNS · BEFUND LNS-006 — LA QUATRIÈME RÈGLE DU PRÜFASSISTENT ÉTAIT
//  MORTE DEPUIS SA NAISSANCE.  Banc de non-régression, 05.09.2026.
//
//  CE QUI ÉTAIT MESURÉ (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl, nr 5) : la règle
//  ④ — « als abwesend geführt, aber Stunden erfasst », sévérité `hoch`, donc
//  BLOQUANTE pour la clôture du mois — interroge `z.abwesend`, un champ que
//  son unique producteur `lohnZeilenAus` ne posait JAMAIS. Le cas du cahier
//  §10 (NW02 : une Krankmeldung approuvée le 17.09 ET 9 h travaillées le même
//  jour, 128,00 € de Krank payés EN PLUS des heures) traversait la porte sans
//  un mot : zéro anomalie levée sur un fait que l'application connaît des deux
//  côtés et ne rapprochait jamais. Exactement `durchgefuehrt` avant le 10.08.
//
//  CE QUE LA RÉPARATION FAIT, EN DEUX GESTES ET PAS UN DE PLUS :
//   ① `berechneLohnMonat` GARDE les journées de catégorie qu'on lui donne
//      (`katTage`) au lieu de ne conserver que leur agrégat par catégorie —
//      sans elles, le jour d'une absence meurt dans la somme du mois ;
//   ② `lohnZeilenAus` POSE le champ, à la source, à côté de `durchgefuehrt` :
//      il est le seul à tenir les deux moitiés du fait — les journées
//      d'absence et les Schichten. Le rapprochement est un rapprochement de
//      JOURS.
//
//  CE QUI FERAIT ROUGIR CE BANC : quelqu'un qui laisse tomber `katTage`, qui
//  élargit l'absence à une catégorie qui n'en est pas une (UP, Feiertag,
//  Büro — du travail rangé ailleurs), ou qui fait crier la règle sur un mois
//  où l'Urlaub et la Schicht ne sont pas le même jour.
//
//  À BLANC : aucune porte, aucun magasin, aucune horloge — deux fonctions
//  pures et les objets que l'application leur donne vraiment.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat } from "../logic.js";
import { lohnZeilenAus, lohnAnomalien, lohnBlocker } from "../pruefassistent.js";

const MONAT = "2026-09";
const D = (iso) => new Date(`${iso}T00:00:00`);

const SD = {
  mitarbeiter: [{ id: "ma-1", name: "P-LNS006-NOWAK", vertrag: "vollzeit_168",
    personalnr: "P-9001", vertragStunden: 168 }],
  loehne: { "ma-1": { std: 16 } },
};

/** Une Schicht telle que `allEinsaetze` la rend aux portes de la paie :
 *  la durée NETTE est déjà calculée, la date est un vrai jour. */
const schicht = (iso, net = 540, id = `e-${iso}`) => ({
  id, name: "P-LNS006-NOWAK", funktion: "100 SI", baustelle: "BS-LNS006",
  von: "06:00", bis: "15:30", net, date: D(iso), status: "", uhrzeit: "06:00-15:30",
});

/** Les journées de catégorie du mois, telles que `kategorienAusDaten` les
 *  rend : un jour, un raccourci, des heures. */
const kats = (liste) => new Map([["P-LNS006-NOWAK", liste]]);

const monatMit = (einsaetze, kategorien) => berechneLohnMonat({
  einsaetze, sd: SD, konfig: {}, monat: MONAT, kategorienJeMa: kats(kategorien) });

const anomalienVon = (res) => lohnAnomalien(lohnZeilenAus({ res, sd: SD }), null, "2026-09-30");
const typen = (res) => anomalienVon(res).map((a) => a.typ);

// ------------------------------------------------------------
//  ① LE FAIT DU CAHIER §10 — ET IL MORD
// ------------------------------------------------------------
describe("LNS-006 ① · Krank approuvé ET des heures LE MÊME JOUR", () => {
  const RES = monatMit([schicht("2026-09-17")],
    [{ datum: "2026-09-17", kuerzel: "Krank", stunden: 8 }]);

  it("le mois GARDE la journée d'absence, elle ne meurt plus dans l'agrégat", () => {
    const A = RES.rows[0];
    expect(A.katJe.krank.stunden, "l'agrégat existait déjà").toBe(8);
    expect(A.katTage, "…et le JOUR, lui, est désormais gardé")
      .toEqual([{ datum: "2026-09-17", kuerzel: "Krank", stunden: 8 }]);
  });

  it("le champ que la règle attendait depuis toujours est POSÉ, et il nomme le jour", () => {
    const z = lohnZeilenAus({ res: RES, sd: SD })[0];
    expect(z.abwesend).toBe(true);
    expect(z.abwesendTage).toEqual(["2026-09-17"]);
    expect(z.schichten.some((s) => s.datum === "2026-09-17" && +s.stunden > 0)).toBe(true);
  });

  it("l'anomalie remonte, elle nomme le jour, et sa sévérité BLOQUE la clôture", () => {
    const a = anomalienVon(RES).find((x) => x.typ === "abwesend_mit_stunden");
    expect(a, "la règle ④ n'est plus dormante").toBeTruthy();
    expect(a.schwere).toBe("hoch");
    expect(a.name).toBe("P-LNS006-NOWAK");
    expect(a.text).toContain("als abwesend geführt, aber Stunden erfasst");
    expect(a.text, "un constat qui ne dit pas son jour oblige à chercher").toContain("17.09.2026");
    expect(a.ziel, "on atterrit là où la correction se fait : ce mois, cette personne").toMatchObject({ view: "abwesenheiten", monat: "2026-09", name: "P-LNS006-NOWAK" });
    expect(a.ziel.faelle.map((f) => f.tag), "et le jour en cause").toEqual(["2026-09-17"]);
    const bl = lohnBlocker(RES, anomalienVon(RES));
    expect(bl.anomalienHoch).toBeGreaterThan(0);
    expect(bl.namen).toContain("P-LNS006-NOWAK");
  });

  it("un Urlaub approuvé le jour travaillé mord exactement pareil", () => {
    const res = monatMit([schicht("2026-09-17")],
      [{ datum: "2026-09-17", kuerzel: "Urlaub", stunden: 8 }]);
    expect(typen(res)).toContain("abwesend_mit_stunden");
  });
});

// ------------------------------------------------------------
//  ② CE QUI NE DOIT PAS CRIER — une règle qui crie pour rien s'éteint
//     aussi sûrement qu'une règle morte
// ------------------------------------------------------------
describe("LNS-006 ② · les mois sains restent silencieux", () => {
  it("une absence et une Schicht d'AUTRES jours ne sont pas une anomalie", () => {
    const res = monatMit([schicht("2026-09-22")],
      [{ datum: "2026-09-17", kuerzel: "Krank", stunden: 8 }]);
    const z = lohnZeilenAus({ res, sd: SD })[0];
    expect(z.abwesend, "un Krank le 17 et du travail le 22 : rien à rapprocher").toBe(false);
    expect(z.abwesendTage).toEqual([]);
    expect(typen(res)).not.toContain("abwesend_mit_stunden");
  });

  it("une Schulung, un férié ou un jour de Büro ne sont pas des absences", () => {
    for (const kuerzel of ["UP", "Feiertag", "Büro"]) {
      const res = monatMit([schicht("2026-09-17")],
        [{ datum: "2026-09-17", kuerzel, stunden: 8 }]);
      expect(lohnZeilenAus({ res, sd: SD })[0].abwesend, kuerzel).toBe(false);
      expect(typen(res), kuerzel).not.toContain("abwesend_mit_stunden");
    }
  });

  it("un mois sans la moindre journée de catégorie ne devine aucune absence", () => {
    const res = berechneLohnMonat({ einsaetze: [schicht("2026-09-17")], sd: SD,
      konfig: {}, monat: MONAT });
    const z = lohnZeilenAus({ res, sd: SD })[0];
    expect(z.abwesend, "ce qui n'est pas donné ne s'invente pas").toBe(false);
    expect(z.abwesendTage).toEqual([]);
    expect(typen(res)).not.toContain("abwesend_mit_stunden");
  });

  it("une journée d'absence SANS Schicht ce jour-là ne fait rien remonter", () => {
    const res = monatMit([], [{ datum: "2026-09-17", kuerzel: "Krank", stunden: 8 }]);
    const z = lohnZeilenAus({ res, sd: SD })[0];
    expect(z.abwesend, "être malade n'est pas une anomalie").toBe(false);
    expect(typen(res)).not.toContain("abwesend_mit_stunden");
  });
});

// ------------------------------------------------------------
//  ③ CE QUI EXISTAIT AVANT NE CHANGE PAS
// ------------------------------------------------------------
describe("LNS-006 ③ · le contrat de `lohnAnomalien` est intact", () => {
  it("un appelant qui pose `abwesend` lui-même garde le constat MOT POUR MOT", () => {
    const a = lohnAnomalien([{ maId: "x", name: "F", abwesend: true,
      schichten: [{ datum: "2026-09-01", stunden: 8 }] }])
      .find((x) => x.typ === "abwesend_mit_stunden");
    expect(a.text, "sans journée connue, la phrase d'avant, sans un mot de plus")
      .toBe("als abwesend geführt, aber Stunden erfasst");
    expect(a.schwere).toBe("hoch");
  });

  it("le champ neuf ne déplace pas un centime du mois", () => {
    const einsaetze = [schicht("2026-09-17")];
    const kategorien = [{ datum: "2026-09-17", kuerzel: "Krank", stunden: 8 }];
    const A = monatMit(einsaetze, kategorien).rows[0];
    // 9 h à 16,00 € + 8 h de Krank au Grundlohn nu : l'argent est celui d'avant.
    expect(A.grund).toBe(144);
    expect(A.katBetrag).toBe(128);
    expect(A.brutto).toBe(272);
  });
});
