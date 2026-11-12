// HOTFIX 11.11 (le propriétaire, capture 14:33) : feuille Detail d'une Anfrage « abgelehnt » au téléphone — le pied n'a que
// « Nachrichten zum Tankbeleg » ; la grille R5 (1fr 1fr) le mettait dans une demi-colonne et le texte (nowrap) débordait.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const CSS = readFileSync(fileURLToPath(new URL("../../modules/maB3/ma-b3.css", import.meta.url)), "utf8");
const DETAIL = readFileSync(fileURLToPath(new URL("../../modules/maB3/TankBlattDetail.jsx", import.meta.url)), "utf8");

describe("HOTFIX 11.11 · pied de la feuille Tank Detail, bouton de chat seul", () => {
  it("① la feuille Detail rend « Beleg senden » seulement si un Beleg est ouvert : le chat peut être SEUL dans le pied", () => {
    expect(DETAIL).toMatch(/\{belegModus\(a\) && <button className="mx-btn gold" data-a="tkBeleg"/);
    expect(DETAIL).toMatch(/<div className="mx-sh-f">\s*<button className="mx-btn line" data-a="chatOpen"/);
  });
  it("② la grille R5 à deux colonnes reste (Konto : deux boutons côte à côte)", () => {
    expect(CSS).toContain('.maapp .mx-sh-f:has(>.mx-btn[data-a="chatOpen"]){display:grid;grid-template-columns:1fr 1fr}');
  });
  it("③ seul, le bouton de chat couvre les deux colonnes et peut passer à la ligne (plus de texte hors du bouton)", () => {
    const r = /\.maapp \.mx-sh-f>\.mx-btn\[data-a="chatOpen"\]:only-child\{([^}]*)\}/.exec(CSS);
    expect(r, "règle :only-child absente").not.toBeNull();
    expect(r[1]).toContain("grid-column:1/-1");
    expect(r[1]).toContain("white-space:normal");
    // la règle vient APRÈS le nowrap général pour l'emporter (même spécificité + pseudo-classe : elle gagne de toute façon)
    expect(CSS.indexOf(r[0])).toBeGreaterThan(CSS.indexOf('.maapp .mx-sh-f>.mx-btn[data-a="chatOpen"]{white-space:nowrap'));
  });
});
