// ============================================================
//  08.11.2026 · E1 + m1 (A 6e73, verdict C.rel-css d3du sur 37a338d7b3).
//  E1 : dès 600 px, le Kasten ouvert reste COLLÉ en bas de la fenêtre (sticky, bottom 0) ; sa hauteur
//  max est un jeton (--wm-kasten-hoch), pas un px brut, et il défile dedans. Sous 600 px : rien ne change
//  (la feuille du téléphone, Kasten en feuille fixe, reste celle de la prod).
//  m1 : « HEUTE » (.wm-today) ne déborde plus l'en-tête de son jour (donc .wm) : l'en-tête passe à la ligne.
//  Contre-preuve : ① ② ③ ROUGES sur la prod d688057d78 (aucune de ces règles n'existe).
//  08.11.2026 · E2 + E3 (verdict C.rel-css 6ics sur 981d07a678) :
//  E2 : en fenêtre basse (≥ 600 de large, < 600 de haut) la tête collée prend 178 px ; le Kasten n'y est plus
//  collé mais en feuille fixe (celle du téléphone). ④ ROUGE sur 981d07a678.
//  E3 : le Kasten collé garde vide le coin du J (.jd-knopf) : padding-right = largeur du J + son retrait. ⑤ ROUGE sur 981d07a678.
//  Mesure navigateur (distance ligne tapée → Kasten ≤ 1 hauteur de fenêtre, 390/600/667/768/1024/1440,
//  mutant non collant ROUGE ; + 844×390, bande libre, boutons sous le J, mutants klebt-niedrig et ohne-j-raum ROUGES) :
//  scripts/css-mobil/wochenplan-kasten-klebt.mjs.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

const ohne = css.replace(/\/\*[\s\S]*?\*\//g, "");
describe("Wochenplan · le Kasten collé (E1) et HEUTE dans sa case (m1)", () => {
  it("① dès 600 px, .k2-detail est collant en bas, défile dedans, sous une hauteur-jeton", () => {
    const m = ohne.match(/@media \(min-width:600px\) and \(min-height:600px\)\{\.k2-detail\{([^}]*)\}\}/);
    expect(m, "la règle collante existe").not.toBeNull();
    for (const d of ["position:sticky", "bottom:0", "max-height:var(--wm-kasten-hoch)", "overflow:auto"]) expect(m[1]).toContain(d);
    expect(m[1], "aucun px brut, aucune couleur en dur").not.toMatch(/\d+px|#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
  it("② la hauteur du Kasten collé est un jeton déclaré", () => {
    expect(ohne).toMatch(/:root\{--wm-kasten-hoch:\d+vh;/);
  });
  it("③ sous 600 px, rien ne change : le Kasten du téléphone reste la feuille fixe de la prod", () => {
    expect(ohne).toMatch(/@media screen and \(max-width:620px\)\{[\s\S]*?\.k2-detail\{position:fixed;left:0;right:0;bottom:0;/);
    expect(ohne).toContain(".wm .wm-linien .wm-kopf.today{flex-wrap:wrap;");
  });
  it("④ E2 : fenêtre basse → le Kasten n'est PAS collé, il est la feuille fixe (bas, toute la largeur, défile dedans)", () => {
    expect(ohne, "aucune règle collante sans plancher de hauteur").not.toMatch(/@media \(min-width:600px\)\{\.k2-detail\{[^}]*position:sticky/);
    const m = ohne.match(/@media \(min-width:600px\) and \(max-height:599px\)\{\.k2-detail\{([^}]*)\}\}/);
    expect(m, "la règle de la fenêtre basse existe").not.toBeNull();
    for (const d of ["position:fixed", "left:0", "right:0", "bottom:0", "max-height:var(--wm-kasten-hoch)", "overflow:auto"]) expect(m[1]).toContain(d);
    expect(m[1], "aucune couleur en dur").not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
  it("⑤ E3 : le Kasten collé réserve le coin du J — padding-right = largeur du J + son retrait (+ un écart)", () => {
    const j = ohne.match(/\.jd-knopf\{position:fixed;right:(var\(--sp-\d\));[^}]*?width:(\d+px)/);
    expect(j, "le J est trouvé").not.toBeNull();
    const raum = ohne.match(/--wm-j-raum:calc\(([^;]*)\)[;}]/);
    expect(raum, "le jeton de réserve existe").not.toBeNull();
    expect(raum[1]).toContain(j[2]);
    expect(raum[1]).toContain(j[1]);
    expect(ohne.match(/@media \(min-width:600px\) and \(min-height:600px\)\{\.k2-detail\{([^}]*)\}\}/)[1]).toContain("padding-right:var(--wm-j-raum)");
  });
});
