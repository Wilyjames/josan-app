// 26.12.2026 · A6 — DAS BÜRO UM NEUJAHR : Feiertage, Monat und Jahr dazwischen, Eintritt, Austritt, neuer Vertrag, neuer Satz.
// Jede Zahl ist von Hand gerechnet (20 €/h, 8 h am Tag) und mit dem DATEV-Betrag verglichen. ERFUNDENE DATEN ; die drei Schalter sind in Produktion an.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as F from "../../data/backendFlag.js";
import { bueroLohnMonat, bueroKategorienJeMa, bueroDatevZeilen } from "../../modules/lohn/buero.js";
import { bueroMinijobAn, bueroMinijobUeber, BUERO_MINIJOB_SCHALTER } from "../../modules/lohn/bueroMinijob1226.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";

beforeEach(() => F._readFromFuerBank({ "lohn:vertrag_ab_datum_1223": "an", "lohn:buero_kondition_datiert": "an", "lohn:algo_okt_1114": "an" }));
afterEach(() => { F._readFromFuerBank({}); konditionenAnwenden(null); });
const D = "2026-12", J = "2027-01";
const ma = (o = {}) => ({ id: "a", name: "Probe A", einsatzbereich: "buero", vertrag: "vollzeit_168", eintritt: "2022-01-01", datevPersonalnr: "901", ...o });
const lauf = (monat, m, { e = [], a = [], konfig = {}, std = 20, sd = {} } = {}) => { const S = { mitarbeiter: [m], loehne: { a: { std } }, zuschlaege: {}, ...sd }, kj = bueroKategorienJeMa({ sd: S, monat, eintraege: e, antraege: a, konfig }), l = bueroLohnMonat(e, S, monat, konfig, kj); return { eur: l.a ? l.a.betrag : 0, datev: bueroDatevZeilen(l, S, monat).reduce((s, z) => s + z.betrag, 0) }; };
const tag = (datum, stunden = 8, o = {}) => ({ id: datum, maId: "a", datum, stunden, geprueft: true, ...o }), urlaub = (von, bis, typ = "urlaub") => ({ id: "u", typ, name: "Probe A", maId: "a", von, bis, status: "genehmigt" });

