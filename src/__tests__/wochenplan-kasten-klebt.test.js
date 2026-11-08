// ============================================================
//  08.11.2026 · E1 + m1 (A 6e73, verdict C.rel-css d3du sur 37a338d7b3).
//  E1 : dès 600 px, le Kasten ouvert reste COLLÉ en bas de la fenêtre (sticky, bottom 0) ; sa hauteur
//  max est un jeton (--wm-kasten-hoch), pas un px brut, et il défile dedans. Sous 600 px : rien ne change
//  (la feuille du téléphone, Kasten en feuille fixe, reste celle de la prod).
//  m1 : « HEUTE » (.wm-today) ne déborde plus l'en-tête de son jour (donc .wm) : l'en-tête passe à la ligne.
//  Contre-preuve : ① ② ③ ROUGES sur la prod d688057d78 (aucune de ces règles n'existe).
//  Mesure navigateur (distance ligne tapée → Kasten ≤ 1 hauteur de fenêtre, 390/600/667/768/1024/1440,
//  mutant non collant ROUGE) : scripts/css-mobil/wochenplan-kasten-klebt.mjs.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

const ohne = css.replace(/\/\*[\s\S]*?\*\//g, "");
describe("Wochenplan · le Kasten collé (E1) et HEUTE dans sa case (m1)", () => {
  it("① dès 600 px, .k2-detail est collant en bas, défile dedans, sous une hauteur-jeton", () => {
    const m = ohne.match(/@media \(min-width:600px\)\{\.k2-detail\{([^}]*)\}\}/);
    expect(m, "la règle collante existe").not.toBeNull();
    for (const d of ["position:sticky", "bottom:0", "max-height:var(--wm-kasten-hoch)", "overflow:auto"]) expect(m[1]).toContain(d);
    expect(m[1], "aucun px brut, aucune couleur en dur").not.toMatch(/\d+px|#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
  it("② la hauteur du Kasten collé est un jeton déclaré", () => {
    expect(ohne).toMatch(/:root\{--wm-kasten-hoch:\d+vh\}/);
  });
  it("③ sous 600 px, rien ne change : le Kasten du téléphone reste la feuille fixe de la prod", () => {
    expect(ohne).toMatch(/@media screen and \(max-width:620px\)\{[\s\S]*?\.k2-detail\{position:fixed;left:0;right:0;bottom:0;/);
    expect(ohne).toContain(".wm .wm-linien .wm-kopf.today{flex-wrap:wrap;");
  });
});
