// ============================================================
//  08.11.2026 · MA-DESIGN M17 (A 10:31Z) — la fin de page au téléphone : la coque ne réserve qu'un jeton (--sp-6)
//  au-dessus de la barre, sur TOUS les onglets (pas seulement ceux en .mx-page) — la palette finit ≈ 34 px au-dessus.
//  Seul l'onglet qui porte le bouton flottant du chat (.chat-fab) garde la réserve de maPremium.
//  Mesure (390 × 844, bas de page) : Tank 120 → 32 ; Heute / Stunden 32 ; Team 134 (chat-fab) inchangé.
//  Mutant tué : la règle sans :not(:has(.chat-fab)) (le bouton couvrirait la dernière ligne de Team).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const premium = readFileSync(new URL("../../../styles/maPremium.js", import.meta.url), "utf8");
const spez = (sel) => { const s = sel.replace(/:not\(([^()]*(?:\([^()]*\))?[^()]*)\)/g, " $1 ").replace(/:has\(([^()]*)\)/g, " $1 ");
  return [(s.match(/#[\w-]+/g) || []).length, (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!not|has)[\w-]+/g) || []).length]; };

describe("M17 · réserve de fin de page au téléphone", () => {
  const REGEL = ".maapp:has(> .mx-tabbar) .macontent.macontent.macontent:not(:has(.chat-fab)){padding-bottom:var(--sp-6)}";
  it("① la coque pose --sp-6 sur tous les onglets sans bouton flottant", () => {
    expect(css).toContain(REGEL);
  });
  it("② elle l'emporte sur les 120 px de maPremium (spécificité), sans !important", () => {
    // maPremium.js:22 — const S = ".macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan])", padding-bottom 120 px
    const m = /const S = "([^"]+)"/.exec(premium);
    expect(m && m[1]).toContain(":not([data-ma-tab=heute])");
    expect(premium).toMatch(/120px/);
    const a = spez(REGEL.slice(0, REGEL.indexOf("{"))), b = spez(m[1]);
    expect(a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])).toBe(true);
    expect(REGEL).not.toContain("!important");
  });
  it("③ mutant : sans :not(:has(.chat-fab)), Team perdrait sa réserve", () => {
    expect(REGEL).toContain(":not(:has(.chat-fab))");
  });
});
