// AUDIT-STATISTIK ST-07 (banc attendu ROUGE sur a1f95e4a4)
// Facture RE-1 1000 € netto, rien encaissé (offen 1000). Avoir GS-1 −300 €
// « Gutschrift zu RE-1 ». `gutschriftenMindern` dit l'avoir « schon abgezogen »
// (il explique le manque) — mais la créance ouverte reste 1000 € dans
// `forderungen`, et le facturé de la série (`rechnungen`) reste 1000 €.
// Le client ne doit plus que 700 €.
import { describe, it, expect } from "vitest";
import { buildGeld } from "../../../lib/geld.js";

const rechnreg = { rows: [
  { nr: "RE-1", anr: "A-1", baustelle: "Nord", netto: 1000, eingNetto: 0, offen: 1000, status: "offen", datum: "2026-10-05" },
  { nr: "GS-1", anr: "A-1", baustelle: "Nord", netto: -300, eingNetto: 0, offen: -300, status: "Gutschrift zu RE-1", datum: "2026-10-20" },
] };

describe("ST-07 — Gutschrift sur facture impayée", () => {
  const g = buildGeld({ weeks: [], stammdaten: {} }, {}, { rechnreg, nurErloes: true });
  it("la preuve dit l'avoir « schon abgezogen » (300 €)", () => {
    expect(g.gutschriften[0].schonAbgezogen).toBe(300);
  });
  it("la créance ouverte de Nord vaut 700 €", () => {
    const offen = g.forderungen.reduce((s, f) => s + (+f.offen || 0), 0);
    expect(offen).toBe(700);
  });
  it("le facturé de la série vaut 700 €", () => {
    expect(g.rechnungen.reduce((s, r) => s + (+r.netto || 0), 0)).toBe(700);
  });
});
