import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  30.09.2026 · PHASE E, MISSION E2 — LE BANC DE CHAÎNE.
//
//  LA PHRASE DU CONCEPT, mot pour mot (update 10, Wortlaut 219) : « Une
//  Schicht, une personne, un mois donnent les mêmes heures et euros dans
//  Lohn, Lohn-Monat, Nachweis, AZK et export. »
//
//  CE BANC LA PREND AU MOT. Un homme, une Schicht, un mois, et CINQ
//  surfaces interrogées l'une après l'autre :
//   ① Lohn ................. `berechneLohnMonat` (l'agrégateur)
//   ② Lohn-Monat ........... `lohnMonatEinheitlich` (la carte des entrées)
//   ③ Nachweis ............. `nachweisMonat` (le Stundenzettel signé)
//   ④ AZK .................. `nachweisMonat().azk` (le compte-temps)
//   ⑤ Export ............... `csvMonat` et `datevZeilen` (le Steuerberater)
//  Les cinq doivent dire LES MÊMES heures et LE MÊME euro. Là où elles ne le
//  peuvent pas — le VMA exonéré n'entre pas au brut — le banc le dit, il ne
//  le contourne pas.
//
//  ET LE MÊME FIL AVEC UNE KONDITION DATÉE : le mois d'avant garde son taux,
//  le mois d'après prend le neuf, sur les cinq surfaces à la fois. C'est le
//  point de la mission E2 que rien d'autre ne prouve de bout en bout.
//
//  MONDE INVENTÉ, aucune donnée personnelle : « P-E2K-MA », Vollzeit 168 h,
//  une Schicht de huit heures nettes le jeudi 10 septembre 2026.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, csvMonat, datevZeilen } from "../logic.js";
import { nachweisMonat } from "../nachweis.js";
import { lohnMonatEinheitlich, lohnDivergenz } from "../einheit.js";
import { sdAm } from "../konditionen.js";
import { namensSchluessel } from "../../../lib/format.js";
import { geldLinie, statusWirkung } from "../../../lib/lohn.js";

const MA = { id: "e2k-ma", name: "P-E2K-MA", vertrag: "vollzeit_168", steuerklasse: "1" };
const SATZ = 15;
const SD = Object.freeze({
  mitarbeiter: [MA],
  loehne: { "e2k-ma": { std: SATZ } },
  funktionsZusaetze: {},
  // Aucune règle de Zuschlag : la chaîne se vérifie de tête (8 h × 15,00 €),
  // et c'est le nombre qui compte, pas sa complication.
  zuschlaege: { feiertage: [], regeln: [] },
  vertragStunden: {},
});
const MONAT = "2026-09";
// Le Stundenzettel relit `monday` + `tag` (nachweis.js l.280) là où la paie
// lit `date` : la fixture porte les DEUX, comme une Schicht qui sort du plan
// (`allEinsaetze(...).map(e => ({...e, date: dayDate(e.monday, e.tag)}))`).
// Le jeudi 10.09.2026 : lundi 07.09, index 3.
const STATUS = "Erfolgreich";
const SCHICHT = Object.freeze({
  id: "e2k-1", name: MA.name, funktion: "100 SI",
  monday: "2026-09-07", tag: 3, date: "2026-09-10",
  von: "08:00", bis: "16:30", net: 480, status: STATUS, wirk: statusWirkung(STATUS),
});
const CLE = namensSchluessel(MA.name);
const ATTENDU_STUNDEN = 8;
const ATTENDU_EURO = 120;

/** Les cinq surfaces, interrogées sur le MÊME monde. */
const messen = (sd, monat = MONAT, einsaetze = [SCHICHT]) => {
  const res = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat });
  const { karte, tot } = lohnMonatEinheitlich({ einsaetze, sd, konfig: {}, monat });
  const nw = nachweisMonat({ monat, name: MA.name, sd, einsaetze, kategorien: [] });
  const csv = csvMonat(res, sd, null);
  const datev = datevZeilen(res, sd);
  return { res, karte: karte[CLE], tot, nw, csv, datev };
};

// ------------------------------------------------------------
describe("E2 KETTE · le socle — le banc voit bien une Schicht qui paie", () => {
  const m = messen(SD);
  it("une ligne, huit heures, cent vingt euros", () => {
    expect(m.res.rows, "un seul homme au mois").toHaveLength(1);
    expect(m.res.rows[0].count).toBe(1);
    expect(m.res.rows[0].netMin).toBe(480);
    expect(m.res.rows[0].grund).toBe(ATTENDU_EURO);
    expect(m.res.rows[0].zuschlagSum, "aucune règle de Zuschlag").toBe(0);
  });
});

describe("E2 KETTE ① à ⑤ — les mêmes HEURES sur les cinq surfaces", () => {
  const m = messen(SD);

  it("Lohn, Lohn-Monat, Nachweis et AZK disent huit heures", () => {
    expect(m.res.rows[0].einsatzStd, "Lohn").toBe(ATTENDU_STUNDEN);
    expect(m.karte.net / 60, "Lohn-Monat").toBe(ATTENDU_STUNDEN);
    expect(m.nw.kopf.grundlohnStunden, "Nachweis").toBe(ATTENDU_STUNDEN);
    expect(m.nw.azk.ist, "AZK").toBe(ATTENDU_STUNDEN);
  });

  it("l'export porte les mêmes heures décimales", () => {
    // La colonne « Netto-Stunden » du CSV du mois, sur la ligne du salarié.
    const ligne = m.csv.trim().split(/\r?\n/).find((l) => l.includes(MA.name));
    expect(ligne, "le CSV nomme l'homme").toBeTruthy();
    expect(ligne, "et ses huit heures").toMatch(/;8,00;/);
  });

  it("et le compte-temps se comporte comme un compte-temps : 8 h sur 168 h dues", () => {
    expect(m.nw.azk.soll).toBe(168);
    expect(m.nw.azk.abbau, "160 h manquantes se reprennent du compte").toBe(160);
    expect(m.nw.azk.aufbau).toBe(0);
    expect(m.nw.kontrollen.azkKette, "la chaîne du compte se referme").toBe(true);
  });
});

