import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  01.10.2026 · MISSION E2b, APPELANT 2 : `modules/lohn/logic.js` —
//  `lohnEinsatz` (donc `berechneLohnMonat`, `maVerlauf`, `maMonatDetail`) et
//  les portes d'export `csvMonat`, `csvDatev`, `csvLohnGesamt`, `datevZeilen`,
//  plus les absences payées du mois (`kategorienLohn`).
//
//  CE QUI LISAIT LE TAUX DU JOUR DU CALCUL : `lohnEinsatz` → `lohnVoll` sur
//  le barème nu, et `kategorienLohn` → `sd.loehne[id].std` pour TOUTES les
//  journées d'absence du mois. CE QUI LIT MAINTENANT LA DATE : rien n'a été
//  réécrit dans ce fichier. `lohnEinsatz` passait déjà `e.date` à `lohnVoll`,
//  et les journées d'absence arrivent datées (`kategorienAusDaten`) : la
//  porte unique (`sdZumTag`) suffit. Ce banc le PROUVE au lieu de le croire.
//
//  DEUX ÉTAGES : UNIT, une Schicht de part et d'autre du 1er octobre ;
//  KETTE, la semaine du plan (lundi 28.09 au dimanche 04.10) passée par le
//  plan réel (`allEinsaetze`), puis par les sept surfaces de ce fichier.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import {
  berechneLohnMonat, lohnEinsatz, maVerlauf, maMonatDetail, csvMonat, csvDatev, csvLohnGesamt, datevZeilen,
} from "../logic.js";
import { lohnMonatEinheitlich } from "../einheit.js";
import { namensSchluessel } from "../../../lib/format.js";
import { geldLinie, statusWirkung } from "../../../lib/lohn.js";
import { konditionenAnwenden } from "../konditionen.js";
import { welt, einsaetzeVon, SD, MA_A, MA_B, KATEGORIEN_A } from "./e2b-welt.js";

const VERSION = [{ id: "g1", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" }];
const EINS = einsaetzeVon(welt());
const kats = (monat) => new Map([[MA_A.name, KATEGORIEN_A.filter((k) => k.datum.slice(0, 7) === monat)]]);
const zeile = (csv, name) => csv.trim().split(/\r?\n/).find((l) => l.includes(name)).split(";");
const kopf = (csv) => csv.split(/\r?\n/)[0].split(";");
const spalte = (csv, name, col) => zeile(csv, name)[kopf(csv).indexOf(col)];

afterEach(() => { konditionenAnwenden(null); });

describe("E2b ② UNIT : `lohnEinsatz` reçoit la date de la Schicht", () => {
  const S = (date) => ({ id: "u-" + date, name: MA_A.name, funktion: "100 SI", date,
    von: "08:00", bis: "16:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") });
  it("30.09 : 17,00 €/h ; 01.10 : 18,50 €/h", () => {
    konditionenAnwenden(VERSION);
    expect(lohnEinsatz(SD, {}, S("2026-09-30")).rate).toBe(17);
    expect(lohnEinsatz(SD, {}, S("2026-10-01")).rate).toBe(18.5);
    expect(lohnEinsatz(SD, {}, S("2026-10-01")).brutto).toBe(148);
  });
});

describe("E2b ② KETTE : la semaine à cheval sur le 1er octobre, sur sept surfaces", () => {
  const messen = (monat) => {
    const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: {}, monat, kategorienJeMa: kats(monat) });
    return {
      res,
      einheit: lohnMonatEinheitlich({ einsaetze: EINS, sd: SD, konfig: {}, monat, kategorienJeMa: kats(monat) }),
      verlauf: maVerlauf({ einsaetze: EINS, sd: SD, konfig: {}, name: MA_A.name, periode: "monat" }),
      detail: maMonatDetail({ einsaetze: EINS, sd: SD, konfig: {}, name: MA_A.name, monat }),
      csv: csvMonat(res, SD, null),
      datev: csvDatev(res, SD, null),
      gesamt: csvLohnGesamt(res, SD, null, { abgerechnet: {} }),
      zeilen: datevZeilen(res, SD),
    };
  };

  it("sans version : septembre 136 € de Grundlohn, octobre 353 €", () => {
    konditionenAnwenden([]);
    expect(spalte(messen("2026-09").csv, MA_A.name, "Grundlohn")).toBe("136,00");
    expect(spalte(messen("2026-10").csv, MA_A.name, "Grundlohn")).toBe("353,00");
  });

  it("avec la version : septembre ne bouge pas d'un centime, sur chaque surface", () => {
    konditionenAnwenden([]);
    const avant = messen("2026-09");
    konditionenAnwenden(VERSION);
    const apres = messen("2026-09");
    expect(apres.csv).toBe(avant.csv);
    expect(apres.datev).toBe(avant.datev);
    expect(apres.gesamt).toBe(avant.gesamt);
    expect(JSON.stringify(apres.zeilen)).toBe(JSON.stringify(avant.zeilen));
    expect(apres.einheit.karte[namensSchluessel(MA_A.name)].brutto).toBe(256);  // 136 + Urlaub 120
    expect(apres.verlauf.rows.find((r) => r.key === "2026-09").grund).toBe(136);
  });

  it("octobre : chaque Schicht au taux d'octobre, l'absence du 05.10 aussi", () => {
    konditionenAnwenden(VERSION);
    const m = messen("2026-10");
    // 01.10 100 SI 8 h × 18,50 + 02.10 250 BE 8 h × 18,00 + 04.10 5 h × 18,50
    expect(spalte(m.csv, MA_A.name, "Grundlohn")).toBe("384,50");
    // Zuschläge du dimanche soir : 2,840909… h·taux, au taux du jour
    expect(spalte(m.csv, MA_A.name, "Zuschlaege")).toBe("52,56");
    expect(spalte(m.csv, MA_A.name, "AbwesenheitBezahlt"), "Urlaub du 05.10 × 16,50").toBe("132,00");
    expect(spalte(m.csv, MA_B.name, "Grundlohn"), "l'autre homme n'a pas de version").toBe("288,00");
  });

  it("les sept surfaces disent le même euro d'octobre", () => {
    konditionenAnwenden(VERSION);
    const m = messen("2026-10");
    const brutto = +spalte(m.csv, MA_A.name, "Brutto").replace(",", ".");
    expect(brutto).toBe(569.06);
    expect(m.res.rows.find((r) => r.name === MA_A.name).brutto).toBeCloseTo(brutto, 2);
    expect(m.einheit.karte[namensSchluessel(MA_A.name)].brutto).toBe(brutto);
    expect(+spalte(m.gesamt, MA_A.name, "Brutto").replace(",", ".")).toBe(brutto);
    expect(m.verlauf.rows.find((r) => r.key === "2026-10").brutto, "Verlauf du mois (sans absence)").toBe(geldLinie(384.5 + 52.56));
    const detailGrund = geldLinie(m.detail.reduce((s, r) => s + r.L.grund, 0));
    expect(detailGrund, "détail du PDF").toBe(384.5);
    const datevA = geldLinie(m.zeilen.filter((z) => z.name === MA_A.name).reduce((s, z) => s + (+z.betrag || 0), 0));
    expect(datevA, "lignes DATEV").toBe(brutto);
  });
});
