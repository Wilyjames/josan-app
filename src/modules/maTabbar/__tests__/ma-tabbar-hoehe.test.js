// ============================================================
//  08.11.2026 · MA-DESIGN (relevé B1-r5, A 08:22Z) — --mx-tabbar-h = la barre réelle. Le jeton valait 83 px (8 + 49 + 26)
//  quand la barre était passée à 10 + 49 + 1 : J (.jd-knopf) et « Neue Nachricht » (.chat-fab) flottaient 23–34 px trop haut.
//  ① jeton = padding haut + bouton (49 px mesurés à 390 : 4 + icône 23 + 3 + libellé + 4) + padding bas, lus dans la feuille ;
//  ② personne ne réécrit la hauteur en dur : la réserve de fin de page lit le jeton.
//  Mutant tué : jeton remis à 83px (①) ; réserve remise à 84px (②).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const BOUTON_H = 49; // hauteur mesurée d'un onglet (Playwright, 390 px), contenu inchangé
const tabbarCss = readFileSync(new URL("../maquette-tabbar.css", import.meta.url), "utf8");

describe("MA · --mx-tabbar-h suit la barre", () => {
  it("① jeton = padding haut + onglet + padding bas de .mx-tabbar", () => {
    const css = typeof MA_APP_CSS === "string" ? MA_APP_CSS : String(MA_APP_CSS);
    const m = /\.maapp \.mx-tabbar\{[^}]*padding:(\d+)px max\(6px,env\(safe-area-inset-right\)\) max\((\d+)px,env\(safe-area-inset-bottom\)\)/.exec(css);
    expect(m, "padding de .mx-tabbar introuvable").toBeTruthy();
    const barre = Number(m[1]) + BOUTON_H + Number(m[2]);
    const jeton = Number((/\.maapp\{--mx-tabbar-h:(\d+)px\}/.exec(tabbarCss) || [])[1]);
    expect(jeton).toBe(barre);
  });
  it("② la réserve de fin de page et les boutons flottants lisent le jeton, aucune hauteur en dur", () => {
    expect(tabbarCss).toContain("padding-bottom:calc(var(--mx-tabbar-h) + env(safe-area-inset-bottom, 0px))");
    expect(tabbarCss).not.toMatch(/padding-bottom:calc\(8[34]px/);
    expect(tabbarCss).toContain(".jd-knopf{bottom:calc(var(--mx-tabbar-h)");
    // A (C.rel-cets y8d2) : « Neue Nachricht » (.chat-fab) lit le jeton aussi, jamais une hauteur de barre en dur.
    expect(tabbarCss).toContain(".chat-fab.chat-fab{bottom:calc(var(--mx-tabbar-h)");
    const css = typeof MA_APP_CSS === "string" ? MA_APP_CSS : String(MA_APP_CSS);
    for (const t of [tabbarCss, css]) expect(t).not.toMatch(/\.chat-fab[^{}]*\{[^}]*bottom:calc\(\d+px/);
  });
});
