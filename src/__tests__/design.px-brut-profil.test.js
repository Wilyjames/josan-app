// M22 (MA-C1, 08.11) : la feuille du Profil ne porte plus aucun px brut — marges, rayons, tailles passent par les jetons
// --mx-px-N (déclarés UNE fois, en tête). Tolérés et documentés : les conditions @media / @container (une variable CSS
// n'y est pas permise) ; les commentaires. Mutant : un « gap:8px » glissé dans la feuille rend le banc ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PROFIL_STIL } from "../modules/ma-profil/profilStil.js";

export const pxBrut = (sheet) => sheet
  .replace(/\/\*[\s\S]*?\*\//g, "")                               // commentaires
  .replace(/@(?:media|container)\s*\([^)]*\)/g, "@cond")         // conditions de requête : px permis, documenté
  .replace(/--mx-px-[\w-]+:\s*[\d.]+px/g, "")                     // la déclaration des jetons
  .match(/(?<![\w-])\d*\.?\d+px/g) || [];

describe("Profil · 0 px brut", () => {
  it("profilStil.js : aucun px hors jetons, conditions et commentaires", () => {
    expect(pxBrut(PROFIL_STIL)).toEqual([]);
    expect(PROFIL_STIL).toMatch(/--mx-px-8:8px/);
  });
  it("mutant : un px brut glissé dans la feuille → ROUGE", () => {
    expect(pxBrut(PROFIL_STIL + ".maapp .mx-prof-ac{gap:8px}")).toEqual(["8px"]);
    expect(pxBrut(PROFIL_STIL.replace("var(--mx-px-6)", "6px"))).toEqual(["6px"]);
  });
  // JSX : plus aucun style en ligne qui fixe un jeton (couleur, marge, hauteur, largeur…) ni px brut (décision B, 08.11).
  const JSX = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ma-profil/ProfilMaquette.jsx"), "utf8");
  const stileInline = (src) => src.match(/style=\{\{[^}]*\}\}/g) || [];
  it("ProfilMaquette.jsx : 0 style en ligne, 0 px brut dans le JSX", () => {
    expect(stileInline(JSX)).toEqual([]);
    // toléré, documenté : la condition de requête de média (matchMedia) — une variable CSS n'y est pas permise
    expect(JSX.replace(/\(\s*(?:min|max)-[a-z-]+\s*:\s*\d+px\s*\)/g, "@cond").match(/(?<![\w-])\d*\.?\d+px/g) || []).toEqual([]);
  });
  it("mutant JSX : un style en ligne glissé → ROUGE", () => {
    expect(stileInline(JSX + '<div style={{height: "6px"}} />')).toHaveLength(1);
    expect(stileInline(JSX.replace('className="mx-prof-end"', 'style={{height: "6px"}}'))).toHaveLength(1);
  });
});
