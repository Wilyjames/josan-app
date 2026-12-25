import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  31.10.2026 · B-13 `feat/azk-auszahlung-einstellungen` (K1E-17),
//  DELTA zu ROT K1-PRÜFER-R6 (#43 6540168103, B1 + B2).
//
//  Wortlaut des Inhabers, 31.10.2026 (docs/INHABER-ENTSCHEIDE/
//  K1-ENTSCHEIDE-2026-10-31.md:370, Commit 3695d5c22) :
//      « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais
//        laisse tout ces parametre au lohnmanager »
//      « Laisse le parametre au lohnmanager c est lui qui decide »
//  Standard Aufbau ins Konto : docs/ANFORDERUNGEN-WORTLAUT.md:600,
//      « les heres supplementaire vont tjrs au compteur » (19.08.2026).
//
//  HARTE GRENZE (Koordinator) : keine Stunde wird über alle Monate zweimal
//  bezahlt ; keine Auszahlung über ein echtes positives Guthaben. Jede
//  Einstellung, die neues Geld erzeugt, steht im Standard auf AUS.
//
//  WAS DIESE BANK HÄLT :
//   ⓪ GEMESSEN : der Einsatzlohn zahlt jede Ist-Stunde im Monat, auch die
//      Aufbau-Stunden — ein Aufbau-Guthaben ist schon bezahlt ;
//   ① die vier Einstellungen (Standard bis Folge-3 AUS ; seit dem Inhaber-
//      Entscheid 31.10. ~09:05Z Abbau bezahlt + Aufbau ausgezahlt EIN) ;
//   ② Abbau bezahlt : höchstens bis zum bezahlbaren Guthaben — Saldo
//      +10 / 0 / −5, Ist unter / gleich / über Soll ;
//   ③ die Kette über Monate : Aufbau-Guthaben wird nie bezahlt, Korrektur-
//      Guthaben einmal ; Lohn-Monat = Nachweis = DATEV ;
//   ④ Aufbau ausgezahlt EIN : Stunden aus dem Konto, KEIN zweites Geld ;
//   ⑤ vor dem Stichtag unverändert, Byte für Byte ;
//   ⑥ das Lohn-Panel.
//  Erwartungen von Hand gerechnet (Stunden × 15,00 €).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkJournalFuer, azkVormonatAuto } from "../nachweis.js";
import { azkAuszahlungJeMa, azkGuthabenBezahlbarFuer, azkGuthabenBezahlbarSchirm } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { azkAuszahlungEinstellungen, azkAuszahlungGilt, azkGuthabenAusJournal, azkAuszahlungSetzen, AZK_AUSZAHLUNG_AB_STANDARD } from "../azkAuszahlungRegel.js";
import { AZK_ABBAU_LOHNART } from "../../../lib/lohnarten.js";

