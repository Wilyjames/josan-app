// ============================================================
//  08.11.2026 · MA-DESIGN (A 08:33Z, point 3) — au bureau (≥ 1024 px), la barre est le menu de gauche : rien à réserver
//  en bas. Les 120 px de maPremium.js laissaient un vide sous le contenu (Stunden : 152 px sous la dernière carte, 32 après).
//  Mutant tué : la règle retirée, ou rendue moins spécifique que le sélecteur de maPremium (.macontent:not(…):not(…)).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

describe("Bureau · pas de vide sous le contenu", () => {
  it("① ≥ 1024 px : .macontent garde --sp-6, et 0 quand .mx-page porte déjà --sp-6", () => {
    const m = MA_APP_CSS.match(/@media \(min-width:1024px\)\{\.maapp \.macontent\.macontent\.macontent\{padding-bottom:var\(--sp-6\)\}\.maapp \.macontent\.macontent\.macontent:has\(\.mx-page\)\{padding-bottom:0\}\}/);
    expect(m).not.toBeNull();
  });
});
