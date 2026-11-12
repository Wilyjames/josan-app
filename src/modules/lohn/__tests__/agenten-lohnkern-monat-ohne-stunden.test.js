import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  AGENT LOHNKERN · 03.09.2026 — LE MOIS SANS HEURES N'AVAIT PAS DE LIGNE
//  OÙ POSER CE QU'ON LUI COUPAIT.
//
//  LE PROPRIÉTAIRE TRANCHE (Q11) : « quand un homme n'a AUCUNE heure dans le mois
//  mais qu'une tranche de Vorschuss lui est coupée, le Lohn-Monat (écran,
//  CSV, DATEV) OUVRE une ligne à Brutto 0,00 € et Auszahlung négative : le
//  fichier comptable montre ce qui est coupé. La règle "la ligne 1000 à zéro
//  ne s'écrit pas" reste vraie pour la ligne 1000 elle-même ; la ligne 2000
//  (Abzüge) et la ligne de synthèse, elles, portent la coupe. »
//
//  CE QUI L'A FAIT NAÎTRE. `berechneLohnMonat` n'ouvre une ligne que pour qui
//  a un Einsatz zählend ou une catégorie payée. `mitAbzuegen` ne faisait que
//  `res.rows.map(...)` : elle demandait sa retenue à CHAQUE ligne existante,
//  jamais à celles qui n'existent pas. Un homme qui ne travaille pas du mois
//  — arrêt long, fin de contrat, entrée en cours d'année — pendant que la
//  tranche de son Vorschuss continue de se couper (§7 du module Anträge : la
//  dette s'étale sur les mois SUIVANTS) sortait donc de l'écran, du CSV du
//  mois ET du DATEV, alors que l'Antrag comptait l'argent comme RECOUVRÉ.
//
//  Le même défaut avait déjà été réparé le matin même sur le Mitarbeiter-
//  Verlauf (banc lohnkern-abzug-ohne-zeile · `maVerlauf` + `abzugMonate`).
//  Voici la MÊME règle pour le Lohn-Monat — la porte que lit le Steuerberater.
//
//  MESURE. Max Mustermann, aucun Einsatz en septembre 2026, 300,00 € coupés :
//    · avant — 0 ligne au mois, 0,00 € de retenue, rien au CSV, rien au DATEV ;
//    · après — Brutto 0,00 € · Abzüge 300,00 € · Auszahlung −300,00 €,
//      une ligne DATEV 2000 à −300,00 € et AUCUNE ligne 1000.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen,
  csvMonat, csvDatev, datevZeilen, rund2,
} from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";

const MONAT = "2026-09";
const MA = "Max Mustermann";

const SD = normSd({
  mitarbeiter: [
    { id: "ma-1", name: MA, personalnr: "P-4711", datevPersonalnr: "4711", steuerklasse: "1", vertrag: "vollzeit_168" },   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    { id: "ma-2", name: "Anna Berger", personalnr: "P-4712", steuerklasse: "3", vertrag: "vollzeit_168" },
  ],
  loehne: { "ma-1": { std: 20 }, "ma-2": { std: 20 } },
});
const KONFIG = { nurBestaetigt: false, rundung: "none" };

/** Septembre : Anna travaille un jour, Max PAS UNE HEURE. */
const EINSAETZE = [
  { id: "e-1", name: "Anna Berger", date: "2026-09-07", von: "08:00", bis: "16:00",
    net: 480, funktion: "100 SI", baustelle: "BAU-001", wirk: statusWirkung("") },
];

/** La deuxième tranche du Vorschuss de juillet, coupée sur septembre. */
const ANTRAEGE = [{ id: "v-1", typ: "vorschuss", name: MA, status: "abgezogen",
  abzugMonat: "2026-09-15", betrag: 300 }];

const grundlage = (rundung = "none") => berechneLohnMonat({
  einsaetze: EINSAETZE, sd: SD, konfig: { ...KONFIG, rundung }, monat: MONAT });
const monat = (rundung = "none") => mitAbzuegen(grundlage(rundung),
  abzuegeJeMitarbeiter({ antraege: ANTRAEGE, monat: MONAT }));
const zeileVon = (res, name) => res.rows.find((A) => A.name === name);

