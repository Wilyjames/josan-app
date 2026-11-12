// ============================================================
//  WORTLAUT 489 · LE COCKPIT, FIGÉ.
//  08.10.2026. le propriétaire, devant le volet : « super genau muss es sein et ca
//  ne doit plus changer ». Ce banc tient ce mot : les valeurs rendues par le
//  bloc 489 de src/styles.js sont relues ici une à une. Celui qui en bouge
//  une voit rouge, et sait pourquoi.
//
//  Ce que le banc PROUVE : les cinq jetons dans les deux thèmes, la couche
//  fixe et muette, son rang sous les tiroirs, les paliers 1021 / 1900 / 2400,
//  et qu'aucun des trois plafonds de la charte n'est touché par ce bloc
//  (couleur en dur, dégradé, !important). Ce qu'il NE prouve pas : le pixel.
//  La preuve d'écran est celle que le propriétaire a donnée au volet, à 1 600 px.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur, ohneKommentare } from "./_kaskade.js";

const R = resolveur(css);

/** Le bloc 489, pris au commentaire qui l ouvre, jusqu a son ancre de fin. */
const BLOC = (() => {
  const anker = css.indexOf("WORTLAUT 489, 08.10.2026 : LE COCKPIT");
  expect(anker, "le bloc 489 doit être dans la feuille").toBeGreaterThan(0);
  const a = css.lastIndexOf("/*", anker);
  const z = css.indexOf("/* ---- fin WORTLAUT 489 ---- */");
  expect(z).toBeGreaterThan(a);
  return css.slice(a, z);
})();
const NU = ohneKommentare(BLOC);

describe("Wortlaut 489 · le cockpit ne change plus", () => {
  it("les cinq jetons, clair et sombre, aux valeurs validées", () => {
    expect(R.jeton("--kurve-rand", "hell")).toBe("rgba(26,39,56,.18)");
    expect(R.jeton("--kurve-rand", "dunkel")).toBe("rgba(0,0,0,.55)");
    expect(R.jeton("--kurve-licht", "hell")).toBe("rgba(255,255,255,.65)");
    expect(R.jeton("--kurve-licht", "dunkel")).toBe("rgba(255,255,255,.07)");
    expect(R.jeton("--kurve-tiefe", "hell")).toBe("140px");
    expect(R.jeton("--kurve-seite", "hell")).toBe("0px");
    expect(R.jeton("--kurve-rund", "hell")).toBe("22px");
  });

  it("la couche de bord est fixe, muette, sous les tiroirs, aux coins d une dalle", () => {
    const m = /\.app-bg::after\{([^}]*)\}/.exec(NU);
    expect(m, ".app-bg::after doit exister").toBeTruthy();
    const d = m[1];
    expect(d).toContain("position:fixed");
    expect(d).toContain("inset:0");
    expect(d).toContain("pointer-events:none");
    expect(d).toContain("z-index:40");
    expect(d).toContain("border-radius:var(--kurve-rund)");
    // Le reflet d un pixel, puis le voile des quatre bords, puis les deux bandes du 21:9.
    expect(d).toContain("inset 0 1px 0 var(--kurve-licht)");
    expect(d).toContain("inset 0 0 var(--kurve-tiefe) calc(var(--kurve-tiefe) / -5) var(--kurve-rand)");
    expect(d).toContain("inset var(--kurve-seite) 0 var(--kurve-tiefe) calc(var(--kurve-seite) - var(--kurve-tiefe)) var(--kurve-rand)");
    expect(d).toContain("inset calc(var(--kurve-seite) * -1) 0 var(--kurve-tiefe) calc(var(--kurve-seite) - var(--kurve-tiefe)) var(--kurve-rand)");
  });

  it("la colonne du menu est éclairée par le haut, et le voile du bas s arrête au dessus du pied", () => {
    const m = /\.side::after\{([^}]*)\}/.exec(NU);
    expect(m, ".side::after doit exister").toBeTruthy();
    const d = m[1];
    expect(d).toContain("position:absolute");
    expect(d).toContain("pointer-events:none");
    expect(d).toContain("inset 0 1px 0 rgba(255,255,255,.10)");
    expect(d).toContain("inset 0 70px 90px -80px rgba(255,255,255,.09)");
    expect(d).toContain("inset 0 -90px 120px -110px rgba(0,0,0,.6)");
  });

  it("les trois paliers : rien sous 1021 px, les bandes du 21:9 à 1900 et 2400", () => {
    expect(NU).toContain("@media screen and (min-width:1021px)");
    expect(NU).toContain("@media screen and (min-width:1900px){:root{--kurve-tiefe:180px;--kurve-seite:120px}}");
    expect(NU).toContain("@media screen and (min-width:2400px){:root{--kurve-tiefe:220px;--kurve-seite:200px}}");
    // Les deux pseudo-éléments vivent SOUS le palier 1021 : pas un en dehors.
    const dehors = NU.replace(/@media[^{]*\{[\s\S]*?\}\s*\}/g, "");
    expect(dehors).not.toMatch(/::after/);
  });

  it("le bloc ne touche aucun des trois plafonds de la charte", () => {
    expect(NU).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(NU).not.toMatch(/(linear|radial|conic)-gradient/);
    expect(NU).not.toContain("!important");
  });
});
