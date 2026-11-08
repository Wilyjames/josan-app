import { describe, it, expect } from "vitest";
import { MA_VERSE, versFuerTag } from "../maVers.js";

describe("maVers · der Vers des Tages (Mitarbeiter)", () => {
  it("die Liste ist kuratiert : rund 40 Verse, jeder mit Text und Stelle, keiner doppelt", () => {
    expect(MA_VERSE.length).toBeGreaterThanOrEqual(38);
    expect(MA_VERSE.length).toBeLessThanOrEqual(50);
    for (const v of MA_VERSE) {
      expect(typeof v.text).toBe("string");
      expect(v.text.length).toBeGreaterThan(10);
      expect(v.text.length).toBeLessThanOrEqual(140); // klein und elegant, nie ein Block
      expect(v.stelle).toMatch(/^[1-3]?\.?\s?[A-ZÄÖÜ][a-zäöü]+ \d+,\d+(-\d+)?$/);
    }
    expect(new Set(MA_VERSE.map((v) => v.stelle)).size).toBe(MA_VERSE.length);
    expect(Object.isFrozen(MA_VERSE)).toBe(true);
  });

  it("den ganzen Tag derselbe Vers, egal zu welcher Uhrzeit", () => {
    const morgens = versFuerTag(new Date(2026, 10, 3, 0, 5));
    const abends = versFuerTag(new Date(2026, 10, 3, 23, 55));
    expect(abends).toBe(morgens);
  });

  it("am nächsten Tag der nächste Vers, nach einem Umlauf wieder derselbe", () => {
    const heute = new Date(2026, 10, 3, 12);
    const morgen = new Date(2026, 10, 4, 12);
    expect(versFuerTag(morgen)).not.toBe(versFuerTag(heute));
    const i = MA_VERSE.indexOf(versFuerTag(heute));
    expect(MA_VERSE.indexOf(versFuerTag(morgen))).toBe((i + 1) % MA_VERSE.length);
    const spaeter = new Date(2026, 10, 3 + MA_VERSE.length, 12);
    expect(versFuerTag(spaeter)).toBe(versFuerTag(heute));
  });

  it("über die Zeitumstellung hinweg kein Sprung (29.03. → 30.03.2026)", () => {
    const a = MA_VERSE.indexOf(versFuerTag(new Date(2026, 2, 29, 12)));
    const b = MA_VERSE.indexOf(versFuerTag(new Date(2026, 2, 30, 12)));
    expect(b).toBe((a + 1) % MA_VERSE.length);
  });

  it("ungültige Eingabe → trotzdem ein Vers (nie leer, nie Fehler)", () => {
    expect(MA_VERSE).toContain(versFuerTag("kein Datum"));
    expect(MA_VERSE).toContain(versFuerTag());
    expect(MA_VERSE).toContain(versFuerTag("2026-11-03"));
  });
});
