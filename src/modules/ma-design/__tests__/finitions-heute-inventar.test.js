// ============================================================
//  08.11.2026 · FIX-HEUTE ④ — inventaire FINITIONS-PREMIUM (coord/uebergabe) n°10, 11, 23, 41.
//  Sondes au navigateur (Playwright, monde palette, Mo. 09.11) :
//   n°10 (1440) : lien Fahrgemeinschaft 24,4 px de haut, marge −12,2 → 0 px de flux, collé à la ligne d'avant ;
//        après : boîte --mx-ziel, contenu 263,9–283,5, ligne d'avant finie à 260 (le pas de 4 px des autres lignes) ;
//   n°11 (320) : colonne du titre « Dokumente » 47 px (« Do-ku-ment e ») → 182 px, la pastille passe dessous ;
//   n°23 (390) : colonne de frise 78,25 px, « abgeschlossen » gras 80,7 → 77,5 px : le mot reste entier ;
//   n°41 (390) : libellé de 135 px sous un chevron à 166–179 → libellé arrêté avant le chevron (passe à la ligne).
//  NON fait : n°43 (fondu sans « … ») — un fondu est un dégradé (mask-image) ; la coque n'en écrit aucun
//  (coque-ohne-verlauf ①) et la feuille est à son plafond (p0, 175) ; question à A. La coupe reste « … » (A 12:28Z).
//  n°12 : pastilles de la semaine dans la carte à 320 (16–40 / 280–304), cellule ≥ 44 tenue (mq2-woche-tage-44) — inchangé.
//  Mutant : chacune des quatre règles retirée → ROUGE (une assertion par règle).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const STIL = readFileSync(new URL("../../maHeute/stil.js", import.meta.url), "utf8");
const HEUTE = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
// toutes les règles de ce sélecteur exact, mises bout à bout
const regel = (css, sel) => { let r = "", i = -1; while ((i = css.indexOf(sel + "{", i + 1)) >= 0) r += css.slice(i, css.indexOf("}", i) + 1); return r; };

const pruefen = (css, stil, heute) => ({
  n10: /min-height:var\(--mx-ziel\);margin-block:calc\(\(1\.45em - var\(--mx-ziel\)\) \/ 2\)/.test(regel(css, ".maapp .mx-hero .mx-meta .mx-hm")),
  n11: css.includes("@media (max-width:359px){.maapp .mx-row:has(> .mx-cnt-w){flex-wrap:wrap}.maapp .mx-row > .mx-cnt-w{order:1;flex-basis:100%;")
    && heute.includes('(z.k === "dokumente" && z.dringend ? " mx-cnt-w" : "")'),
  n23: /\.maapp \.mc-frise\{container-type:inline-size\}/.test(stil)
    && /\.maapp \.mc-frise li\{[^}]*overflow-wrap:normal;[^}]*font-size:min\(var\(--mx-fs-11\), calc\(\(100cqi - 3 \* var\(--sp-1\)\) \/ 4 \/ 7\.4\)\)/.test(stil)
    && !/\.mc-frise li\{[^}]*anywhere/.test(stil),
  n41: /padding-right:calc\(var\(--mx-ic-xs\) \+ var\(--sp-1\)\)/.test(regel(css, ".maapp .mx-tkwk button small")),
});

describe("FIX-HEUTE ④ · inventaire 10, 11, 23, 41", () => {
  it("les quatre règles sont là", () => {
    expect(pruefen(MA_APP_CSS, STIL, HEUTE)).toEqual({ n10: true, n11: true, n23: true, n41: true });
  });
  it("mutants : chaque règle retirée rougit", () => {
    expect(pruefen(MA_APP_CSS.replace("min-height:var(--mx-ziel);margin-block:calc((1.45em", "margin-block:calc((1.45em"), STIL, HEUTE).n10).toBe(false);
    expect(pruefen(MA_APP_CSS, STIL, HEUTE.replace(' + (z.k === "dokumente" && z.dringend ? " mx-cnt-w" : "")', "")).n11).toBe(false);
    expect(pruefen(MA_APP_CSS, STIL.replace("overflow-wrap:normal;", "overflow-wrap:anywhere;"), HEUTE).n23).toBe(false);
    expect(pruefen(MA_APP_CSS.replace(";padding-right:calc(var(--mx-ic-xs) + var(--sp-1))}", "}"), STIL, HEUTE).n41).toBe(false);
  });
  it("le générateur porte les règles de ma-app.js (régénération sûre)", () => {
    const gen = readFileSync(new URL("../../../../scripts/maquette/palette-zu-modul.cjs", import.meta.url), "utf8");
    for (const t of ["min-height:var(--mx-ziel);margin-block:calc((1.45em - var(--mx-ziel)) / 2)", ".maapp .mx-row > .mx-cnt-w{order:1", "padding-right:calc(var(--mx-ic-xs) + var(--sp-1))"])
      expect(gen, t).toContain(t);
  });
});
