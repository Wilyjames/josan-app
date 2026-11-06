// AUDIT-STATISTIK ST-03 (banc ROUGE attendu sur a1f95e4a4)
// Eigene Kosten, saisie permise par le formulaire (StatistikBereich.jsx:1700-1714) :
// Verteilung « pro Kopf & Tag », Leistungszeitraum 01.01–31.12, Rhythmus
// « monatlich », 300 €. Chaque occurrence dépliée (même von/bis) est étalée sur
// l'ANNÉE entière (anteilsFenster → {von,bis}), et l'horizon coupe les
// occurrences après le mois affiché : octobre reçoit 10 × 300 × 31/365.
import { describe, it, expect } from "vitest";
import { expandRecurring, positionenDerPeriode, kostenHorizont } from "../logic.js";

const kp = { id: "K-VERPF", kategorie: "verpflegung", betrag: 300, datum: "2026-01-01",
  rhythmus: "monatlich", von: "2026-01-01", bis: "2026-12-31", verteilungsregel: "pro_kopf_tag" };
const summe = (periode, anker) => positionenDerPeriode(
  expandRecurring([kp], { bis: kostenHorizont(periode, anker) }), periode, anker)
  .reduce((s, p) => s + (+p.betrag || 0), 0);

describe("ST-03 — Monatsposten mit Leistungszeitraum", () => {
  it("le mois d'octobre porte 300 €", () => {
    expect(summe("monat", "2026-10-15")).toBeCloseTo(300, 2);   // ROUGE : ~254,79
  });
  it("Σ des 12 mois = l'année", () => {
    let s = 0;
    for (let m = 1; m <= 12; m++) s += summe("monat", `2026-${String(m).padStart(2, "0")}-15`);
    expect(s).toBeCloseTo(summe("jahr", "2026-06-15"), 2);       // ROUGE : ~1 7xx ≠ 3 600
  });
});
