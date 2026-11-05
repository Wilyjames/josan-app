// ============================================================
//  04.11.2026 · LN-ABGLEICH — AZK NACH DEN LOHNNACHWEISEN (Entscheide 1 und 2).
//
//  Inhaber : « 1 les azk sont payer le mois suivant. 2 bloquer a 0. » · « tte les regle c est ab 01.09 ».
//  Aufbau im Monat einbehalten (− Aufbau × Grundlohn), im Folgemonat ausgezahlt ; Abbau nur aus dem
//  Saldo ; NEU nie < 0 ; ein Saldo aus Monaten VOR dem Stichtag ist schon bezahlt (kein zweites Geld).
//  Erwartungen von Hand gerechnet : Grundlohn 15 €, Minijob 36 h Soll, Tage zu 8 h (08:00–16:30).
//
//  MONDE INVENTÉ : « LN-Bert ».
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto, azkJournalFuer } from "../nachweis.js";
import { azkFolgemonat } from "../azkFolgemonat.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { AZK_ABBAU_LOHNART, AZK_AUFBAU_VORMONAT_LOHNART, AZK_AUFBAU_EINBEHALT_LOHNART } from "../../../lib/lohnarten.js";

const MA = { id: "ln-b", name: "LN-Bert", vertrag: "geringfuegig_36" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const tage = (montagIso, n = 5) => Array.from({ length: n }, (_, tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${montagIso}-${tag}`, name: MA.name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "LN Musterbahnhof", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
// Aug : 1 Woche (40 h) · Sep : 2 Wochen (80 h) · Okt : 1 Woche (40 h) · Nov : 1 Tag (8 h)
const EINS = [...tage("2026-08-03"), ...tage("2026-09-07"), ...tage("2026-09-14"), ...tage("2026-10-05"), ...tage("2026-11-02", 1)];
const kette = (monat, extra = {}) => azkVormonatAuto({ monat, name: MA.name, sd: SD, einsaetze: EINS, maId: MA.id, mitAufbau: true, ...extra });
const nw = (monat, extra = {}) => { const k = kette(monat, extra);
  return nachweisMonat({ monat, name: MA.name, sd: SD, einsaetze: EINS, kategorien: [], azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar, ...extra }); };

describe("LN-ABGLEICH · AZK — Aufbau einbehalten, im Folgemonat ausgezahlt", () => {
  it("August (vor dem Stichtag) : wie bisher — 4 h Aufbau ins Konto, alles mit dem Einsatzlohn bezahlt", () => {
    const n = nw("2026-08");
    expect(n.azk.aufbau).toBe(4); expect(n.azk.neu).toBe(4); expect(n.azk.folgemonat).toBeUndefined();
    expect(n.lohnkosten.gesamt).toBe(600); expect(n.lohnkosten.azkAuszahlung).toBeUndefined();
  });
  it("September : 80 h gegen 36 h → 44 h Aufbau EINBEHALTEN (−660 €) ; der August-Saldo (4 h) bleibt im Konto", () => {
    const n = nw("2026-09");
    expect(n.azk).toMatchObject({ vormonat: 4, aufbau: 44, abbau: 0, ausgezahlt: 0, neu: 48 });
    expect(n.lohnkosten.azkAuszahlung).toMatchObject({ aufbauStunden: 44, aufbauEuro: 660, vormonatEuro: 0, betrag: -660 });
    expect(n.lohnkosten.gesamt).toBe(1200 - 660 + 80);   // + VMA 10 Tage × 8 € (ausgezahlt, ab 01.09.2026)
    expect(n.kontrollen.azkKette).toBe(true);
  });
  it("Oktober : der September-Aufbau (44 h) wird AUSGEZAHLT (+660 €), der neue (4 h) einbehalten (−60 €)", () => {
    const n = nw("2026-10");
    expect(n.azk).toMatchObject({ vormonat: 48, vormonatAufbau: 44, aufbau: 4, ausgezahlt: 44, neu: 8 });
    expect(n.lohnkosten.azkAuszahlung).toMatchObject({ vormonatStunden: 44, vormonatEuro: 660, aufbauEuro: 60, betrag: 600 });
    expect(n.lohnkosten.gesamt).toBe(600 + 600 + 40);   // + VMA 5 × 8 €
    expect(n.kontrollen.azkKette).toBe(true);
  });
  it("November : 8 h gegen 36 h — Abbau nur bis zum Saldo (8 h) ; bezahlt nur der einbehaltene Teil (4 h × 15 €), der August-Teil war schon bezahlt", () => {
    const n = nw("2026-11");
    expect(n.azk).toMatchObject({ vormonat: 8, abbau: 8, abbauOhneSaldo: 20, abbauBezahlt: 4, ausgezahlt: 0, neu: 0 });
    expect(n.lohnkosten.azkAuszahlung).toMatchObject({ abbauStunden: 4, abbauEuro: 60, abbauUnbezahlt: 4, betrag: 60 });
    expect(n.lohnkosten.gesamt).toBe(120 + 60 + 8);   // + VMA 1 × 8 €
  });
  it("über alle Monate : jede gearbeitete Stunde genau einmal bezahlt (Aug–Nov 168 h → 2.520 €, plus 4 h Abbau aus dem einbehaltenen Teil)", () => {
    const summe = ["2026-08", "2026-09", "2026-10", "2026-11"].reduce((s, m) => { const lk = nw(m).lohnkosten; return s + lk.gesamt - lk.vmaAusgezahlt; }, 0);   // ohne VMA (steuerfrei, kein Lohn)
    // 168 h × 15 € = 2.520 € gearbeitet ; einbehalten 48 h, ausgezahlt 44 h, als Abbau bezahlt 4 h → 2.520 €
    // plus 0 : der Abbau November (8 h) verbraucht 4 h August (schon bezahlt) und 4 h Oktober (einbehalten).
    expect(summe).toBe(2520);
  });
  it("NEU nie < 0 : ein negativer Vormonat von Hand wird auf 0 ausgeglichen, sichtbar im Journal", () => {
    const merk = { [`${MA.id}|2026-10`]: { azkVormonat: -10, grund: "Altbestand" } };
    const n = nw("2026-10", { merk });
    expect(n.azk.neu).toBe(0); expect(n.azk.ausgleich).toBe(6); expect(n.azk.unterdeckung).toBe(false);
    const j = azkJournalFuer({ name: MA.name, sd: SD, einsaetze: EINS, maId: MA.id, merk, bisMonat: "2026-10" });
    expect(j.some((b) => b.art === "ausgleich" && b.stunden === 6)).toBe(true);
  });
  it("die reine Regel : Abbau gekappt, Auszahlung erst nach dem Abbau", () => {
    expect(azkFolgemonat({ vormonat: 10, aufbau: 0, abbau: 25 }, { vormonatAufbau: 10, bezahlbar: 10 })).toMatchObject({ abbau: 10, abbauBezahlt: 10, ausgezahlt: 0, neu: 0 });
    expect(azkFolgemonat({ vormonat: 10, aufbau: 0, abbau: 3 }, { vormonatAufbau: 10, bezahlbar: 10 })).toMatchObject({ abbau: 3, ausgezahlt: 7, neu: 0 });
    expect(azkFolgemonat({ vormonat: -5, aufbau: 2, abbau: 0 }, {})).toMatchObject({ neu: 0, ausgleich: 3 });
  });
});

describe("LN-ABGLEICH · AZK — dieselbe Zahl im Lohn-Monat und im DATEV (1007 · 1008 · 1009)", () => {
  const monatRes = (monat) => {
    const karte = azkAuszahlungJeMa({ monat, sd: SD, einsaetze: EINS, merk: {}, azkKorrekturen: [], personal: [MA] });
    return berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: { nurBestaetigt: false }, monat, azkAuszahlungJeMa: karte });
  };
  it("September : Brutto 1.200 − 660 = 540 € ; DATEV 1009 « einbehalten » −660 €", () => {
    const res = monatRes("2026-09"); const A = res.rows[0];
    expect(A.azkAufbauEuro).toBe(660); expect(A.azkAuszahlung).toBe(-660); expect(A.brutto).toBe(540);
    const z = datevZeilen(res, SD).filter((x) => x.lohnart === AZK_AUFBAU_EINBEHALT_LOHNART);
    expect(z).toEqual([expect.objectContaining({ stunden: -44, betrag: -660 })]);
  });
  it("Oktober : Brutto 600 + 660 − 60 = 1.200 € ; 1008 +660 €, 1009 −60 €", () => {
    const res = monatRes("2026-10"); const A = res.rows[0];
    expect(A.brutto).toBe(1200);
    const z = datevZeilen(res, SD);
    expect(z.find((x) => x.lohnart === AZK_AUFBAU_VORMONAT_LOHNART)).toMatchObject({ stunden: 44, betrag: 660 });
    expect(z.find((x) => x.lohnart === AZK_AUFBAU_EINBEHALT_LOHNART)).toMatchObject({ betrag: -60 });
  });
  it("November : 1007 Abbau 4 h × 15 € = 60 €", () => {
    const res = monatRes("2026-11");
    expect(res.rows[0].brutto).toBe(180);
    expect(datevZeilen(res, SD).find((x) => x.lohnart === AZK_ABBAU_LOHNART)).toMatchObject({ stunden: 4, betrag: 60 });
  });
});
