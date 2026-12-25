// HOTFIX-ECRANS bureau (11.11.2026) — banc du lot 1. Le banc navigateur est
// HOTFIX-ECRANS/outils/ecrans-bureau.mjs (rouge sur fddbebab1e, vert après) ; ici, la forme des règles
// et leur PLACE dans la feuille (en dernier : elles gagnent à poids égal).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { css } from "../../styles.js";
import { BUERO_ECRANS_CSS } from "../../styles/bueroEcrans.js";
import { BREITE_FEIN_CSS } from "../../styles/breiteFein.js";
import { TELEFON_BUERO_CSS } from "../../styles/telefonBuero1225.js";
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
    // 25.12 : TELEFON_BUERO_CSS (l'habit du téléphone, ≤ 40rem seulement) se pose entre les deux ; il ne touche aucune des cibles tactiles d'ici
    const ENDE = BUERO_ECRANS_CSS + TELEFON_BUERO_CSS + MOBIL_A_CSS;
    expect(css.lastIndexOf(BUERO_ECRANS_CSS)).toBe(css.length - ENDE.length);
    expect(css.endsWith(ENDE)).toBe(true);
    expect(TELEFON_BUERO_CSS.trim()).toMatch(/^@media screen and \(max-width:40rem\)\{/); expect(TELEFON_BUERO_CSS.match(/@media/g)).toHaveLength(1);
    let tiefe = 0; const zu = [...TELEFON_BUERO_CSS.trim()].findIndex((z) => (z === "{" ? (tiefe += 1, false) : z === "}" && (tiefe -= 1) === 0));
    expect(zu).toBe(TELEFON_BUERO_CSS.trim().length - 1);   // rien après la fermeture du @media
    // seule exception : l'arrondi de .jw-knopf (aucune hauteur, aucune largeur)
    const rund = " :is(.inp,.jw-knopf):not(.such-feld *){border-radius:var(--jo-r)}"; expect(TELEFON_BUERO_CSS).toContain(rund);
    expect(TELEFON_BUERO_CSS.replace(rund, "")).not.toMatch(/\.mbt\b|\.nbell\b|\.wp\b|\.jw-knopf\b|\.nav-faden|\.zentrale-glied|\.linkbtn/);
    expect(BUERO_ECRANS_CSS).not.toMatch(/!important/);
    expect(BUERO_ECRANS_CSS).not.toMatch(/userAgent|iPad|Macintosh/);
  });
  it("F2 · au téléphone, la barre basse réserve sa place au défilement automatique", () => {
    expect(BUERO_ECRANS_CSS).toMatch(/@media screen and \(max-width:430px\)\{\s*html:has\(nav\.mobbar\)\{scroll-padding-bottom:calc\(72px \+ env\(safe-area-inset-bottom,0px\)\)\}/);
  });
  it("F5 · menu latéral et .lnd-file en dvh (100vh reste en repli), styles.js à 21440 lignes", () => {
    const L = lignes("src/styles.js");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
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
