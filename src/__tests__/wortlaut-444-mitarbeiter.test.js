// ============================================================
//  WORTLAUT 444 (08.10.2026, le propriétaire) : « le compte  mitarbeiter et dispo
//  doit etre egalement etre  redesigner ...version mobile comme dektop..tout
//  doit etre premium chic et beau ». Et 447 : « meme l app mitarbeiter sur
//  mobile est trop touffu ». Et 453 : les micro-interactions premium.
//
//  Le banc lit le bloc « WORTLAUT 444 · LE COMPTE MITARBEITER » de la
//  feuille et garde ses regles : jetons seulement, le bloc en fin de
//  feuille apres LA FINITION et S10 quater, plus de 900 sous .maapp, la
//  barre du bas sans aplat avec le pouce, les sections en etiquettes, les
//  listes bornees, la salutation du jour dans la tete, les mots deja
//  traduits.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { css } from "../styles.js";

const DEBUT = "WORTLAUT 444 · LE COMPTE MITARBEITER";
const FIN = "/* ---- fin WORTLAUT 444 ---- */";
const iDebut = css.indexOf(DEBUT);
const iFin = css.indexOf(FIN);
// Le bloc commence a l ouverture du commentaire qui porte son titre.
const bloc = css.slice(css.lastIndexOf("/*", iDebut), iFin);
// Les regles seules, sans les commentaires (ils citent le propriétaire).
const regeln = bloc.replace(/\/\*[\s\S]*?\*\//g, "");
const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

describe("Wortlaut 444 · le compte Mitarbeiter redessine", () => {
  it("le bloc existe, une seule fois, apres LA FINITION et S10 quater", () => {
    expect(iDebut).toBeGreaterThan(0);
    expect(iFin).toBeGreaterThan(iDebut);
    expect(css.indexOf(DEBUT, iDebut + 1)).toBe(-1);
    expect(iDebut).toBeGreaterThan(css.indexOf("---- fin LA FINITION ----"));
    expect(iDebut).toBeGreaterThan(css.indexOf("---- fin S10 quater"));
  });

  it("jetons seulement : aucune couleur en dur, aucun !important, aucun 900", () => {
    expect(regeln).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(regeln).not.toMatch(/rgba?\(/);
    expect(regeln).not.toMatch(/hsla?\(/);
    expect(regeln).not.toMatch(/!important/);
    expect(regeln).not.toMatch(/font-weight:\s*(900|700|bold)/);
    expect(regeln).not.toMatch(/linear-gradient|radial-gradient/);
  });

  it("toute regle du bloc vit sous .maapp (le compte, pas la Dispo)", () => {
    const selecteurs = regeln.replace(/@media[^{]*\{/g, "").replace(/@keyframes[^{]*\{[^}]*\{[^}]*\}[^}]*\{[^}]*\}\s*\}/g, "")
      .match(/(^|\})\s*([^{}@]+)\{/g) || [];
    expect(selecteurs.length).toBeGreaterThan(20);
    for (const s of selecteurs) {
      const sel = s.replace(/^\}?\s*/, "").replace(/\{$/, "").trim();
      if (!sel) continue;
      for (const teil of sel.split(/,(?![^(]*\))/)) {
        expect(teil.trim(), sel).toMatch(/^\.maapp\b/);
      }
    }
  });

  it("le chiffre lourd tombe a la graisse forte sous le compte", () => {
    expect(regeln).toMatch(/\.maapp\{--fw-zahl:var\(--fw-stark\)\}/);
  });

  it("la barre du bas : pas d aplat sur l onglet choisi, un filet d or, le pouce", () => {
    expect(regeln).toMatch(/\.maapp \.tabbar button\.on\{[^}]*background:none/);
    expect(regeln).toMatch(/\.maapp \.tabbar button\.on::before\{[^}]*background:var\(--akzent\)/);
    expect(regeln).toMatch(/\.maapp \.tabbar button\{[^}]*min-height:calc\(var\(--tap\)/);
    expect(regeln).toMatch(/\.maapp \.tabbar button\.on::after\{display:none\}/);
  });

  it("les titres de section sont des etiquettes, plus des capitales lourdes", () => {
    expect(regeln).toMatch(/\.maapp \.sec-t\{[^}]*font-weight:var\(--fw-text\)[^}]*letter-spacing:\.12em/);
    expect(regeln).toMatch(/\.maapp \.sec-h::after\{display:none\}/);
  });

  it("le pouce : 44 px sous 621 px pour les gestes mesures sous 44", () => {
    const tel = regeln.match(/@media \(max-width:620px\)\{\s*\.maapp :is\([^)]*\)\{min-height:var\(--tap\)\}/);
    expect(tel, "regle du pouce absente").toBeTruthy();
    for (const k of [".linkbtn", ".soc", ".fs-btn", ".inp"]) expect(tel[0]).toContain(k);
  });

  it("les listes qui dependent des donnees sont bornees et defilent (442)", () => {
    const r = regeln.match(/\.maapp :is\(([^)]*)\)\{max-height:60vh;overflow-y:auto/);
    expect(r).toBeTruthy();
    for (const k of [".bubbles", ".antr-list", ".ma-mat-history"]) expect(r[1]).toContain(k);
  });

  it("le geste de reprise du materiel : plein a l encre, calme quand il attend", () => {
    expect(regeln).toMatch(/\.maapp \.ma-mat-return\{[^}]*background:var\(--tinte\)/);
    expect(regeln).toMatch(/\.maapp \.ma-mat-return:disabled\{[^}]*background:none/);
  });

  it("les micro-interactions suivent --tr-fix et s arretent sur demande (453)", () => {
    expect(regeln).toMatch(/transition:transform var\(--tr-fix\)/);
    expect(regeln).toMatch(/:active:not\(:disabled\)\{transform:scale\(\.97\)\}/);
    expect(regeln).toMatch(/@media \(prefers-reduced-motion:reduce\)/);
  });

  it("la tete salue selon l heure avec les mots deja traduits, ancre posee", () => {
    const i = APP.indexOf('data-anker="ma-gruss"');
    expect(i).toBeGreaterThan(0);
    const umfeld = APP.slice(i - 200, i + 300);
    for (const w of ["Schöne Nacht", "Guten Morgen", "Hallo", "Guten Tag", "Guten Abend"]) expect(umfeld).toContain('tt("' + w + '")');
    expect(APP).toContain('data-anker="ma-tabbar"');
    expect(APP).toContain('data-anker={"ma-tab-"+id}');
  });
});
