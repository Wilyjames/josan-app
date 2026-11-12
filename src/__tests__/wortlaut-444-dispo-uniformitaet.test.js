// ============================================================
//  WORTLAUT 444 (08.10.2026, le propriétaire) : « le compte  mitarbeiter et dispo
//  doit etre egalement etre  redesigner ...version mobile comme dektop..tout
//  doit etre premium chic et beau...les tailles , polices couleurs , beautée
//  doivent etre uniforme dans tout l app ». Avec 447 (aerer au telephone),
//  453 (micro-interactions) et 457 (listes bornees).
//
//  Le banc lit la feuille (css) et garde trois choses :
//   1. le bloc « WORTLAUT 444 » existe, aux jetons seulement (aucune couleur
//      en dur, aucun !important), et pose ses regles sur le Kasten ouvert,
//      les panneaux de la Dispo, les primitives partagees ;
//   2. le pouce : les hauteurs compactes (32 px) ne vivent que sous
//      min-width:621px, et le telephone rend 44 px (--tap) ;
//   3. une DIGUE qui ne peut que baisser : le nombre de font-weight:900 et
//      de couleurs en dur dans toute la feuille. Si un bloc en retire, on
//      baisse le plafond ; on ne le monte jamais.
// ============================================================
import { describe, expect, it } from "vitest";
import { css } from "../styles.js";

