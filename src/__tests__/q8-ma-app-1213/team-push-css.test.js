// ============================================================
//  J2 · 13.12.2026 (Z1, point e) — LA PUCE « Benachrichtigungen aus » (Team) N'EST PLUS COUPÉE.
//  À 390 px, la marge laissée au bouton flottant (styles/mobilA.js:73) ne laissait que 94 px au texte (150 requis) :
//  « Benachrichtigunge… ». Désormais le bandeau peut passer à la ligne : le texte garde sa largeur entière, les
//  boutons (Einschalten, ✕) descendent à droite quand la ligne est trop courte ; au bureau (1440, 2560) rien ne bouge.
//  Mesuré dans le navigateur (scène browser/team-push.html, VRAI TeamChats + vraie feuille) : 390 / 1440 / 2560,
//  clair et sombre, scrollWidth = clientWidth. Ici : la règle, pesée sur la feuille.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync(new URL("../../modules/maTeamB1/team-b1.css", import.meta.url), "utf8");
const regel = (sel) => { const i = CSS.indexOf(sel + "{"); expect(i, sel).toBeGreaterThanOrEqual(0); return CSS.slice(i, CSS.indexOf("}", i) + 1); };

describe("Team · la puce Benachrichtigungen ne coupe plus son texte", () => {
  it("le titre ne porte plus d'ellipse ni de coupure", () => {
    const b = regel(".maapp .mx-team-push b");
    expect(b).not.toMatch(/text-overflow:ellipsis|overflow:hidden/);
    expect(b).toContain("white-space:nowrap");
  });
  it("le bandeau passe à la ligne au lieu de rogner ; le texte ne descend jamais sous sa largeur", () => {
    expect(regel(".maapp .mx-team-push")).toContain("flex-wrap:wrap");
    expect(regel(".maapp .mx-team-push .mx-tx")).toContain("min-width:auto");
    expect(regel(".maapp .mx-team-push .mx-btn")).toContain("margin-inline-start:auto");
  });
});
