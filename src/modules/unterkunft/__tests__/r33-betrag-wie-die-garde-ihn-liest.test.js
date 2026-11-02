// ============================================================
//  R33 · UNTERKUNFT — « 1.200 » WURDE ALS 1,20 € GEBUCHT.
//
//  Rolle Unterkunft/Verwaltung, Verträge & Zahlungen, « 💶 erfassen » und
//  « ✎ korrigieren ». Die Garde (`zahlungBetragFehler`) liest mit
//  `zahlAusDe` (Tausenderpunkt), gespeichert wurde
//  `replace(",", ".")` : « 1.200 » → 1,2 ; « 1.234,56 » → NaN (Refus der
//  Porte nach einer akzeptierten Eingabe).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlungBetragFehler, zahlungBetragZahl } from "../logic.js";

describe("R33 — gespeichert wird, was die Garde gelesen hat", () => {
  it("deutsche Schreibweisen", () => {
    expect(zahlungBetragZahl("1.200")).toBe(1200);
    expect(zahlungBetragZahl("1.234,56")).toBe(1234.56);
    expect(zahlungBetragZahl("900,5")).toBe(900.5);
    expect(zahlungBetragZahl("750")).toBe(750);
  });
  it("was die Garde annimmt, ist eine positive Zahl", () => {
    for (const t of ["1.200", "1.234,56", "900,5", "750", " 1 200 € "]) {
      expect(zahlungBetragFehler(t), t).toBe("");
      expect(zahlungBetragZahl(t), t).toBeGreaterThan(0);
    }
  });
  it("die beiden Boxen benutzen diese Lesung (Quelle)", () => {
    const src = readFileSync(new URL("../components/UnterkunftVertraege.jsx", import.meta.url), "utf8");
    expect(src).toContain("betrag = zahlungBetragZahl(a.text); break;");
    expect(src).toContain("const betrag = zahlungBetragZahl(a.text);");
    expect(src).not.toMatch(/String\(a\.text\)(\.trim\(\))?\.replace\(",", "\."\)/);
  });
});