describe("E2 KETTE ① à ⑤ — le MÊME euro sur les cinq surfaces", () => {
  const m = messen(SD);
  const datevSumme = geldLinie(m.datev
    .filter((z) => z.mitarbeiter === MA.name || z.name === MA.name || true)
    .reduce((s, z) => s + (+z.betrag || 0), 0));

  it("Lohn, Lohn-Monat et Nachweis versent cent vingt euros", () => {
    expect(m.res.rows[0].brutto, "Lohn").toBe(ATTENDU_EURO);
    expect(m.karte.brutto, "Lohn-Monat").toBe(ATTENDU_EURO);
    expect(m.tot.brutto, "le total du mois").toBe(ATTENDU_EURO);
    expect(m.nw.lohnkosten.gesamt, "Nachweis").toBe(ATTENDU_EURO);
  });

  it("le DATEV et le CSV portent le même euro, au centime", () => {
    expect(datevSumme, "somme des lignes DATEV").toBe(ATTENDU_EURO);
    const ligne = m.csv.trim().split(/\r?\n/).find((l) => l.includes(MA.name));
    expect(ligne).toMatch(/120,00/);
  });

  it("et la divergence, posée entre les cinq, dit « einig »", () => {
    const d = lohnDivergenz([
      { quelle: "Lohn", wert: m.res.rows[0].brutto },
      { quelle: "Lohn-Monat", wert: m.karte.brutto },
      { quelle: "Nachweis", wert: m.nw.lohnkosten.gesamt },
      { quelle: "DATEV", wert: datevSumme },
    ]);
    expect(d.stand).toBe("einig");
    expect(d.spanne).toBe(0);
    expect(d.fehlend, "aucune surface muette").toEqual([]);
  });
});

describe("E2 KETTE ⑥ — la Kondition datée traverse les cinq surfaces", () => {
  const VERSIONS = [
    { id: "v1", mitarbeiterId: MA.id, art: "grundlohn", schluessel: "",
      wert: SATZ, gueltigAb: "2026-01-01" },
    { id: "v2", mitarbeiterId: MA.id, art: "grundlohn", schluessel: "",
      wert: 16.5, gueltigAb: "2026-10-01" },
  ];
  // Le jeudi 08.10.2026 : lundi 05.10, index 3.
  const OKTOBER = Object.freeze({ ...SCHICHT, id: "e2k-2",
    monday: "2026-10-05", tag: 3, date: "2026-10-08" });

  it("septembre reste à 120,00 € partout, après le changement d'octobre", () => {
    const m = messen(sdAm(SD, VERSIONS, MONAT), MONAT, [SCHICHT]);
    expect(m.res.rows[0].brutto).toBe(120);
    expect(m.karte.brutto).toBe(120);
    expect(m.nw.lohnkosten.gesamt).toBe(120);
  });

  it("octobre paie 132,00 € partout, sans toucher à septembre", () => {
    const m = messen(sdAm(SD, VERSIONS, "2026-10"), "2026-10", [OKTOBER]);
    expect(m.res.rows[0].brutto).toBe(132);          // 8 × 16,50
    expect(m.karte.brutto).toBe(132);
    expect(m.nw.lohnkosten.gesamt).toBe(132);
    const ligne = m.csv.trim().split(/\r?\n/).find((l) => l.includes(MA.name));
    expect(ligne).toMatch(/132,00/);
  });

  it("et les deux mois lus dans le MÊME tirage ne se contaminent pas", () => {
    const sept = messen(sdAm(SD, VERSIONS, MONAT), MONAT, [SCHICHT]);
    const okt = messen(sdAm(SD, VERSIONS, "2026-10"), "2026-10", [OKTOBER]);
    const d = lohnDivergenz([
      { quelle: "September", wert: sept.karte.brutto },
      { quelle: "Oktober", wert: okt.karte.brutto },
    ]);
    expect(d.stand, "deux mois différents DOIVENT différer").toBe("abweichung");
    expect(d.spanne).toBe(12);
  });
});

describe("E2 KETTE ⑦ — le VMA exonéré ne monte pas le brut, et le Nachweis le dit", () => {
  const sdVma = { ...SD, vma: { modus: "auszahlung", satz: 14, schwelle: 8, gueltigAb: "" } };

  it("la ligne VMA existe dans la paie ET dans le Stundenzettel, au même euro", () => {
    const m = messen(sdVma);
    expect(m.karte.vmaTage).toBe(1);
    expect(m.karte.vma).toBe(14);
    // Le Stundenzettel l'additionne à ses Lohnkosten quand il est VERSÉ.
    expect(m.nw.lohnkosten.gesamt).toBe(134);
    // Et le brut imposable, lui, ne bouge pas d'un centime.
    expect(m.karte.brutto).toBe(ATTENDU_EURO);
  });

  it("l'écart entre « Brutto » et « Lohnkosten-Gesamt » est nommé, pas masqué", () => {
    const m = messen(sdVma);
    const d = lohnDivergenz([
      { quelle: "Brutto (Lohn)", wert: m.karte.brutto },
      { quelle: "Lohnkosten (Nachweis)", wert: m.nw.lohnkosten.gesamt },
    ]);
    expect(d.stand).toBe("abweichung");
    expect(d.spanne, "et l'écart EST le VMA versé").toBe(m.karte.vma);
  });
});
