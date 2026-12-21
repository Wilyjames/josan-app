// HOTFIX-ECRANS bureau (11.11.2026) — banc du lot 1. Le banc navigateur est
// HOTFIX-ECRANS/outils/ecrans-bureau.mjs (rouge sur fddbebab1e, vert après) ; ici, la forme des règles
// et leur PLACE dans la feuille (en dernier : elles gagnent à poids égal).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { css } from "../../styles.js";
import { BUERO_ECRANS_CSS } from "../../styles/bueroEcrans.js";
import { BREITE_FEIN_CSS } from "../../styles/breiteFein.js";
import { MOBIL_A_CSS } from "../../styles/mobilA.js";   // rouges-1202


const lignes = (f) => fs.readFileSync(f, "utf8").split("\n");

describe("HOTFIX-ECRANS bureau · lot 1", () => {
  it("F1 · le tableau de la Wochenbilanz défile en largeur (la règle de liste posait overflow-x:hidden)", () => {
    const roll = BREITE_FEIN_CSS.indexOf(".wb-bilanz .sec-b>.table-scroll{max-height");
    const fix = BREITE_FEIN_CSS.indexOf(".wb-bilanz .sec-b>.table-scroll{overflow-x:auto}");
    expect(roll).toBeGreaterThan(-1);
    expect(fix).toBeGreaterThan(roll);
  });
  it("F4 · cibles tactiles 44 px par le POINTEUR (pas par la largeur ni le user-agent), dans la feuille, en dernier", () => {
    expect(BUERO_ECRANS_CSS).toMatch(/@media \(pointer:coarse\)\{/);
    for (const sel of [".shell .main>.mainbar .mainbar-tools .mbt,.shell .main>.mainbar .mainbar-tools .nbell.nbell{width:var(--tap,44px)",
      ".shell .main>.mainbar>.wp>button{width:var(--tap,44px)", ".shell .main>.mainbar>.wp .jw .jw-knopf{height:var(--tap,44px)"])
      expect(BUERO_ECRANS_CSS).toContain(sel);
    // rouges-1202 : MOBIL-A (30.11, « le téléphone, en tout dernier ») ferme la feuille ; BUERO_ECRANS_CSS est la dernière pièce AVANT elle
    expect(css.lastIndexOf(BUERO_ECRANS_CSS)).toBe(css.length - MOBIL_A_CSS.length - BUERO_ECRANS_CSS.length);
    expect(css.endsWith(BUERO_ECRANS_CSS + MOBIL_A_CSS)).toBe(true);
    expect(BUERO_ECRANS_CSS).not.toMatch(/!important/);
    expect(BUERO_ECRANS_CSS).not.toMatch(/userAgent|iPad|Macintosh/);
  });
  it("F2 · au téléphone, la barre basse réserve sa place au défilement automatique", () => {
    expect(BUERO_ECRANS_CSS).toMatch(/@media screen and \(max-width:430px\)\{\s*html:has\(nav\.mobbar\)\{scroll-padding-bottom:calc\(72px \+ env\(safe-area-inset-bottom,0px\)\)\}/);
  });
  it("F5 · menu latéral et .lnd-file en dvh (100vh reste en repli), styles.js à 21440 lignes", () => {
    const L = lignes("src/styles.js");
    expect(L.length).toBe(21442); // 21441 lignes + fin de fichier ; rouges-1202 : + l'import de MOBIL-A (30.11)
    expect(L[229]).toMatch(/^\.side\{.*height:100vh;height:100dvh;/);
    expect(L[13418]).toContain("max-height:calc(100vh - 8rem);max-height:calc(100dvh - 8rem);");
  });
});

describe("HOTFIX-ECRANS bureau · lot 2 (tablettes : fil d'Ariane, bandeau Ressort, gestes de tableau)", () => {
  it("les règles qui posaient 18 / 34 px dès 621 px sont reprises au même poids sous (pointer:coarse)", () => {
    const tactile = BUERO_ECRANS_CSS.slice(BUERO_ECRANS_CSS.indexOf("@media (pointer:coarse){"));
    for (const sel of [".shell .main>.mainbar+.nav-faden .nav-faden-teil{min-height:var(--tap,44px)",
      ".shell .content .zentrale .zentrale-glied{height:var(--tap,44px);min-height:var(--tap,44px)}",
      ".shell .main .linkbtn{min-width:var(--tap,44px);min-height:var(--tap,44px)}"])
      expect(tactile).toContain(sel);
  });
});

describe("HOTFIX-ECRANS bureau · lot 3 (champs 38-40 px, petits gestes de modules)", () => {
  it("les champs .inp et les petits gestes passent à 44 px au doigt, jamais à la souris", () => {
    const i = BUERO_ECRANS_CSS.indexOf("@media (pointer:coarse){");
    const fin = BUERO_ECRANS_CSS.indexOf("\n}\n", i);
    const tactile = BUERO_ECRANS_CSS.slice(i, fin);
    expect(tactile).toContain("html .shell .main :is(input.inp,select.inp,input.inp.cell,input.inp.w-betrag){min-height:var(--tap,44px)}");
    expect(tactile).toContain(".ca-btn.ca-sm,.qmu-btn,.btn-dark.sm");
  });
});
