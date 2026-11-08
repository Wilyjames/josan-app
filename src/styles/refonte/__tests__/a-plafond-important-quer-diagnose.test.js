// ============================================================
//  08.11 · A — le plafond p2 des !important (99) dépassé à 102 par B.css-mobile (79f1dd2572, 33ddbf11af).
//  Les trois cascades forcées sont refaites sans !important, même effet (vérifié au navigateur, 844×390 tactile :
//  .btn / .chip / .mbt à 44 ; System-Health sombre sur --flaeche-hoch, clair sur le feu --dg-soft) :
//   ① téléphone couché : « :not(#tel-quer) » (poids d'un identifiant) au lieu de !important ;
//   ② System-Health : le fond du feu passe par la variable --dg-soft (plus de style en ligne), donc le sombre
//      la remplace sans forcer ;
//   ③ mutants : retour au style en ligne → rouge ; retrait du :not(#tel-quer) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { TELEFON_QUER_CSS } from "../telefonZiel.js";
import { REFONTE_VERWALTUNG_CSS as VERWALTUNG_CSS } from "../verwaltung.js";

const DV = readFileSync(new URL("../../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
const quer = (c) => !/!important/.test(c) && (c.match(/\.shell:not\(#tel-quer\)/g) || []).length === 4;
const diag = (jsx, c) => jsx.includes('style={{ "--dg-soft": a.soft }}') && jsx.includes('"--dg-soft": gA.soft')
  && !/className="dg-(card-top|gesamt)" style=\{\{ background:/.test(jsx)
  && c.includes(".dg-card-top,.dg-gesamt{background:var(--dg-soft)}")
  && c.includes("[data-theme=dark] fieldset.diagnose .dg-card-top,[data-theme=dark] fieldset.diagnose .dg-gesamt{background:var(--flaeche-hoch)}");

describe("A · plafond des !important : couché et System-Health sans cascade forcée", () => {
  it("① couché : poids d'identifiant, aucun !important", () => { expect(quer(TELEFON_QUER_CSS)).toBe(true); });
  it("② System-Health : --dg-soft, sombre sans !important", () => { expect(diag(DV, VERWALTUNG_CSS)).toBe(true); });
  it("③ mutants → rouge", () => {
    expect(quer(TELEFON_QUER_CSS.replaceAll(":not(#tel-quer)", ""))).toBe(false);
    expect(diag(DV.replace('style={{ "--dg-soft": a.soft }}', "style={{ background: a.soft }}"), VERWALTUNG_CSS)).toBe(false);
  });
});
