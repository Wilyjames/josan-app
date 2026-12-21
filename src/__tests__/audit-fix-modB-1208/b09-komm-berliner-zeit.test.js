// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B09 / B10 — TEAM (KOMM) : FÄLLIGKEIT UND
//  CHECK-IN-KORREKTUR IN DER ZEIT DES GERÄTS STATT IN BERLINER ZEIT.
//  B09 `faelligAus` (kommAnsicht.js) rechnete « Morgen », « Freitag »,
//  « Nächste Woche » vom LOKALEN Tag des Geräts : auf einem Gerät in UTC
//  ist es um 00:30 Berliner Zeit noch der Vortag — « Morgen » war dann
//  HEUTE in Berlin.
//  B10 `neuAm` / `aktionUhr` / `protokollZeile` (postfachAktionen.js) : die
//  getippte Uhrzeit « 07:05 » wurde als LOKALE Wanduhr gespeichert — auf
//  einem Gerät außerhalb Berlins eine andere Stunde für alle anderen.
//  ROT auf c7856fce90 unter TZ=UTC (unter Europe/Berlin fallen Gerät und
//  Berlin zusammen).
// ============================================================
import { describe, it, expect, vi } from "vitest";
vi.mock("../../lib/demo/kommWelt.js", () => ({ kommWelt: () => null }));
const { faelligAus } = await import("../../modules/dispoteam/komm/kommAnsicht.js");
const { neuAm, aktionUhr, protokollZeile } = await import("../../modules/dispoteam/komm/postfachAktionen.js");

describe("B09 · Fälligkeit nach dem Berliner Tag", () => {
  const jetzt = Date.parse("2026-12-08T23:30:00Z");   // Mi 09.12.2026, 00:30 in Berlin
  it("Heute / Morgen", () => {
    expect(faelligAus("Heute", jetzt)).toBe("2026-12-09");
    expect(faelligAus("Morgen", jetzt)).toBe("2026-12-10");
  });
  it("Freitag / Nächste Woche (vom Mittwoch aus)", () => {
    expect(faelligAus("Freitag", jetzt)).toBe("2026-12-11");
    expect(faelligAus("Nächste Woche", jetzt)).toBe("2026-12-14");
  });
});

describe("B10 · Check-in-Korrektur in Berliner Wanduhr", () => {
  const z = { ref: "c1", startAm: "2026-12-07T06:40:00Z", vorOrtAm: "2026-12-07T06:24:00Z" };   // Berlin 07:40 / 07:24
  it("aktionUhr zeigt die Berliner Uhrzeit", () => {
    expect(aktionUhr("2026-12-07T06:24:00Z")).toBe("07:24");
    expect(protokollZeile(z).werte).toContain("Vor Ort 07:24");
    expect(protokollZeile(z).titel).toContain("Mo., 07.12.");
  });
  it("neuAm : « 07:05 » ist 07:05 in Berlin (06:05Z im Winter)", () => {
    expect(neuAm(z, "07:05", "vor_ort")).toBe("2026-12-07T06:05:00.000Z");
    expect(neuAm(z, "07:05")).toBe("2026-12-07T06:05:00.000Z");
  });
  it("Nachtschicht : Feierabend 06:10 am Folgetag (Sommerzeit)", () => {
    const n = { startAm: "2026-07-06T19:40:00Z", feierabendAm: "2026-07-07T04:02:00Z" };   // Berlin 21:40 / 06:02 (+1)
    expect(neuAm(n, "06:10", "feierabend")).toBe("2026-07-07T04:10:00.000Z");
  });
});