// Le bloc commence a l ouverture du commentaire qui porte son titre : sans
// elle, le premier commentaire serait coupe et sa prose lue comme du CSS.
const debut = css.lastIndexOf("/*", css.indexOf("WORTLAUT 444 · LA DISPO ET L UNIFORMITE"));
// Deux blocs portent « fin WORTLAUT 444 » (le compte Mitarbeiter, lot 1, et
// celui-ci) : la fin se cherche APRES le debut de ce bloc.
const fin = css.indexOf("/* ---- fin WORTLAUT 444 ---- */", debut);
const bloc = debut > -1 && fin > debut ? css.slice(debut, fin) : "";
const sansCommentaires = bloc.replace(/\/\*[\s\S]*?\*\//g, "");

// Plafonds mesures le 08.10.2026 apres ce lot (13 graisses 900 ramenees en
// place : .lbl, .kl, .daychip, .k2-name, .k2-span, .k2-ic, .k2-dn, .k2-close,
// .mp-l, .sakra-chip, .psa-fn, .kf-chip, .ma-punkt).
const PLAFOND_900 = 135;
const PLAFOND_HEX = 3902; // 05.11.2026 · refonte K3 : +59 = les 64 valeurs de la palette canvas v32 validée par le propriétaire, déclarées UNE fois (--rfp-*, refonte/index.js) — base 3838
const PLAFOND_RGB = 608; // 05.11.2026 · refonte K3 : les 15 ombres/voiles rgba de la palette canvas v32 validée par le propriétaire, déclarés UNE fois (--rfp-a-*) — base 593

describe("Wortlaut 444 · la Dispo et l uniformite", () => {
  it("le bloc existe et vient apres celui de 437", () => {
    expect(bloc.length).toBeGreaterThan(0);
    expect(debut).toBeGreaterThan(css.indexOf("/* ---- fin WORTLAUT 437 ---- */"));
  });

  it("jetons seulement : aucune couleur en dur, aucun !important, aucun 900", () => {
    expect(sansCommentaires).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(sansCommentaires).not.toMatch(/rgba?\(/);
    expect(sansCommentaires).not.toMatch(/!important/);
    expect(sansCommentaires).not.toMatch(/font-weight:900/);
    expect(sansCommentaires).not.toMatch(/font-size:\d/);
  });

  it("le Kasten ouvert prend la voix de la finition", () => {
    expect(sansCommentaires).toMatch(/\.k2-head\{background:var\(--flaeche\);border-bottom:1px solid var\(--linie-weich\)/);
    expect(sansCommentaires).toMatch(/\.k2-name\{[^}]*font-size:var\(--t-titel\);font-weight:var\(--fw-stark\)/);
    expect(sansCommentaires).toMatch(/\.k2-team th\{[^}]*font-weight:var\(--fw-text\)[^}]*border-bottom:1px solid var\(--linie\)/);
    expect(sansCommentaires).toMatch(/\.k2-days \.daychip\.on\{background:var\(--tinte\)/);
    expect(sansCommentaires).toMatch(/\.k2-luecken\.rot\{background:var\(--st-gefahr-fl\)/);
    expect(sansCommentaires).toMatch(/\.k2-strip\.k2-zusatz\{background:var\(--flaeche-tief\);border:0;border-radius:var\(--r-s\)\}/);
  });

  it("les panneaux de la Dispo sont des cartes fines, titre en petite capitale", () => {
    expect(sansCommentaires).toMatch(/\.geld-banner\.reihe\{background:var\(--flaeche\)[^}]*border:1px solid var\(--linie-weich\)/);
    expect(sansCommentaires).toMatch(/\.geld-banner\.reihe>b\{[^}]*text-transform:uppercase/);
  });

  it("les primitives partagees ont deux graisses", () => {
    expect(sansCommentaires).toMatch(/\.wchip\{font-weight:var\(--fw-text\)/);
    expect(sansCommentaires).toMatch(/\.lbl\{[^}]*font-weight:var\(--fw-text\)/);
    expect(sansCommentaires).toMatch(/b,strong\{font-weight:var\(--fw-stark\)\}/);
    expect(sansCommentaires).toMatch(/\.ef-f-z,\.ef-mono,\.ef-zahl\{font-family:var\(--jf\)/);
  });

  it("le pouce : 32 px seulement au bureau, 44 px au telephone", () => {
    const bureau = [...sansCommentaires.matchAll(/@media screen and \(min-width:621px\)\{([\s\S]*?)\n\}/g)].map((m) => m[1]).join("");
    const sansBureau = sansCommentaires.replace(/@media screen and \(min-width:621px\)\{[\s\S]*?\n\}/g, "");
    expect(bureau).toMatch(/min-height:32px/);
    expect(sansBureau).not.toMatch(/min-height:32px|height:32px/);
    expect(sansCommentaires).toMatch(/@media screen and \(max-width:620px\)\{[\s\S]*?\.k2-chk,\.k2-close,\.k2-zusatz \.linkbtn\{min-height:var\(--tap\)\}/);
  });

  it("micro-interactions (453) et mouvement reduit", () => {
    expect(sansCommentaires).toMatch(/@keyframes j444-ein\{from\{opacity:0\}to\{opacity:1\}\}/);
    expect(sansCommentaires).toMatch(/\.btn:active:not\(:disabled\)[^{]*\{transform:scale\(\.98\)\}/);
    expect(sansCommentaires).toMatch(/@media \(prefers-reduced-motion:reduce\)\{[\s\S]*animation:none[\s\S]*transform:none/);
  });

  it("les listes de donnees du lot sont bornees (442, 457)", () => {
    expect(sansCommentaires).toMatch(/\[data-anker="import-vorschau\.summe"\]\{max-height:min\(\d+vh,\d+px\);overflow:auto/);
    expect(sansCommentaires).toMatch(/\.iv-sek\{max-height:min\(\d+vh,\d+px\);overflow-y:auto/);
    expect(sansCommentaires).toMatch(/\.k2-tblist\{max-height:min\(\d+vh,\d+px\);overflow-y:auto/);
  });

  it("la digue : les graisses 900 et les couleurs en dur ne peuvent que baisser", () => {
    expect((css.match(/font-weight:900/g) || []).length).toBeLessThanOrEqual(PLAFOND_900);
    expect((css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length).toBeLessThanOrEqual(PLAFOND_HEX);
    expect((css.match(/rgba?\(/g) || []).length).toBeLessThanOrEqual(PLAFOND_RGB);
  });
});
