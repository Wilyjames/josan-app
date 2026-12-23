// C2-JAHRESWECHSEL (23.12.2026) — Listen und Tage ohne Jahr über Neujahr hinweg.
// Erfundene Daten. KW 53/2026 = 28.12.2026–03.01.2027 ; der 01.01.2027 ist ein Freitag.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as dates from "../../lib/dates.js";
import { speicherBefund } from "../../modules/zwillingRegler/verhalten/gedaechtnisZwilling.js";
import { baustellenRegister } from "../../modules/projekte/logic.js";
import { verbundenFuer } from "../../lib/smart/verbunden.js";
import { ablaufVorschau } from "../../lib/vorschauAblauf.js";
import "../../lib/assistent/faktenraum.js";
import { fachFrageStellen } from "../../lib/assistent/fachfragen.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const TAGS = ["04.01-10.01.27", "28.12-03.01.27", "14.12-20.12.26", "21.12-27.12.26"];
const ZEITFOLGE = ["14.12-20.12.26", "21.12-27.12.26", "28.12-03.01.27", "04.01-10.01.27"];

describe("Wochen in Zeitfolge", () => {
  it("nachWoche ordnet KW 51 → KW 1", () => {
    expect([...TAGS].sort(dates.nachWoche)).toEqual(ZEITFOLGE);
  });
  it("ein unlesbarer Schlüssel fällt nicht um und steht am Ende", () => {
    expect(["ohne", ...TAGS].sort(dates.nachWoche)).toEqual([...ZEITFOLGE, "ohne"]);
  });
  it("Speicher: LN-Dateien je Woche in Zeitfolge", () => {
    const lnState = Object.fromEntries(TAGS.map((t) => [`${t}|0|1`, { fileId: "f" + t, st: "da" }]));
    expect(speicherBefund({ lnState }).zeilen.map((z) => z.tag)).toEqual(ZEITFOLGE);
  });
  it("LN-Verlauf im Büro: die neueste Woche oben, nicht nach dem Monatsnamen", () => {
    expect(APP).not.toMatch(/String\(montagVonWeekTag\(b\.tag\)/);
    expect(APP).toContain("verlauf.slice().sort((a,b)=>nachWoche(b.tag,a.tag))");
  });
});

describe("Tag und Monat ohne Jahr", () => {
  const J = (t, m, bezug) => dates.jahrOhneAngabe(t, m, bezug);
  it("in der KW 53 gehört « 02.01. » zu 2027 und « 30.12. » zu 2026", () => {
    expect(J(2, 1, "2026-12-28")).toBe(2027);
    expect(J(30, 12, "2026-12-28")).toBe(2026);
  });
  it("in der KW 1 gehört « 30.12. » zu 2026", () => { expect(J(30, 12, "2027-01-04")).toBe(2026); });
  it("mitten im Jahr bleibt es das laufende Jahr", () => { expect(J(14, 9, "2026-09-14")).toBe(2026); });
  it("kein Datum : null", () => { expect(J(31, 2, "2026-12-28")).toBe(null); expect(J(1, 13, "2026-12-28")).toBe(null); expect(J(1, 1, "")).toBe(null); });
  it("Material: der Monat eines Tags ohne Jahr kommt aus dieser Regel", () => {
    expect(APP).toContain("jahrOhneAngabe(Number(m[1]),Number(m[2]),week&&week.monday)");
  });
});

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const block = (tage) => ({ addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), mat: [],
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: tage.includes(d) ? "100 SI" : "", gemeldet: tage.includes(d) ? "E. Muster" : "", abgerechnet: "", auto: "" })) }],
  days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { ...leerTag(), uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" } : leerTag())) });
const WEEKS = [["21.12-27.12.26", "2026-12-21"], ["28.12-03.01.27", "2026-12-28"], ["04.01-10.01.27", "2027-01-04"]]
  .map(([tag, mo]) => ({ tag, monday: `${mo}T00:00:00.000Z`, blocks: [block([0, 3])] }));

describe("dieselbe Folge in den Listen", () => {
  it("Baustellen-Register: « von → bis » läuft vorwärts", () => {
    expect(baustellenRegister({ weeks: WEEKS })[0].eintraege[0].wochen).toEqual(WEEKS.map((w) => w.tag));
  });
  it("Vorschau: ein ablaufender Nachweis nennt KW 53 vor KW 1", () => {
    const v = ablaufVorschau({ weeks: WEEKS, jetzt: "2026-12-28T09:00:00", horizontTage: 30, sd: { mitarbeiter: [{ id: "m-e", name: "E. Muster" }] },
      dokumentTypen: [{ id: "t", name: "Prüfungsschein Muster", kategorie: "pruefung", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: ["100"] }],
      maDokumente: [{ id: "d", mitarbeiterId: "m-e", typId: "t", dateiId: "f", ablaufAm: "2026-12-29", createdAt: "2026-01-01", pruefung: { status: "geprueft", wer: "V", am: "2026-01-01T08:00:00Z" } }] });
    expect(v.dossiers.find((d) => d.stueck.dokumentId === "d").kws).toEqual([53, 1]);
  });
  it("Verbunden: Leistungsnachweise je KW in Zeitfolge", () => {
    const lnState = Object.fromEntries(WEEKS.slice().reverse().map((w) => [`${w.tag}|0|0`, { fileId: "f", st: "da", title: "Musterstadt" }]));
    const r = verbundenFuer({ art: "baustelle", name: "Musterstadt" }, { jetzt: "2027-01-04", weeks: WEEKS, lnState });
    const namen = r.gruppen.flatMap((g) => (g.eintraege || [])).filter((e) => /Leistungsnachweis dieser Woche/.test(JSON.stringify(e))).map((e) => e.namen[0]);
    expect(namen.length).toBeGreaterThan(1);
    expect(namen).toEqual([...namen].sort(dates.nachWoche));
  });
});

describe("Josan vergleicht: ohne Jahr gilt das nächstliegende", () => {
  const seiten = (text, jetzt) => { const r = fachFrageStellen(text, { drole: "chefin" }, { jetzt }); return r && r.parameter ? [r.parameter.a, r.parameter.b] : null; };
  it("am 04.01. ist der Dezember der von 2026", () => {
    expect(seiten("Vergleiche die Stunden Dezember mit Januar", "2027-01-04T09:00:00")).toEqual(["Dezember 2026", "Januar 2027"]);
  });
  it("am 28.12. ist der Januar der von 2027", () => {
    expect(seiten("Vergleiche die Stunden Dezember mit Januar", "2026-12-28T09:00:00")).toEqual(["Dezember 2026", "Januar 2027"]);
  });
  it("KW 53 und KW 1, am 01.01. um 00:30 und am 31.12. um 23:30", () => {
    for (const j of ["2027-01-01T00:30:00", "2026-12-31T23:30:00", "2027-01-04T09:00:00"])
      expect(seiten("Vergleiche die Stunden KW 53 mit KW 1", j), j).toEqual(["KW 53/2026", "KW 1/2027"]);
  });
  it("ein genanntes Jahr bleibt", () => {
    expect(seiten("Vergleiche die Stunden KW 10 2026 mit KW 11 2026", "2027-01-04T09:00:00")).toEqual(["KW 10/2026", "KW 11/2026"]);
  });
});