describe("Büro-Lohn im Dezember 2026 und Januar 2027", () => {
  it.each([
    ["Vollzeit, nichts erfasst: Dez. nur 25.12.", () => lauf(D, ma()), 160],
    ["Vollzeit, Jan.: 01.01.", () => lauf(J, ma()), 160],
    ["24.12. und 31.12. ohne Eintrag: nichts dazu", () => lauf(D, ma(), { e: [tag("2026-12-23")] }), 320],
    ["31.12. gearbeitet 4 h", () => lauf(D, ma(), { e: [tag("2026-12-31", 4)] }), 240],
    ["am 01.01. gearbeitet: nicht doppelt", () => lauf(J, ma(), { e: [tag("2027-01-01")] }), 160],
    ["am 26.12. (Sa.) gearbeitet 5 h", () => lauf(D, ma(), { e: [tag("2026-12-26", 5)] }), 260],
    ["Urlaub 28.12.–08.01., Dez.: 25.12. + 4 Tage", () => lauf(D, ma(), { a: [urlaub("2026-12-28", "2027-01-08")] }), 800],
    ["Urlaub 28.12.–08.01., Jan.: 01.01. + 5 Tage", () => lauf(J, ma(), { a: [urlaub("2026-12-28", "2027-01-08")] }), 960],
    ["Krank 30.12.–05.01., Dez.", () => lauf(D, ma(), { a: [urlaub("2026-12-30", "2027-01-05", "krank")] }), 480],
    ["Krank 30.12.–05.01., Jan.: 01.01. einmal + 2", () => lauf(J, ma(), { a: [urlaub("2026-12-30", "2027-01-05", "krank")] }), 480],
    ["Austritt 31.12.: Jan. nichts", () => lauf(J, ma({ austritt: "2026-12-31" })), 0],
    ["Austritt 15.12.: 25.12. nicht", () => lauf(D, ma({ austritt: "2026-12-15" })), 0],
    ["Eintritt 01.01.: Dez. nichts", () => lauf(D, ma({ eintritt: "2027-01-01" })), 0],
    ["Eintritt 01.01.: Jan. 01.01.", () => lauf(J, ma({ eintritt: "2027-01-01" })), 160],
    ["Eintritt 04.01.: Jan. nichts", () => lauf(J, ma({ eintritt: "2027-01-04" })), 0],
    ["Minijob: kein Feiertag (Regel der Firma)", () => lauf(J, ma({ vertrag: "geringfuegig_40" })), 0],
    ["ab 01.01. Minijob: Dez. zahlt 25.12.", () => lauf(D, ma({ vertrag: "geringfuegig_40", vertragVerlauf: [{ bis: "2026-12-31", vertrag: "vollzeit_168" }] })), 160],
    ["bis 31.12. Minijob, dann Vollzeit: Jan. zahlt 01.01.", () => lauf(J, ma({ vertragVerlauf: [{ bis: "2026-12-31", vertrag: "geringfuegig_40" }] })), 160],
    ["… und Dez. nicht", () => lauf(D, ma({ vertragVerlauf: [{ bis: "2026-12-31", vertrag: "geringfuegig_40" }] })), 0],
    ["Fixgehalt 3.100, Eintritt 16.12.: 16/31", () => lauf(D, ma({ eintritt: "2026-12-16" }), { konfig: { a: { modus: "fix", fixgehalt: 3100 } } }), 1600],
    ["Fixgehalt ab Jan. 3.300, Dez. noch 3.100", () => lauf(D, ma(), { konfig: { a: { modus: "fix", fixgehalt: 3300, abMonat: J, frueher: [{ modus: "fix", fixgehalt: 3100 }] } } }), 3100],
    ["… Jan. 3.300", () => lauf(J, ma(), { konfig: { a: { modus: "fix", fixgehalt: 3300, abMonat: J, frueher: [{ modus: "fix", fixgehalt: 3100 }] } } }), 3300],
  ])("%s", (_n, rechne, soll) => { const r = rechne(); expect(r.eur).toBe(soll); expect(r.datev).toBeCloseTo(soll, 2); });
  it("neuer Satz ab 01.01. : Dezember bleibt bei 20 €, Januar rechnet mit 21 €, auch für Feiertag und Urlaub", () => {
    konditionenAnwenden([{ id: "k1", mitarbeiterId: "a", art: "grundlohn", wert: 21, gueltigAb: "2027-01-01" }]); const o = { e: [tag("2026-12-31"), tag("2027-01-11")], a: [urlaub("2026-12-28", "2026-12-30"), { ...urlaub("2027-01-04", "2027-01-05"), id: "u2" }] };
    expect(lauf(D, ma(), o).eur).toBe((1 + 1 + 3) * 160); expect(lauf(J, ma(), o).eur).toBe((1 + 1 + 2) * 168);
  });
  it("ein Eintrag vom 31.12. zählt nie im Januar, einer vom 01.01. nie im Dezember", () => {
    const e = [tag("2026-12-31", 4), tag("2027-01-02", 5)]; expect(lauf(D, ma(), { e }).eur).toBe(240); expect(lauf(J, ma(), { e }).eur).toBe(260);
  });
});

describe("Minijob im Büro über der Grenze (lohn:buero_minijob_hinweis_1226)", () => {
  const mini = ma({ vertrag: "geringfuegig_40" }), sd = (m, g) => ({ mitarbeiter: [m], ...(g ? { minijobGrenze: g } : {}) });
  it("AUS bis zum Schalter", () => { expect(bueroMinijobAn()).toBe(false); F._readFromFuerBank({ [BUERO_MINIJOB_SCHALTER]: "an" }); expect(bueroMinijobAn()).toBe(true); });
  it("nennt nur, was darüber liegt ; der Lohn bleibt 640 €", () => {
    expect(lauf(J, mini, { std: 16, e: [4, 5, 6, 7, 8].map((d) => tag(`2027-01-0${d}`)) }).eur).toBe(640);
    expect(bueroMinijobUeber(sd(mini, 633), "a", J, 640)).toEqual({ grenze: 633, mehr: 7 }); expect(bueroMinijobUeber(sd(mini, 633), "a", J, 633)).toBeNull(); expect(bueroMinijobUeber(sd(mini), "a", D, 640)).toEqual({ grenze: 603, mehr: 37 });
  });
  it("der Vertrag am Monatsende entscheidet ; Vollzeit und Unbekannte : nichts", () => {
    const ab = ma({ vertrag: "geringfuegig_40", vertragVerlauf: [{ bis: "2026-12-31", vertrag: "vollzeit_168" }] });
    expect(bueroMinijobUeber(sd(ab, 603), "a", D, 3000)).toBeNull(); expect(bueroMinijobUeber(sd(ab, 603), "a", J, 700)).toEqual({ grenze: 603, mehr: 97 }); expect(bueroMinijobUeber(sd(ma()), "a", J, 9000)).toBeNull(); expect(bueroMinijobUeber(sd(mini), "x", J, 9000)).toBeNull(); expect(bueroMinijobUeber(sd(mini), "a", "", 9000)).toBeNull();
  });
});
