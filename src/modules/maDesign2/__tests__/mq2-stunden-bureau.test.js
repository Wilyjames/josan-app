// ============================================================
//  08.11 · A — Stunden au bureau sous 5 % contre dk-stunden.png (porte scripts/portes.mjs, protocole 1285 × 1,069,
//  horloge 07:30). Mesuré sur l'image : le chiffre du héros (« 31:55 ») fait ≈ 108 px CSS de large, l'app en rendait 80.
//  Relevé de la porte sur l'arbre d'intégration : 6,21 % → 3,31 % brut / 3,15 % masqué ; 390 inchangé (3,37 %).
//   ① la règle est bornée au bureau (.maapp:has(.mx-side)) et à Stunden (.mx-q-stunden) ; Stunden porte la classe ;
//   ② le téléphone ne change pas : aucune règle nue sur .mx-q-stunden ni sur .mx-hero h2 hors du bureau ;
//   ③ mutants : règle retirée → rouge ; classe retirée de la page → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const REGEL = ".maapp:has(.mx-side) .mx-q-stunden .mx-hero h2{font-size:calc(var(--mx-fs-5xl) * 4 / 3)}";
const KLASSE = '<div className="mx-page mx-q-stunden">';
const ok = (css, jsx) => css.includes(REGEL) && jsx.includes(KLASSE);

describe("A · Stunden au bureau sous 5 %", () => {
  it("① règle bornée au bureau et à Stunden ; la page porte mx-q-stunden", () => {
    expect(ok(MQ2_CSS, STUNDEN)).toBe(true);
  });
  it("② rien hors du bureau", () => {
    const nackt = MQ2_CSS.split("}").filter((r) => r.includes(".mx-q-stunden") && !r.includes(".maapp:has(.mx-side)"));
    expect(nackt).toEqual([]);
  });
  it("③ mutants → rouge", () => {
    expect(ok(MQ2_CSS.replace(REGEL, ""), STUNDEN)).toBe(false);
    expect(ok(MQ2_CSS, STUNDEN.replace(KLASSE, '<div className="mx-page">'))).toBe(false);
  });
});
