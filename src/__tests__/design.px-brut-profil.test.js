// M22 (MA-C1, 08.11, refait après ld59) : la feuille du Profil ne porte plus aucun px brut — marges, rayons, tailles passent par
// l'échelle de la maison (--sp-*, --r-*) ou calc() de ces jetons ; AUCUN jeton privé --mx-px-* (une façade « --mx-px-12:12px »
// n'est pas une échelle : le banc la REFUSE). Tolérés et documentés : 0px ; les conditions @media / @container (une variable CSS
// n'y est pas permise) ; les commentaires. Mutant : un « gap:8px » glissé dans la feuille rend le banc ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { PROFIL_STIL } from "../modules/ma-profil/profilStil.js";

export const pxBrut = (sheet) => sheet
  .replace(/\/\*[\s\S]*?\*\//g, "")                               // commentaires
  .replace(/@(?:media|container)\s*\([^)]*\)/g, "@cond")         // conditions de requête : px permis, documenté
  .match(/(?<![\w-])\d*\.?\d+px/g)?.filter((x) => x !== "0px") || [];   // toléré : 0px

export const fassade = (sheet) => /--mx-px-/.test(sheet);

describe("Profil · 0 px brut", () => {
  it("profilStil.js : aucun px hors jetons, conditions et commentaires", () => {
    expect(pxBrut(PROFIL_STIL)).toEqual([]);
    expect(fassade(PROFIL_STIL)).toBe(false);
    expect(PROFIL_STIL).toMatch(/var\(--sp-2\)/);
  });
  it("mutant : un px brut glissé dans la feuille → ROUGE", () => {
    expect(pxBrut(PROFIL_STIL + ".maapp .mx-prof-ac{gap:8px}")).toEqual(["8px"]);
    expect(pxBrut(PROFIL_STIL.replace("var(--r-m)", "14px"))).toEqual(["14px"]);
    expect(pxBrut(".maapp{--mx-px-12:12px}")).toEqual(["12px"]);            // la façade « jeton = valeur brute » reste vue
    expect(pxBrut(PROFIL_STIL.replace("0 0 0 calc(var(--sp-1)*.375) var(--linie)", "0 0 0 1px var(--linie)"))).toEqual(["1px"]);   // le trait 1px n'est plus toléré
    expect(fassade(".maapp{--mx-px-12:12px}" + PROFIL_STIL)).toBe(true);     // et le refus de --mx-px- la voit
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
