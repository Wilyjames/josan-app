import { describe, it, expect } from "vitest";
import { TAGESVERSE, FEIERABEND_WORTE, versDesTages, feierabendWort, tagesNummer } from "../tagesvers.js";

describe("Vers des Tages (Lutherbibel 1912)", () => {
  it("eine kuratierte Liste von rund sechzig Versen, jeder mit Text und Stelle, keine doppelt", () => {
    expect(TAGESVERSE.length).toBeGreaterThanOrEqual(60);
    for (const v of TAGESVERSE) {
      expect(typeof v.text).toBe("string");
      expect(v.text.length).toBeGreaterThan(10);
      expect(v.text.length).toBeLessThanOrEqual(200);
      expect(v.stelle).toMatch(/^[1-4]?\.? ?[A-ZÄÖÜ][a-zäöü]+ \d+,\d+(–\d+)?$/);
    }
    expect(new Set(TAGESVERSE.map((v) => v.stelle)).size).toBe(TAGESVERSE.length);
    expect(new Set(TAGESVERSE.map((v) => v.text)).size).toBe(TAGESVERSE.length);
  });

  it("derselbe Tag gibt denselben Vers, morgens wie abends", () => {
    expect(versDesTages(new Date(2026, 10, 3, 6, 0))).toBe(versDesTages(new Date(2026, 10, 3, 23, 59)));
  });

  it("jeder Tag einen anderen, und erst nach einem vollen Umlauf wieder denselben", () => {
    const start = new Date(2026, 0, 1, 12);
    const gesehen = [];
    for (let i = 0; i < TAGESVERSE.length; i++) gesehen.push(versDesTages(new Date(2026, 0, 1 + i, 12)).stelle);
    expect(new Set(gesehen).size).toBe(TAGESVERSE.length);
    expect(versDesTages(new Date(2026, 0, 1 + TAGESVERSE.length, 12))).toBe(versDesTages(start));
  });

  it("über die Zeitumstellung hinweg zählt der Kalendertag", () => {
    expect(tagesNummer(new Date(2026, 2, 30, 0, 30)) - tagesNummer(new Date(2026, 2, 29, 0, 30))).toBe(1);
    expect(tagesNummer(new Date(2026, 9, 26, 0, 30)) - tagesNummer(new Date(2026, 9, 25, 0, 30))).toBe(1);
  });

  it("ein ungültiges Datum bricht nichts : es gilt heute", () => {
    expect(versDesTages(new Date("kaputt"))).toBe(versDesTages(new Date()));
    expect(TAGESVERSE).toContain(versDesTages());
  });

  it("das Feierabend-Wort ist leise und wechselt täglich", () => {
    expect(FEIERABEND_WORTE.length).toBeGreaterThanOrEqual(3);
    expect(FEIERABEND_WORTE).toContain(feierabendWort(new Date(2026, 10, 3)));
    expect(feierabendWort(new Date(2026, 10, 3))).not.toBe(feierabendWort(new Date(2026, 10, 4)));
  });
});
