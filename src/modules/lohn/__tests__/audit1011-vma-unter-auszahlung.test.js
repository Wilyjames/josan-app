// AUDIT 10.11.2026 · LOHN m4 — Lohn-Monat : Dorian Brutto 931,06 € / Auszahlung 947,06 € (+16 € = 2 jours de VMA),
// sans chip ni colonne VMA (logic.js : netto = brutto + vma − abz). La ligne nomme le VMA sous l'Auszahlung.
// ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const LB = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const ROW = LB.slice(LB.indexOf("function FragmentRow("), LB.indexOf("function FragmentRow(") + 12000);

describe("Lohn m4 · l'écart Auszahlung − Brutto se lit sur la ligne", () => {
  it("① la cellule Auszahlung nomme le VMA du mois quand il y en a", () => {
    expect(ROW).toMatch(/\(\+A\.vma > 0 \|\| A\.ausgleichVma\) && <div className="hint" data-testid="lohn-vma-zeile"/);
    expect(ROW).toContain('{tt("davon")} {tt("VMA")} {eur(A.vma)} ({A.vmaTage || !A.ausgleichVma ? `${A.vmaTage} ${tt(');   // 24.12. : + « Vormonat +8,00 € » (lohn:nachtrag_vma_1224)
  });
});
