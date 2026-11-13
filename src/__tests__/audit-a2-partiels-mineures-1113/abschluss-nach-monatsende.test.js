// FAUTE-A2-partiels-20 (audit 13.11, mineure ; décision M1 07:48Z) — sous interrupteur AUS abschluss:nach_monatsende,
// la porte refuse aussi le mois en cours (AUD-D16-G5-002) ; AUS, la règle Q15 tient. Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NACH_MONATSENDE, nachMonatsendeAn, laufenderMonatFehler } from "../../modules/abschluss/monatEnde.js";

describe("FAUTE-A2-partiels-20 · la porte et le mois en cours", () => {
  it("la clé, et AUS sans carte lue", () => {
    expect(NACH_MONATSENDE).toBe("abschluss:nach_monatsende");
    expect(nachMonatsendeAn()).toBe(false);
  });
  it("EIN : le mois en cours est refusé ; le mois d'avant passe", () => {
    expect(laufenderMonatFehler("2026-11", "2026-11-13", true)).toMatch(/letzten Tag/);
    expect(laufenderMonatFehler("2026-10", "2026-11-13", true)).toBeNull();
    expect(laufenderMonatFehler("2026-10", "2026-10-31", true)).toMatch(/letzten Tag/);
    expect(laufenderMonatFehler("2026-10", "2026-11-01", true)).toBeNull();
  });
  it("AUS (Standard) : Q15 — le mois courant reste permis à la porte", () => {
    expect(laufenderMonatFehler("2026-11", "2026-11-13", false)).toBeNull();
    expect(laufenderMonatFehler("2026-11", "2026-11-13")).toBeNull();
  });
  it("la porte lit la règle avec le jour de Berlin", () => {
    const r = fs.readFileSync(path.resolve(process.cwd(), "src/modules/abschluss/repository.js"), "utf8");
    expect(r).toContain("|| zukunftFehler(monat) || laufenderMonatFehler(monat, heuteIso());");
  });
});