const GRUNDLOHN = 15;            // €/h — der Grundlohn
const ZUSATZ_100 = 3;            // €/h — Funktionszusatz « 100 SI » : Stundensatz 18 €/h
const EIN = { abbauBezahlt: true };
// B-13 Folge-3 (Inhaber 31.10. ~09:05Z) : der Standard ist jetzt EIN (Abbau
// bezahlt, Aufbau ausgezahlt). Diese Bank prüft jeden Schalter EINZELN — ihr
// Grundzustand ist darum „alle Schalter AUS“, AUSDRÜCKLICH gesetzt ; der
// Fixture-Eintrag überschreibt ihn. Den neuen Standard hält b13-folge3-azk.
const ALT_AUS = { abbauBezahlt: false, aufbauAusgezahlt: false };
const sdMit = (azkAuszahlung) => normSd({
  mitarbeiter: [
    { id: "m1", name: "Lili", vertrag: "teilzeit_80" },       // Soll 80 h
    { id: "m2", name: "Bert", vertrag: "geringfuegig_36" },   // Soll 36 h
  ],
  loehne: { m1: { std: GRUNDLOHN, zusaetze: { 100: ZUSATZ_100 } }, m2: { std: GRUNDLOHN, zusaetze: { 100: ZUSATZ_100 } } },
  azkAuszahlung: { ...ALT_AUS, ...(azkAuszahlung || {}) },
});
// fünf Werktage zu 8 h (08:00–16:30, 30 min Pause) ab einem Montag — 40 h Ist.
const woche = (name, montagIso) => [0, 1, 2, 3, 4].map((tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${name}-${montagIso}-${tag}`, name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "Speyer Bf", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
const NOV = "2026-11", OKT = "2026-10", DEZ = "2026-12";
const EINS = [...woche("Lili", "2026-11-02"), ...woche("Bert", "2026-11-02"), ...woche("Lili", "2026-10-05"), ...woche("Bert", "2026-10-05")];
const nw = (sd, name, monat, { vormonat = 0, guthaben = null, einsaetze = EINS, korrekturen = null } = {}) =>
  nachweisMonat({ monat, name, sd, einsaetze, kategorien: [], azkVormonat: vormonat, azkGuthabenBezahlbar: guthaben, azkKorrekturen: korrekturen });
const r2 = (x) => Math.round(x * 100) / 100;

describe("B-13 ⓪ GEMESSEN : der Einsatzlohn zahlt jede Ist-Stunde — auch die Aufbau-Stunden", () => {
  it("Bert, November : 40 h Ist gegen 36 h Soll — 4 h Aufbau, und alle 40 h sind im Lohn", () => {
    const n = nw(sdMit(null), "Bert", NOV);
    expect(n.azk.aufbau).toBe(4);
    expect(n.lohnkosten.grundlohn.stunden, "die 4 Aufbau-Stunden sind bezahlte Stunden").toBe(40);
    expect(n.lohnkosten.gesamt, "40 h × (15 + 3) €").toBe(720);
  });
});

describe("B-13 ① vier Einstellungen — Standard seit Folge-3 (Inhaber 31.10.) : Abbau bezahlt und Aufbau ausgezahlt EIN, ohne Guthaben AUS", () => {
  it("ohne Eintrag : Abbau bezahlt EIN, ohne Guthaben AUS, Aufbau ausgezahlt EIN, gilt ab 01.11.2026 (Folge-3 : vorher alles AUS)", () => {
    expect(azkAuszahlungEinstellungen({})).toEqual({ abbauBezahlt: true, abbauOhneGuthaben: false, aufbauAusgezahlt: true, ab: "2026-11-01" });
    expect(AZK_AUSZAHLUNG_AB_STANDARD).toBe("2026-11-01");
  });
  it("alle Schalter AUS (ausdrücklich) : November ohne jede Spur, Konto wie bisher", () => {
    const n = nw(sdMit(null), "Lili", NOV, { vormonat: 10, guthaben: 10 });
    expect(n.azk.auszahlung).toBeUndefined();
    expect(n.lohnkosten.azkAuszahlung).toBeUndefined();
    expect(n.azk.neu).toBe(-30);
  });
  it("Stichtag : erster Tag des Monats ; Monatsmitte lässt den Monat alt", () => {
    expect(azkAuszahlungGilt({}, OKT)).toBe(false);
    expect(azkAuszahlungGilt({}, NOV)).toBe(true);
    expect(azkAuszahlungGilt({ azkAuszahlung: { ab: "2026-11-15" } }, NOV)).toBe(false);
    expect(azkAuszahlungEinstellungen({ azkAuszahlung: { ab: "01.11.2026" } }).ab).toBe("2026-11-01");
  });
});

describe("B-13 ② Abbau bezahlt EIN — höchstens bis zum bezahlbaren Guthaben", () => {
  // Lili, November : 40 h Ist gegen 80 h Soll → 40 h Abbau.
  it("Saldo +10 (bezahlbar 10) : 10 h × 15 € = 150 € ; das Konto sinkt trotzdem um 40", () => {
    const n = nw(sdMit(EIN), "Lili", NOV, { vormonat: 10, guthaben: 10 });
    expect(n.azk.abbau).toBe(40);
    expect(n.azk.auszahlung).toMatchObject({ abbauStunden: 10, abbauEuro: 150, abbauUnbezahlt: 30, betrag: 150 });
    expect(n.lohnkosten.gesamt, "720 € Einsatzlohn + 150 €").toBe(870);
    expect(n.azk.neu).toBe(-30);
  });
  it("Saldo 0 : kein Geld, Grund genannt", () => {
    const n = nw(sdMit(EIN), "Lili", NOV, { vormonat: 0, guthaben: 0 });
    expect(n.azk.auszahlung).toMatchObject({ abbauStunden: 0, abbauEuro: 0, abbauUnbezahlt: 40, betrag: 0 });
    expect(n.azk.auszahlung.grund).toMatch(/kein bezahlbares Guthaben/);
    expect(n.lohnkosten.azkAuszahlung).toBeUndefined();
    expect(n.lohnkosten.gesamt).toBe(720);
  });
  it("Saldo −5 : kein Geld, auch wenn ein Guthaben-Wert behauptet würde", () => {
    const n = nw(sdMit(EIN), "Lili", NOV, { vormonat: -5, guthaben: 10 });
    expect(n.azk.auszahlung.abbauStunden).toBe(0);
    expect(n.lohnkosten.gesamt).toBe(720);
    expect(n.azk.neu).toBe(-45);
  });
  it("Saldo +10 aus AUFBAU (bezahlbar 0) : kein Geld — die Stunden waren schon Einsatzlohn", () => {
    const n = nw(sdMit(EIN), "Lili", NOV, { vormonat: 10, guthaben: 0 });
    expect(n.azk.auszahlung.abbauStunden).toBe(0);
    expect(n.lohnkosten.gesamt).toBe(720);
  });
  it("ohne Guthaben-Angabe (null) : kein Geld — unbekannt heißt 0", () => {
    expect(nw(sdMit(EIN), "Lili", NOV, { vormonat: 10 }).azk.auszahlung.abbauStunden).toBe(0);
  });
  it("Ist = Soll und Ist > Soll : kein Abbau, kein Geld", () => {
    const gleich = nw(sdMit(EIN), "Lili", NOV, { vormonat: 10, guthaben: 10, einsaetze: [...woche("Lili", "2026-11-02"), ...woche("Lili", "2026-11-09")] });
    expect(gleich.azk.abbau).toBe(0);
    expect(gleich.azk.auszahlung).toBeUndefined();
    const ueber = nw(sdMit(EIN), "Bert", NOV, { vormonat: 10, guthaben: 10 });
    expect(ueber.azk.aufbau).toBe(4);
    expect(ueber.azk.auszahlung).toBeUndefined();
    expect(ueber.lohnkosten.gesamt).toBe(720);
  });
  it("zum Grundlohn, nie zum Stundensatz mit Funktionszusatz (18 €)", () => {
    const n = nw(sdMit(EIN), "Lili", NOV, { vormonat: 10, guthaben: 10 });
    expect(n.azk.auszahlung.abbauEuro).toBe(10 * GRUNDLOHN);
    expect(n.azk.auszahlung.grundlohn).toBe(n.lohnkosten.grundlohn.satz);
  });
  it("„auch ohne Guthaben“ EIN : der ganze Abbau, ausdrücklich — 40 h × 15 € = 600 €", () => {
    const n = nw(sdMit({ abbauBezahlt: true, abbauOhneGuthaben: true }), "Lili", NOV, { vormonat: 0, guthaben: 0 });
    expect(n.azk.auszahlung.abbauStunden).toBe(40);
    expect(n.lohnkosten.gesamt).toBe(1320);
    expect(nw(sdMit({ abbauOhneGuthaben: true }), "Lili", NOV).azk.auszahlung, "allein wirkt er nicht").toBeUndefined();
  });
});

describe("B-13 ③ die Kette : bezahlbar ist nur, was nicht schon Einsatzlohn war — Lohn-Monat = Nachweis = DATEV", () => {
  const NOV120 = [...woche("Lili", "2026-11-02"), ...woche("Lili", "2026-11-09"), ...woche("Lili", "2026-11-16")];
  const DEZ40 = woche("Lili", "2026-12-07");
  const kette = (sd, einsaetze, monat, azkKorrekturen = []) => {
    const q = { name: "Lili", sd, einsaetze, kategorienVon: () => [], merk: {}, maId: "m1", azkKorrekturen };
    const azkVormonat = azkVormonatAuto({ monat, ...q });
    const guthaben = azkGuthabenBezahlbarFuer({ monat, ...q });
    return nachweisMonat({ monat, name: "Lili", sd, einsaetze, kategorien: [], azkVormonat, azkGuthabenBezahlbar: guthaben, azkKorrekturen });
  };
  it("November 120 h (40 h Aufbau), Dezember 40 h (40 h Abbau) : Dezember zahlt 0 € — 160 h gearbeitet, 160 h bezahlt", () => {
    const sd = sdMit(EIN); const E = [...NOV120, ...DEZ40];
    const nov = kette(sd, E, NOV), dez = kette(sd, E, DEZ);
    expect(nov.azk.aufbau).toBe(40);
    expect(dez.azk.vormonat).toBe(40);
    expect(dez.azk.abbau).toBe(40);
    expect(dez.azk.auszahlung.abbauStunden, "Aufbau-Guthaben ist Einsatzlohn").toBe(0);
    expect(nov.lohnkosten.grundlohn.stunden + dez.lohnkosten.grundlohn.stunden, "bezahlte Stunden").toBe(160);
    expect(nov.lohnkosten.gesamt + dez.lohnkosten.gesamt).toBe(160 * (GRUNDLOHN + ZUSATZ_100));
  });
  it("Korrektur +10 im November (Lili 40 h) : 10 h bezahlt, 150 € — und im Dezember nicht noch einmal", () => {
    const sd = sdMit(EIN); const E = [...woche("Lili", "2026-11-02"), ...DEZ40];
    const kor = [{ id: "k1", maId: "m1", monat: NOV, stunden: 10, grund: "Übertrag", akteur: "Lohn" }];
    const nov = kette(sd, E, NOV, kor), dez = kette(sd, E, DEZ, kor);
    expect(nov.azk.auszahlung).toMatchObject({ abbauStunden: 10, abbauEuro: 150 });
    expect(nov.azk.neu).toBe(-30);
    expect(dez.azk.auszahlung.abbauStunden, "das Guthaben ist verbraucht").toBe(0);
    // Lohn-Monat und DATEV : dieselbe Zahl, mit der echten Kette
    const karte = azkAuszahlungJeMa({ monat: NOV, sd, einsaetze: E, azkKorrekturen: kor });
    expect(karte.get("lili")).toEqual({ abbauStunden: 10, abbauEuro: 150, betrag: 150 });
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: NOV, azkAuszahlungJeMa: karte });
    const L = res.rows.find((r) => r.name === "Lili");
    expect(L.brutto).toBe(870);
    expect(L.brutto, "Lohn-Monat = Nachweis").toBe(nov.lohnkosten.gesamt);
    const z = datevZeilen(res, sd).filter((x) => x.name === "Lili");
    expect(z.filter((x) => x.lohnart === AZK_ABBAU_LOHNART)).toEqual([expect.objectContaining({ stunden: 10, betrag: 150 })]);
    expect(r2(z.reduce((s, x) => s + x.betrag, 0)), "Summe der Lohnarten = Brutto").toBe(870);
    expect(azkAuszahlungJeMa({ monat: DEZ, sd, einsaetze: E, azkKorrekturen: kor }).size).toBe(0);
    // der Nachweis-Schirm fragt dieselbe Kette (NachweisTab → azkGuthabenBezahlbarSchirm)
    const ma = sd.mitarbeiter.find((m) => m.id === "m1");
    expect(azkGuthabenBezahlbarSchirm({ monat: NOV, ma, sd, einsaetze: E, bereich: "baustelle", azkKorrekturen: kor })).toBe(10);
    expect(azkGuthabenBezahlbarSchirm({ monat: DEZ, ma, sd, einsaetze: E, bereich: "baustelle", azkKorrekturen: kor })).toBe(0);
    expect(azkGuthabenBezahlbarSchirm({ monat: NOV, ma, sd: sdMit(null), einsaetze: E, bereich: "baustelle", azkKorrekturen: kor }), "Abbau nicht bezahlt : keine Rechnung").toBeNull();
  });
  it("Korrektur −5 im November : Saldo −5 → 0 € im Nachweis, im Lohn-Monat, im DATEV", () => {
    const sd = sdMit(EIN); const E = woche("Lili", "2026-11-02");
    const kor = [{ id: "k1", maId: "m1", monat: NOV, stunden: -5, grund: "Abzug", akteur: "Lohn" }];
    expect(kette(sd, E, NOV, kor).azk.auszahlung.abbauStunden).toBe(0);
    expect(azkAuszahlungJeMa({ monat: NOV, sd, einsaetze: E, azkKorrekturen: kor }).size).toBe(0);
  });
  it("verbraucht wird genau, was bezahlt ist : +10 Korrektur, 40 h Aufbau, dann 8 h + 8 h Abbau → 8 h, dann 2 h", () => {
    const sd = sdMit(EIN);
    // n Werktage zu 8 h ab einem Montag (Mo–Fr, dann Mo–… der Folgewoche)
    const tage = (montag, n) => Array.from({ length: n }, (_, i) => {
      const off = i < 5 ? i : i + 2; const mo = new Date(montag + "T00:00:00.000Z"); mo.setUTCDate(mo.getUTCDate() + (off >= 7 ? 7 : 0));
      const d = new Date(mo); d.setUTCDate(d.getUTCDate() + (off % 7));
      return { ...woche("Lili", montag)[0], id: `Lili-${montag}-t${i}`, monday: mo.toISOString(), tag: off % 7, date: d };
    });
    const E = [...NOV120, ...tage("2026-12-07", 9), ...tage("2027-01-04", 9)];
    const kor = [{ id: "k1", maId: "m1", monat: NOV, stunden: 10, grund: "Übertrag", akteur: "Lohn" }];
    const dez = kette(sd, E, DEZ, kor), jan = kette(sd, E, "2027-01", kor);
    expect(dez.azk.vormonat, "+10 Korrektur + 40 Aufbau").toBe(50);
    expect(dez.azk.abbau).toBe(8);
    expect(dez.azk.auszahlung.abbauStunden, "8 h aus 10 h Korrektur-Guthaben").toBe(8);
    expect(jan.azk.abbau).toBe(8);
    expect(jan.azk.auszahlung.abbauStunden, "nur der Rest : 2 h — das Aufbau-Guthaben bleibt unbezahlt").toBe(2);
    expect(azkAuszahlungJeMa({ monat: "2027-01", sd, einsaetze: E, azkKorrekturen: kor }).get("lili")).toEqual({ abbauStunden: 2, abbauEuro: 30, betrag: 30 });
  });
  // B3 (K1-PRÜFER-R6 #43 6540488282) : ein Korrektur-Paar mit Summe 0 darf kein Geld erzeugen —
  // das Guthaben rechnet NETTO. Im Konto liegen nur die 40 h Aufbau aus November (schon bezahlt).
  const paar = (kor, sd = sdMit(EIN)) => {
    const E = [...NOV120, ...DEZ40];
    const dez = kette(sd, E, DEZ, kor);
    const karte = azkAuszahlungJeMa({ monat: DEZ, sd, einsaetze: E, azkKorrekturen: kor });
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: DEZ, azkAuszahlungJeMa: karte });
    return { dez, karte, datev: datevZeilen(res, sd).filter((x) => x.lohnart === AZK_ABBAU_LOHNART) };
  };
  const k = (id, monat, stunden) => ({ id, maId: "m1", monat, stunden, grund: "Gegenzeile", akteur: "Lohn" });
  for (const [fall, kor] of [
    ["S1 · Dezember +10 und −10", [k("a", DEZ, 10), k("b", DEZ, -10)]],
    ["S1b · Dezember −10 und +10", [k("a", DEZ, -10), k("b", DEZ, 10)]],
    ["S2 · November −10, Dezember +10", [k("a", NOV, -10), k("b", DEZ, 10)]],
  ]) {
    it(`${fall} : Summe 0 → 0 € in Nachweis, Lohn-Monat und DATEV`, () => {
      const { dez, karte, datev } = paar(kor);
      expect(dez.azk.abbau).toBe(40);
      expect(dez.azk.auszahlung.abbauStunden, "kein Geld aus einem Nullsummen-Paar").toBe(0);
      expect(dez.lohnkosten.azkAuszahlung).toBeUndefined();
      expect(karte.size).toBe(0);
      expect(datev).toEqual([]);
    });
    it(`${fall} — alle Schalter AUS (ausdrücklich ; der neue Standard EIN : b13-folge3) : keine Rechnung, 0 €`, () => {
      const { dez, karte, datev } = paar(kor, sdMit(null));
      expect(dez.azk.auszahlung).toBeUndefined();
      expect(dez.lohnkosten.azkAuszahlung).toBeUndefined();
      expect(karte.size).toBe(0);
      expect(datev).toEqual([]);
    });
  }
  it("das Guthaben aus dem Journal : Aufbau erhöht es nie, eine Korrektur einmal", () => {
    const sd = sdMit(EIN); const E = [...NOV120, ...DEZ40];
    const j = azkJournalFuer({ name: "Lili", sd, einsaetze: E, maId: "m1", bisMonat: DEZ });
    expect(azkGuthabenAusJournal(j, DEZ, sd)).toBe(0);
  });
});

describe("B-13 ④ Aufbau ausgezahlt EIN : aus dem Konto, KEIN zweites Geld", () => {
  const BERT80 = [...woche("Bert", "2026-11-02"), ...woche("Bert", "2026-11-09")];
  it("Bert, 80 h Ist gegen 36 h Soll : Gesamt wie AUS, Konto +0, keine AZK-Lohnart", () => {
    const ein = nw(sdMit({ aufbauAusgezahlt: true }), "Bert", NOV, { vormonat: 10, einsaetze: BERT80 });
    const aus = nw(sdMit(null), "Bert", NOV, { vormonat: 10, einsaetze: BERT80 });
    expect(ein.azk.aufbau).toBe(44);
    expect(ein.azk.ausgezahlt).toBe(44);
    expect(ein.azk.neu, "Vormonat 10, nichts dazu").toBe(10);
    expect(aus.azk.neu).toBe(54);
    expect(ein.lohnkosten.gesamt, "kein zweites Geld").toBe(aus.lohnkosten.gesamt);
    expect(ein.lohnkosten.gesamt).toBe(80 * (GRUNDLOHN + ZUSATZ_100));
    expect(ein.lohnkosten.azkAuszahlung).toBeUndefined();
    expect(ein.kontrollen.azkKette).toBe(true);
    const sd = sdMit({ aufbauAusgezahlt: true, abbauBezahlt: true });
    const res = berechneLohnMonat({ einsaetze: BERT80, sd, konfig: {}, monat: NOV, azkAuszahlungJeMa: azkAuszahlungJeMa({ monat: NOV, sd, einsaetze: BERT80 }) });
    expect(datevZeilen(res, sd).some((x) => x.lohnart === AZK_ABBAU_LOHNART || x.lohnart === 1008)).toBe(false);
  });
  it("das Journal nennt die Bewegung „auszahlung“", () => {
    const j = azkJournalFuer({ name: "Bert", sd: sdMit({ aufbauAusgezahlt: true }), einsaetze: EINS, maId: "m2", bisMonat: NOV });
    const nov = j.filter((b) => b.monat === NOV);
    expect(nov.map((b) => b.art)).toEqual(["aufbau", "auszahlung"]);
    expect(nov[1].danach).toBe(nov[0].davor);
  });
});

describe("B-13 ⑤ vor dem Stichtag : unverändert, Byte für Byte", () => {
  it("Oktober rechnet mit allen Schaltern EIN wie ohne", () => {
    const alle = { abbauBezahlt: true, abbauOhneGuthaben: true, aufbauAusgezahlt: true };
    for (const name of ["Lili", "Bert"])
      expect(JSON.stringify(nw(sdMit(alle), name, OKT, { vormonat: 10, guthaben: 10 })), name).toBe(JSON.stringify(nw(sdMit(null), name, OKT, { vormonat: 10, guthaben: 10 })));
    const sd = sdMit(alle);
    expect(azkAuszahlungJeMa({ monat: OKT, sd, einsaetze: EINS }).size).toBe(0);
  });
  it("Stichtag 01.12.2026 : November bleibt alt", () => {
    expect(nw(sdMit({ abbauBezahlt: true, abbauOhneGuthaben: true, ab: "2026-12-01" }), "Lili", NOV).azk.auszahlung).toBeUndefined();
  });
});

describe("B-13 ⑥ das Lohn-Panel (Konditionen › Absenzen & Lohn)", () => {
  const felder = readFileSync(new URL("../components/AzkAuszahlungFelder.jsx", import.meta.url), "utf8");
  const src = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
  it("drei Schalter und ein Datum, jeder Schalter sagt, was er bezahlt ; Kästchen gold", () => {
    for (const id of ["lohn-azk-auszahlung-block", "lohn-azk-auszahlung-ab"]) expect(felder, id).toContain(`data-testid="${id}"`);
    for (const id of ["lohn-azk-abbau-bezahlt", "lohn-azk-abbau-ohne-guthaben", "lohn-azk-aufbau-ausgezahlt"]) expect(felder, id).toContain(`testid: "${id}"`);
    for (const t of ["AZK-Abbau wird bezahlt", "AZK-Abbau auch ohne Guthaben bezahlen", "AZK-Aufbau wird ausgezahlt"]) expect(felder, t).toContain(`titel: "${t}"`);
    expect(felder).toContain("nie ein zweites Mal bezahlt");
    expect(felder).toContain("Es gibt kein zusätzliches Geld");
    expect(felder).toContain("accentColor: C.prim");
    expect(felder, "der Hand-Vormonat ist als Geldquelle genannt (R6 A4)").toContain("von Hand gesetzter Vormonat");
  });
  it("die Felder stehen nach dem Urlaubsentgelt, vor « Automatischer Lohn »", () => {
    const urlaub = src.indexOf('data-anker="lohn-urlaubsentgelt"');
    const block = src.indexOf('<AzkAuszahlungFelder sd={sd} setStammdaten={setStammdatenF(tt("AZK-Regel ändern?"))} journal={journal} />');
    expect(urlaub).toBeGreaterThan(0);
    expect(block).toBeGreaterThan(urlaub);
    expect(src.indexOf("AUTOMATISCHER LOHN — REGELN")).toBeGreaterThan(block);
  });
  it("DATEV erst, wenn die AZK-Kette geladen ist (R6 A5)", () => {
    // Folge r363.6 : die Regel lebt in `azkDatevSperre` (lädt ODER Ladefehler) — Bank b13-folge-azk ②
    expect(src).toMatch(/const datev = async \(\) => \{ if \(azkSperre\) \{ toast && toast\(tt\(azkSperre\.text\)/);
  });
  it("ein Schalter schreibt Stammdaten und Verlauf ; der Standard wird nicht gespeichert", () => {
    // Folge-3 : der Standard ist EIN — AUS ist jetzt die gespeicherte Abweichung.
    const geschrieben = []; const spur = [];
    const set = (x) => geschrieben.push(x); const journal = (...a) => spur.push(a);
    azkAuszahlungSetzen({ a: 1 }, set, journal, "abbauBezahlt", false);
    expect(geschrieben[0]).toEqual({ a: 1, azkAuszahlung: { abbauBezahlt: false } });
    expect(spur[0]).toEqual(["azk_auszahlung_geaendert", { regel: "AZK-Abbau wird bezahlt" }, "ja", "nein"]);
    azkAuszahlungSetzen({ a: 1, azkAuszahlung: { abbauBezahlt: false } }, set, journal, "abbauBezahlt", true);
    expect(geschrieben[1]).toEqual({ a: 1 });
    azkAuszahlungSetzen({}, set, journal, "ab", "01.12.2026");
    azkAuszahlungSetzen({}, set, journal, "aufbauAusgezahlt", true);
    azkAuszahlungSetzen({}, set, journal, "abbauOhneGuthaben", false);
    expect(geschrieben).toHaveLength(2);
  });
});
