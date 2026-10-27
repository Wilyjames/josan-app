// R3.3 Etappe 2 · Inhaber-Entscheid (6) — „ERLÖSE FAKTURIERT“ GETRENNT:
// „fakturiert in der Periode“ und „offene Forderungen (alle, Stichtag)“.
// Vorher war „fakturiert“ = Zahlungseingänge der Periode + ALLE offenen
// Forderungen der Baustelle, gleich welchen Datums: eine offene Rechnung vom
// Juni blähte „fakturiert“ im Oktober auf.
//
// Rechenbeispiel (Monat Oktober 2026, Baustelle A):
//   Zahlungseingänge Oktober 1.000 €;
//   RE-1 vom 05.10.2026, offen 500 €;  RE-2 vom 10.06.2026, offen 700 €.
//   fakturiert (in der Periode) = 1.000 + 500 = 1.500 €   (vorher 2.200 €)
//   offene Forderungen (alle, Stichtag) = 500 + 700 = 1.200 € (unverändert)
import { describe, it, expect } from "vitest";
import { erloesStufenJeBaustelle } from "../wirtschaft.js";

const zeile = { baustelle: "A", erloes: 1000 };
const forderungen = [
  { nr: "RE-1", baustelle: "A", datum: "2026-10-05", von: "2026-10-01", offen: 500 },
  { nr: "RE-2", baustelle: "A", datum: "2026-06-10", von: "2026-06-01", offen: 700 },
];
const anker = new Date("2026-10-20T12:00:00");

describe("R3.3 E2 (6) — fakturiert in der Periode / offene Forderungen getrennt", () => {
  it("Oktober: fakturiert 1.500 €, offene Forderungen 1.200 €", () => {
    const s = erloesStufenJeBaustelle({ zeile, forderungen, periode: "monat", anker });
    expect(s.fakturiert.wert).toBe(1500);
    expect(s.forderung.wert).toBe(1200);
    expect(s.eingegangen.wert).toBe(1000);
  });
  it("die Titel sagen, was gezählt ist", () => {
    const s = erloesStufenJeBaustelle({ zeile, forderungen, periode: "monat", anker });
    expect(s.fakturiert.titel).toBe("Erlöse fakturiert (in der Periode)");
    expect(s.forderung.titel).toBe("Offene Forderungen (alle, Stichtag)");
  });
  it("Jahr 2026: beide Rechnungen liegen in der Periode → 2.200 €", () => {
    const s = erloesStufenJeBaustelle({ zeile, forderungen, periode: "jahr", anker });
    expect(s.fakturiert.wert).toBe(2200);
  });
  it("ohne Periode: die Lesart von vorher (Abwärtskompatibilität)", () => {
    expect(erloesStufenJeBaustelle({ zeile, forderungen }).fakturiert.wert).toBe(2200);
  });
});
