// MOD-MAB3 1 · « Mein Verlauf » : das Fenster sind 7 KALENDERTAGE (Berlin), auch über die Zeitumstellung.
// Vorher : « jetzt − 7 × 24 h » — in der Woche der Umstellung fiel in der letzten Stunde des Tages ein Tag heraus
// (Herbst : 6 Tage) bzw. kam in der ersten Stunde einer dazu (Frühjahr : 8 Tage).
import { describe, it, expect } from "vitest";
import { verlaufImFenster } from "../../modules/maB3/verlaufFenster.js";

describe("Verlauf-Fenster über die Zeitumstellung", () => {
  it("Herbst (25.10.2026) : Di. 27.10. 23:30 Berlin — der 20.10. gehört noch dazu, der 19.10. nicht", () => {
    const jetzt = new Date("2026-10-27T22:30:00Z");
    expect(verlaufImFenster("2026-10-20T10:00:00Z", jetzt)).toBe(true);
    expect(verlaufImFenster("2026-10-19T10:00:00Z", jetzt)).toBe(false);
  });
  it("Frühjahr (29.03.2026) : Mi. 01.04. 00:30 Berlin — der 25.03. gehört dazu, der 24.03. nicht", () => {
    const jetzt = new Date("2026-03-31T22:30:00Z");
    expect(verlaufImFenster("2026-03-25T10:00:00Z", jetzt)).toBe(true);
    expect(verlaufImFenster("2026-03-24T22:45:00Z", jetzt)).toBe(false);   // 24.03. 23:45 Berlin
  });
  it("gewöhnliche Woche und Monatswechsel bleiben gleich", () => {
    const jetzt = new Date("2026-11-09T09:00:00Z");
    expect(verlaufImFenster("2026-11-02T05:20:00Z", jetzt)).toBe(true);
    expect(verlaufImFenster("2026-11-01T22:00:00Z", jetzt)).toBe(false);
    expect(verlaufImFenster("2026-02-26T10:00:00Z", new Date("2026-03-05T10:00:00Z"))).toBe(true);
    expect(verlaufImFenster("2026-02-25T10:00:00Z", new Date("2026-03-05T10:00:00Z"))).toBe(false);
    expect(verlaufImFenster("", jetzt)).toBe(true);   // ohne Datum : die Zeile bleibt sichtbar (wie bisher)
  });
});
