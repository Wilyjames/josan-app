// ============================================================
//  31.10.2026 · B-13 `feat/azk-auszahlung-einstellungen` (K1E-17).
//
//  Wortlaut des Inhabers, 31.10.2026 ~04:35Z (docs/INHABER-ENTSCHEIDE/
//  K1-ENTSCHEIDE-2026-10-31.md, K1E-17, origin/docs/inhaber-entscheide) :
//      « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais
//        laisse tout ces parametre au lohnmanager »
//      « Laisse le parametre au lohnmanager c est lui qui decide »
//  Standard Aufbau AUS : docs/ANFORDERUNGEN-WORTLAUT.md:600,
//      « les heres supplementaire vont tjrs au compteur » (19.08.2026).
//
//  WAS DIESE BANK HÄLT :
//   ① die drei Einstellungen und ihre Standards (Abbau EIN, Aufbau AUS,
//      ab 01.11.2026) ;
//   ② der Abbau wird ab dem Stichtag zum GRUNDLOHN bezahlt (nie zum
//      Stundensatz mit Funktionszusatz, nie mit Zuschlag) ;
//   ③ der Aufbau bleibt im Standard im Konto ; eingeschaltet wird er
//      ausgezahlt und verlässt das Konto (nie Konto UND Geld) ;
//   ④ vor dem Stichtag ändert sich NICHTS, Byte für Byte ;
//   ⑤ Lohn-Monat und DATEV übernehmen dieselbe Zahl, eigene Lohnart ;
//   ⑥ das Lohn-Panel trägt die drei Felder.
//  Die Erwartungen sind von Hand gerechnet (Stunden × 15,00 €), nicht aus
//  dem Code gelesen.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkJournalFuer } from "../nachweis.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { azkAuszahlungEinstellungen, azkAuszahlungGilt, AZK_AUSZAHLUNG_AB_STANDARD } from "../azkAuszahlungRegel.js";
import { AZK_ABBAU_LOHNART, AZK_AUFBAU_LOHNART } from "../../../lib/lohnarten.js";

