// Z4 · 24.12.2026 — der Verlauf zählt einen Nachtrag nach dem Abschluss einmal (lohn:verlauf_nachtrag_1224). Erfundene Person, von Hand gerechnet.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat, maVerlauf, csvVerlauf } from "../logic.js";
import { schnappschuss } from "../../abschluss/logic.js";
import { ausgleichFuer, NACHTRAG_VMA_SCHALTER } from "../lohnAusgleich.js";
import { VERLAUF_NACHTRAG, gegenbuchung, nachtragSatz } from "../verlaufNachtrag1224.js";

const MA = { id: "m0", name: "Alba Erfunden", vertrag: "vollzeit_168", personalnr: "1" }, sd = normSd({ mitarbeiter: [MA], loehne: { m0: { std: 15 } } }), konfig = { nurBestaetigt: false };
const schicht = (tag, net) => { const d = new Date(`${tag}T12:00:00`), mo = new Date(d); mo.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return { id: tag, name: MA.name, maId: MA.id, monday: mo.toISOString(), tag: (d.getDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", net, uhrzeit: "07:00-15:30", baustelle: "Probe", status: "Erbracht", wirk: statusWirkung("Erbracht") }; };
/** Dezember zu mit `vor` Minuten am 15.12., heute `nach` (null = Schicht gelöscht) ; im Januar eine Schicht von 8 h. */
const verlauf = (vor, nach, periode = "monat") => {
  const jan = schicht("2027-01-04", 480), je = (min) => (min == null ? [] : [schicht("2026-12-15", min)]);
  const rechne = (min) => (m, a) => berechneLohnMonat({ sd, konfig, monat: m, einsaetze: m === "2026-12" ? je(min) : m === "2027-01" ? [jan] : [], ...(a ? { ausgleichJeMa: a } : {}) });
  const abschluesse = { "2026-12": { monat: "2026-12", status: "geschlossen", schnappschuss: schnappschuss({ monat: "2026-12", lohnRes: rechne(vor)("2026-12"), nachtragZaehlt: true }), verlauf: [{ aktion: "geschlossen" }] } };
  const monatsZeile = (m) => { const a = ausgleichFuer({ monat: m, abschluesse, rechne: (x, d) => (x === "2026-12" && nach == null ? { ...rechne(vor)(x, d), rows: [{ name: "Andere", brutto: 0 }] } : rechne(nach)(x, d)), sd }); return rechne(nach)(m, a && a.jeMa).rows[0] || null; };
  return maVerlauf({ sd, konfig, name: MA.name, periode, einsaetze: [...je(nach), jan], monatsZeile, geldMonate: ["2026-12", "2027-01", "2027-02"] });
};
const kurz = (v) => v.rows.map((g) => [g.key, g.brutto, g.vma || 0, g.auszahlung]);
const an = (x) => schalterLeserSetzen(() => ({ [NACHTRAG_VMA_SCHALTER]: "an", ...(x ? { [VERLAUF_NACHTRAG]: "an" } : {}) }));

describe("der Nachtrag im Verlauf", () => {
  beforeEach(() => an(true)); afterEach(() => schalterLeserSetzen(null));
  it("8 h → 10 h nach dem Abschluss : 30 € dazu, einmal", () => {
    // Dezember ausgezahlt 8 × 15 = 120 € + 8 € VMA. Heute 10 h = 150 € + ÜZ 2 h × 3,75 = 7,50 € → 157,50 €. Januar : 120 € + 37,50 € + 8 € VMA.
    const v = verlauf(480, 600);
    expect(kurz(v)).toEqual([["2026-12", 120, 8, 128], ["2027-01", 157.5, 8, 165.5]]);
    expect([v.summe.brutto, v.summe.auszahlung]).toEqual([277.5, 293.5]); expect(v.summe.ausgleich).toBe(undefined);   // 157,50 + 120 ; + 16 € VMA
    expect(csvVerlauf(v)).toMatch(/277[.,]50/); expect(v.nachtragMonate).toEqual([{ von: "2026-12", nach: "2027-01" }]);
  });
  it("AUS : die Summe zählt ihn zweimal, wie bisher", () => { an(false); const v = verlauf(480, 600); expect(v.summe.brutto).toBe(315); expect(v.nachtragMonate).toBe(undefined); });
  it("7,5 h → 8 h : 8 € VMA, einmal ; im Jahr steht jeder Betrag dort, wo er ausgezahlt wurde", () => {
    expect(kurz(verlauf(450, 480))).toEqual([["2026-12", 120, 0, 120], ["2027-01", 120, 16, 136]]);
    expect(kurz(verlauf(450, 480, "jahr"))).toEqual([["2026", 120, 0, 120], ["2027", 120, 16, 136]]);
  });
  it("die Schicht wird nach dem Abschluss gelöscht : Dezember zeigt die ausgezahlten 128 €, der Januar holt sie zurück", () => {
    const v = verlauf(480, null); expect(kurz(v)).toEqual([["2026-12", 120, 8, 128], ["2027-01", 0, 0, 0]]); expect(v.summe.auszahlung).toBe(128);
  });
  it("ohne Nachtrag ändert sich nichts", () => { const v = verlauf(480, 480); an(false); expect(verlauf(480, 480)).toEqual(v); });
  it("ein unbekannter Betrag der Photo wird nicht erfunden ; der Satz nennt beide Monate", () => {
    expect(gegenbuchung({ ausgleichMonat: "2026-12", ausgleichBereitsAusgezahlt: null, ausgleichNeu: 5 })).toBe(null);
    expect(nachtragSatz([{ von: "2026-12", nach: "2027-01" }])).toBe("Dezember 2026: Betrag wie beim Abschluss ausgezahlt. Der Nachtrag dazu steht im Januar 2027."); expect(nachtragSatz(undefined)).toBe("");
  });
});