describe("LOHNKERN · le mois sans heures et la coupe qui le traverse", () => {
  it("le socle du scénario tient : Max n'a AUCUNE ligne au Lohn-Monat nu", () => {
    const nu = grundlage();
    expect(nu.rows.map((A) => A.name)).toEqual(["Anna Berger"]);
    expect(zeileVon(nu, MA)).toBeUndefined();
  });

  it("le socle du scénario tient : 300,00 € lui sont bel et bien coupés en septembre", () => {
    expect(abzuegeJeMitarbeiter({ antraege: ANTRAEGE, monat: MONAT }).get(MA)).toBe(300);
  });

  // RÉPARÉ (Q11) — la coupe a désormais une ligne où se poser.
  it("Q11 · la ligne s'ouvre à Brutto 0,00 € · Abzüge 300,00 € · Auszahlung −300,00 €", () => {
    // Mesuré avant : `zeileVon(monat(), MA)` était `undefined` — 300 € retirés
    // à un homme, invisibles dans le mois qui les retire.
    const A = zeileVon(monat(), MA);
    expect(A).toBeTruthy();
    expect(A.brutto).toBe(0);
    expect(A.abzuege).toBe(300);
    expect(A.auszahlung).toBe(-300);
    // Elle dit POURQUOI son Brutto est zéro : aucun Einsatz, pas zéro heure.
    expect(A.ohneEinsatz).toBe(true);
    expect(A.count).toBe(0);
    expect(A.netMin).toBe(0);
  });

  it("Q11 · la somme du mois porte la coupe : Brutto − Abzüge = Auszahlung", () => {
    const s = monat().summe;
    expect(s.brutto).toBeCloseTo(160, 2);          // les 8 h d'Anna
    expect(s.abzuege).toBe(300);
    expect(s.auszahlung).toBe(rund2(s.brutto - s.abzuege));
    expect(s.auszahlung).toBe(-140);
    // Le pied du tableau compte les hommes que le fichier porte.
    expect(s.mitarbeiter).toBe(2);
  });

  it("Q11 · le CSV du mois écrit la ligne — 0,00 € de brut, −300,00 € versés", () => {
    const l = csvMonat(monat(), SD, null).split(/\r?\n/).find((z) => z.includes(MA));
    expect(l, "aucune ligne pour Max au CSV du mois").toBeTruthy();
    const f = l.split(";");
    // Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;
    // AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung;Rundung;…
    expect(f[1], "la Steuerklasse se retrouve par le nom").toBe("1");
    expect(f[2]).toBe("0");
    expect(f[3]).toBe("0,00");
    expect(f[7]).toBe("0,00");
    expect(f[8]).toBe("300,00");
    expect(f[9]).toBe("-300,00");
  });

  it("Q11 · le DATEV porte la Lohnart 2000 à −300,00 € et AUCUNE ligne 1000", () => {
    const z = datevZeilen(monat(), SD).filter((x) => x.name === MA);
    expect(z.map((x) => x.lohnart)).toEqual([2000]);
    expect(z[0].betrag).toBe(-300);
    expect(z[0].personalnr, "la Personalnummer se retrouve par le nom").toBe("4711");  // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    expect(z[0].monat).toBe(MONAT);
    // La règle « la ligne 1000 à zéro ne s'écrit pas » n'a pas bougé.
    expect(z.some((x) => x.lohnart === 1000)).toBe(false);
  });

  it("Q11 · le fichier DATEV du mois s'additionne à ce que la maison verse", () => {
    const res = monat();
    const somme = rund2(datevZeilen(res, SD).reduce((s, x) => s + x.betrag, 0));
    expect(somme).toBe(res.summe.auszahlung);
    expect(csvDatev(res, SD, null)).toContain(";2000;");
  });

  it("Q11 · la ligne ouverte se range PARMI les autres, par ordre de nom", () => {
    expect(monat().rows.map((A) => A.name)).toEqual(["Anna Berger", MA]);
  });

  it("Q11 · le nom écrit est celui qui a signé la retenue, même en casse libre", () => {
    // Le n°321 : la clé indexe, elle ne nomme pas. Sans registre en main, cette
    // porte répète le nom de l'Antrag — le DATEV, lui, retrouve la Personalnummer.
    const res = mitAbzuegen(grundlage(), new Map([["  max MUSTERMANN ", 300]]));
    const A = zeileVon(res, "max MUSTERMANN");
    expect(A).toBeTruthy();
    expect(A.abzuege).toBe(300);
    expect(datevZeilen(res, SD).find((x) => x.lohnart === 2000).personalnr).toBe("4711");  // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
  });

  it("SAIN · un homme QUI A des heures ne reçoit pas de seconde ligne", () => {
    const res = mitAbzuegen(grundlage(), new Map([["anna berger", 50]]));
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].abzuege).toBe(50);
    expect(res.rows[0].auszahlung).toBeCloseTo(110, 2);
  });

  it("SAIN · deux écritures du même homme s'additionnent sur UNE ligne", () => {
    const res = mitAbzuegen(grundlage(), new Map([[MA, 300], ["MAX MUSTERMANN", 57.4]]));
    const A = zeileVon(res, MA);
    expect(res.rows).toHaveLength(2);
    expect(A.abzuege).toBe(357.4);
    expect(A.auszahlung).toBe(-357.4);
  });

  it("SAIN · une retenue de 0,00 € n'invente aucun homme", () => {
    const res = mitAbzuegen(grundlage(), new Map([["Fantom Niemand", 0]]));
    expect(res.rows.map((A) => A.name)).toEqual(["Anna Berger"]);
    expect(res.summe.mitarbeiter).toBe(1);
  });

  it("SAIN · rejeu : repasser par la porte ne double ni la ligne ni l'euro", () => {
    const jeMa = abzuegeJeMitarbeiter({ antraege: ANTRAEGE, monat: MONAT });
    const une = mitAbzuegen(grundlage(), jeMa);
    const deux = mitAbzuegen(une, jeMa);
    expect(deux.rows).toHaveLength(2);
    expect(deux.summe).toEqual(une.summe);
    expect(zeileVon(deux, MA).auszahlung).toBe(-300);
  });

  it("SAIN · régime « euro » : l'arrondi ne touche que l'Auszahlung, et il est nul ici", () => {
    const A = zeileVon(monat("euro"), MA);
    expect(A.brutto).toBe(0);
    expect(A.auszahlung).toBe(-300);
    expect(A.rundung).toBe(0);
  });

  it("SAIN · sans aucune retenue, le mois est exactement celui d'avant", () => {
    const nu = grundlage();
    const res = mitAbzuegen(nu, new Map());
    expect(res.rows.map((A) => A.name)).toEqual(["Anna Berger"]);
    expect(res.summe.mitarbeiter).toBe(nu.summe.mitarbeiter);
    expect(res.summe.auszahlung).toBeCloseTo(nu.summe.brutto, 2);
  });
});