const GRUNDLOHN = 15;            // €/h — der Grundlohn
const ZUSATZ_100 = 3;            // €/h — Funktionszusatz « 100 SI » : Stundensatz 18 €/h
const sdMit = (azkAuszahlung) => normSd({
  mitarbeiter: [
    { id: "m1", name: "Lili", vertrag: "teilzeit_80" },       // Soll 80 h
    { id: "m2", name: "Bert", vertrag: "geringfuegig_36" },   // Soll 36 h
  ],
  loehne: { m1: { std: GRUNDLOHN, zusaetze: { 100: ZUSATZ_100 } }, m2: { std: GRUNDLOHN, zusaetze: { 100: ZUSATZ_100 } } },
  ...(azkAuszahlung ? { azkAuszahlung } : {}),
});
// fünf Werktage zu 8 h (08:00–16:30, 30 min Pause) ab einem Montag — 40 h Ist.
const woche = (name, montagIso) => [0, 1, 2, 3, 4].map((tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${name}-${montagIso}-${tag}`, name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "Speyer Bf", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
const NOV = "2026-11", OKT = "2026-10";
const EINS = [...woche("Lili", "2026-11-02"), ...woche("Bert", "2026-11-02"), ...woche("Lili", "2026-10-05"), ...woche("Bert", "2026-10-05")];
const nw = (sd, name, monat, azkVormonat = 0) => nachweisMonat({ monat, name, sd, einsaetze: EINS, kategorien: [], azkVormonat });

describe("B-13 ① die drei Einstellungen des Lohn-Managers und ihre Standards", () => {
  it("ohne Eintrag : Abbau bezahlt EIN, Aufbau ausgezahlt AUS, gilt ab 01.11.2026", () => {
    expect(azkAuszahlungEinstellungen({})).toEqual({ abbauBezahlt: true, aufbauAusgezahlt: false, ab: "2026-11-01" });
    expect(AZK_AUSZAHLUNG_AB_STANDARD).toBe("2026-11-01");
  });
  it("ein gesetzter Wert gewinnt ; ein unlesbares Datum fällt auf den Standard", () => {
    expect(azkAuszahlungEinstellungen({ azkAuszahlung: { abbauBezahlt: false, aufbauAusgezahlt: true, ab: "2027-01-01" } }))
      .toEqual({ abbauBezahlt: false, aufbauAusgezahlt: true, ab: "2027-01-01" });
    expect(azkAuszahlungEinstellungen({ azkAuszahlung: { ab: "01.11.2026" } }).ab).toBe("2026-11-01");
  });
  it("der Monat folgt, wenn sein ERSTER Tag am Stichtag oder danach liegt", () => {
    expect(azkAuszahlungGilt({}, OKT)).toBe(false);
    expect(azkAuszahlungGilt({}, NOV)).toBe(true);
    expect(azkAuszahlungGilt({ azkAuszahlung: { ab: "2026-11-15" } }, NOV), "Stichtag in der Monatsmitte : der Monat bleibt alt").toBe(false);
    expect(azkAuszahlungGilt({ azkAuszahlung: { ab: "2026-11-15" } }, "2026-12")).toBe(true);
  });
});

describe("B-13 ② Abbau bezahlt — zum Grundlohn, ab dem Stichtag", () => {
  it("Lili, November : 40 h Ist gegen 80 h Soll → 40 h Abbau × 15,00 € = 600,00 € in Lohnkosten-Gesamt", () => {
    const aus = nw(sdMit({ abbauBezahlt: false }), "Lili", NOV);
    const ein = nw(sdMit(null), "Lili", NOV);
    expect(ein.azk.abbau).toBe(40);
    expect(ein.azk.auszahlung).toMatchObject({ abbauStunden: 40, abbauEuro: 600, aufbauStunden: 0, aufbauEuro: 0, betrag: 600, grundlohn: 15 });
    expect(ein.lohnkosten.azkAuszahlung.abbauEuro).toBe(40 * GRUNDLOHN);
    expect(ein.lohnkosten.gesamt, "Gesamt = ohne Einstellung + 600,00 €").toBe(Math.round((aus.lohnkosten.gesamt + 600) * 100) / 100);
    expect(ein.azk.neu, "das Konto sinkt wie bisher").toBe(-40);
    expect(ein.kontrollen.azkKette).toBe(true);
  });
  it("nie der Stundensatz mit Funktionszusatz (18 €/h), nie ein Zuschlag", () => {
    const ein = nw(sdMit(null), "Lili", NOV);
    expect(ein.azk.auszahlung.abbauEuro).not.toBe(40 * (GRUNDLOHN + ZUSATZ_100));
    expect(ein.azk.auszahlung.grundlohn).toBe(ein.lohnkosten.grundlohn.satz);
    expect(ein.azk.auszahlung.abbauEuro).toBe(600);
  });
  it("ausgeschaltet : kein Geld, das Konto sinkt trotzdem — das heutige Verhalten", () => {
    const n = nw(sdMit({ abbauBezahlt: false }), "Lili", NOV);
    expect(n.azk.abbau).toBe(40);
    expect(n.azk.auszahlung).toBeUndefined();
    expect(n.lohnkosten.azkAuszahlung).toBeUndefined();
  });
});

describe("B-13 ③ Aufbau — Standard ins Konto (« les heres supplementaire vont tjrs au compteur »)", () => {
  it("Bert, November, Standard : 4 h Aufbau gehen ins Konto, kein Geld", () => {
    const n = nw(sdMit(null), "Bert", NOV);
    expect(n.azk.aufbau).toBe(4);
    expect(n.azk.neu).toBe(4);
    expect(n.azk.auszahlung).toBeUndefined();
    expect(n.azk.ausgezahlt).toBeUndefined();
    expect(n.lohnkosten.gesamt).toBe(nw(sdMit({ aufbauAusgezahlt: false, abbauBezahlt: false }), "Bert", NOV).lohnkosten.gesamt);
  });
  it("eingeschaltet : 4 h × 15,00 € = 60,00 € ausgezahlt, und sie verlassen das Konto", () => {
    const n = nw(sdMit({ aufbauAusgezahlt: true }), "Bert", NOV, 10);
    expect(n.azk.aufbau).toBe(4);
    expect(n.azk.ausgezahlt).toBe(4);
    expect(n.azk.auszahlung).toMatchObject({ aufbauStunden: 4, aufbauEuro: 60, abbauStunden: 0, betrag: 60 });
    expect(n.azk.neu, "Vormonat 10 h + 4 Aufbau − 4 ausgezahlt").toBe(10);
    expect(n.kontrollen.azkKette).toBe(true);
    const ohne = nw(sdMit(null), "Bert", NOV, 10);
    expect(n.lohnkosten.gesamt).toBe(Math.round((ohne.lohnkosten.gesamt + 60) * 100) / 100);
  });
  it("der AZK-Journal nennt die Auszahlung als Bewegung", () => {
    const j = azkJournalFuer({ name: "Bert", sd: sdMit({ aufbauAusgezahlt: true }), einsaetze: EINS, maId: "m2", bisMonat: NOV });
    const nov = j.filter((b) => b.monat === NOV);
    expect(nov.map((b) => b.art)).toEqual(["aufbau", "auszahlung"]);
    expect(nov[1]).toMatchObject({ stunden: 4, richtung: "−" });
    expect(nov[1].danach).toBe(nov[0].davor);
  });
});

describe("B-13 ④ vor dem Stichtag : unverändert, Byte für Byte — keine Rückrechnung", () => {
  it("Oktober 2026 rechnet mit und ohne Einstellungen gleich", () => {
    for (const name of ["Lili", "Bert"]) {
      const ohne = JSON.stringify(nw(normSd({ ...sdMit(null), azkAuszahlung: { abbauBezahlt: false, aufbauAusgezahlt: false } }), name, OKT));
      expect(JSON.stringify(nw(sdMit(null), name, OKT)), name).toBe(ohne);
      expect(JSON.stringify(nw(sdMit({ aufbauAusgezahlt: true }), name, OKT)), name).toBe(ohne);
      expect(nw(sdMit(null), name, OKT).azk.auszahlung).toBeUndefined();
    }
  });
  it("Stichtag verschoben auf 01.12.2026 : November bleibt ebenfalls alt", () => {
    const n = nw(sdMit({ ab: "2026-12-01" }), "Lili", NOV);
    expect(n.azk.abbau).toBe(40);
    expect(n.azk.auszahlung).toBeUndefined();
    expect(n.lohnkosten.gesamt).toBe(nw(sdMit({ abbauBezahlt: false }), "Lili", NOV).lohnkosten.gesamt);
  });
});

describe("B-13 ⑤ Lohn-Monat und DATEV übernehmen dieselbe Zahl", () => {
  const lohn = (sd, monat) => berechneLohnMonat({ einsaetze: EINS, sd, konfig: {}, monat,
    azkAuszahlungJeMa: azkAuszahlungJeMa({ monat, sd, einsaetze: EINS }) });
  it("November : Lili + 600,00 € im Brutto, eine Zeile Lohnart 1007 (40 h, 600,00 €)", () => {
    const sd = sdMit(null);
    const karte = azkAuszahlungJeMa({ monat: NOV, sd, einsaetze: EINS });
    expect([...karte.keys()]).toEqual(["lili"]);
    const ohne = berechneLohnMonat({ einsaetze: EINS, sd, konfig: {}, monat: NOV });
    const mit = lohn(sd, NOV);
    const L0 = ohne.rows.find((r) => r.name === "Lili"), L1 = mit.rows.find((r) => r.name === "Lili");
    expect(L1.azkAuszahlung).toBe(600);
    expect(L1.brutto).toBe(Math.round((L0.brutto + 600) * 100) / 100);
    expect(mit.summe.azkAuszahlung).toBe(600);
    const z = datevZeilen(mit, sd).filter((x) => x.name === "Lili");
    const azkZ = z.filter((x) => x.lohnart === AZK_ABBAU_LOHNART);
    expect(azkZ).toHaveLength(1);
    expect(azkZ[0]).toMatchObject({ stunden: 40, betrag: 600 });
    expect(Math.round(z.reduce((s, x) => s + x.betrag, 0) * 100) / 100, "Summe der Lohnarten = Brutto").toBe(L1.brutto);
    expect(nw(sd, "Lili", NOV).lohnkosten.gesamt, "Stundenzettel = Lohn-Monat, am Cent").toBe(L1.brutto);
  });
  it("Aufbau ausgezahlt : Bert bekommt eine Zeile Lohnart 1008 (4 h, 60,00 €)", () => {
    const sd = sdMit({ aufbauAusgezahlt: true });
    const z = datevZeilen(lohn(sd, NOV), sd).filter((x) => x.name === "Bert" && x.lohnart === AZK_AUFBAU_LOHNART);
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ stunden: 4, betrag: 60 });
  });
  it("Oktober (vor dem Stichtag) und Abbau ausgeschaltet : keine Spur, kein Feld", () => {
    const sd = sdMit(null);
    expect(azkAuszahlungJeMa({ monat: OKT, sd, einsaetze: EINS }).size).toBe(0);
    expect(JSON.stringify(lohn(sd, OKT))).toBe(JSON.stringify(berechneLohnMonat({ einsaetze: EINS, sd, konfig: {}, monat: OKT })));
    const sdAus = sdMit({ abbauBezahlt: false });
    const res = lohn(sdAus, NOV);
    expect(res.summe.azkAuszahlung).toBeUndefined();
    expect(datevZeilen(res, sdAus).some((x) => x.lohnart === AZK_ABBAU_LOHNART || x.lohnart === AZK_AUFBAU_LOHNART)).toBe(false);
  });
});

describe("B-13 ⑥ das Lohn-Panel trägt die drei Felder (Konditionen › Absenzen & Lohn)", () => {
  const felder = readFileSync(new URL("../components/AzkAuszahlungFelder.jsx", import.meta.url), "utf8");
  const src = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
  it("zwei Schalter und ein Datum, mit ihren Beschriftungen", () => {
    for (const id of ["lohn-azk-auszahlung-block", "lohn-azk-abbau-bezahlt", "lohn-azk-aufbau-ausgezahlt", "lohn-azk-auszahlung-ab"])
      expect(felder, id).toContain(`data-testid="${id}"`);
    for (const t of ["AZK-Abbau wird bezahlt", "AZK-Aufbau wird ausgezahlt", "AZK-Auszahlung gilt ab"]) expect(felder, t).toContain(`tt("${t}")`);
  });
  it("die Felder stehen im Abschnitt « Absenzen & Lohn », nach dem Urlaubsentgelt", () => {
    const abschnitt = src.indexOf("ABSENZEN & LOHN — WANN WIRD BEZAHLT?");
    const urlaub = src.indexOf('data-anker="lohn-urlaubsentgelt"');
    const block = src.indexOf("<AzkAuszahlungFelder sd={sd} setStammdaten={setStammdaten} journal={journal} />");
    const naechster = src.indexOf("AUTOMATISCHER LOHN — REGELN");
    expect(abschnitt).toBeGreaterThan(0);
    expect(block).toBeGreaterThan(urlaub);
    expect(urlaub).toBeGreaterThan(abschnitt);
    expect(naechster).toBeGreaterThan(block);
  });
  it("ein Schalter schreibt die Stammdaten und den Verlauf ; der Standard wird nicht gespeichert", async () => {
    const { azkAuszahlungSetzen } = await import("../azkAuszahlungRegel.js");
    const geschrieben = []; const spur = [];
    const setStammdaten = (x) => geschrieben.push(x); const journal = (...a) => spur.push(a);
    azkAuszahlungSetzen({ a: 1 }, setStammdaten, journal, "aufbauAusgezahlt", true);
    expect(geschrieben[0]).toEqual({ a: 1, azkAuszahlung: { aufbauAusgezahlt: true } });
    expect(spur[0]).toEqual(["azk_auszahlung_geaendert", { regel: "AZK-Aufbau wird ausgezahlt" }, "nein", "ja"]);
    azkAuszahlungSetzen({ a: 1, azkAuszahlung: { aufbauAusgezahlt: true } }, setStammdaten, journal, "aufbauAusgezahlt", false);
    expect(geschrieben[1], "zurück auf den Standard : kein Feld").toEqual({ a: 1 });
    azkAuszahlungSetzen({}, setStammdaten, journal, "ab", "01.12.2026");
    expect(geschrieben, "ein unlesbares Datum schreibt nichts").toHaveLength(2);
    azkAuszahlungSetzen({}, setStammdaten, journal, "abbauBezahlt", true);
    expect(geschrieben, "gleich dem Stand : nichts").toHaveLength(2);
  });
});
