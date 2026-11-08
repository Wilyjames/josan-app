// RETEST-355 R2 (29.10.2026, Staging 96462dfc0) : sur MA › Plan à 360 px la page
// ne défile pas ; le J-Knopf ne s'efface donc jamais (son effacement suit le
// défilement) et se posait sur le bloc Notfall, le dernier de la page. Ordre
// du propriétaire : « le bouton J ne doit rien cacher ». Le bloc garde à droite
// la place du bouton — la largeur du bouton et sa marge, pas moins.
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

describe("MA au téléphone : le J-Knopf ne couvre pas le Notfall", () => {
  it("le bouton fait 48 px, à var(--sp-3) du bord", () => {
    expect(css).toMatch(/\.maapp \.jd-knopf\{width:48px;height:48px;right:var\(--sp-3\)/);
  });
  it("le Notfall réserve au moins cette place à droite", () => {
    expect(css).toMatch(/\.maapp \.notfall\{padding-right:calc\(48px \+ var\(--sp-3\) \+ var\(--sp-2\)\)\}/);
  });
});
