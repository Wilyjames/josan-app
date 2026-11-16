// HOTFIX 11.11 (M1.c-material, DEMANDE …neb3) : le haut du module Material est monté SANS drole ; MaterialModulKopf prend
// drole = "" par défaut et le récapitulatif de la semaine met tous ses montants derrière mieteGeldSicht(drole) → montants
// cachés à TOUS les profils, y compris ceux qui ont le droit de les voir.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const APP = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");

describe("HOTFIX 11.11 · MaterialModulKopf reçoit le profil", () => {
  it("① la balise MaterialModulKopf d'App.jsx porte drole={drole} (et stammdaten)", () => {
    const tags = APP.match(/<MaterialModulKopf [^>]*\/>/g) || [];
    expect(tags.length).toBeGreaterThan(0);
    for (const t of tags) { expect(t).toContain("drole={drole}"); expect(t).toContain("stammdaten={data.stammdaten}"); }
  });
  it("② drole est bien dans la portée : la balise MaterialMiete voisine le passe déjà", () => {
    expect(APP).toMatch(/<MaterialMiete [^>]*drole=\{drole\}/);
  });
});
