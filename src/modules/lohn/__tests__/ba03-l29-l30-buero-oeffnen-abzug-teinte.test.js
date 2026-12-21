// M1.ba-03b · L29, L30 (audit M2 docs/AUDIT-1111/lohn.md, MINEURES ; anciens constats VT2609 app-befunde). Bancs de texte
// repris de M2 : L29 — rouvrir le mois Büro demande confirmation (frage) comme le mois chantier ; L30 — « abgelehnt »
// (demande morte, gris) et « überfällig » (coupe en retard, rouge) ne portent plus la même teinte.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
describe("L29 · rouvrir le Büro demande confirmation", () => {
  it("frage() avant monatOeffnen", () => {
    const B = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");
    const i = B.indexOf("bueroRepository.monatOeffnen(");
    expect(i).toBeGreaterThan(0);
    expect(B.slice(Math.max(0, i - 700), i)).toContain("frage(");
  });
});
describe("L30 · abgelehnt ≠ überfällig", () => {
  it("teintes distinctes", () => {
    const J = readFileSync(new URL("../components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
    const abg = /a\.status === "abgelehnt" \? <span className="kf-chip (\w+)"/.exec(J)?.[1];
    const ueb = /st\.stufe === "ueberfaellig" \? "(\w+)"/.exec(J)?.[1];
    expect(abg && ueb).toBeTruthy();
    expect(abg).not.toBe(ueb);
  });
});
