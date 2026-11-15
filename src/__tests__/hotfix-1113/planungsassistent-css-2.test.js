// HOTFIX 2 · 13.11 (nav37 …bpl4, défauts vus sur @95a8ef68c4) — Planungsassistent : la bulle « J » ne couvre plus
// les dernières valeurs (bureau), et la ligne « Frei geworden » n'a plus de grand vide à 390. CSS seul, .dispo-plan.
// Rouge sans le correctif, vert avec.
import { describe, it, expect } from "vitest";
import { REFONTE_DISPO_CSS as css } from "../../styles/refonte/dispo.js";
describe("Hotfix 2 13.11 · Planungsassistent", () => {
  it("① RETIRÉ le 14.11 (décision M4 18:45Z, le propriétaire veut le panneau aussi mince que la référence) : le corps défilant ne garde plus de marge basse de 72 px", () => {
    expect(css).not.toContain(".dispo-plan .pa2-koerper{padding-bottom:72px}");
    expect(css).not.toMatch(/\.dispo-plan \.pa2-koerper\{[^}]*padding-bottom/);
  });
  it("② téléphone (≤ 430 px) : en colonne, la phrase de la ligne prend sa hauteur, pas 12ch", () => {
    expect(css).toMatch(/@media \(max-width:430px\)\{\s*\.dispo-plan \.pa2-zeile>\.pa2-was\{flex:0 0 auto;min-width:0\}\s*\}/);
  });
  it("③ le tiroir (< 621 px, Wortlaut 474) ne reçoit aucun dégagement de bureau : plus aucune règle de padding-bas sous un media ≥ 621 px pour .pa2-koerper", () => {
    expect(css).not.toMatch(/@media screen and \(min-width:621px\)\{\s*\.dispo-plan \.pa2-koerper\{padding-bottom/);
  });
});
