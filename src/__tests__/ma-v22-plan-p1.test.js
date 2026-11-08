// ma-v22-k4 k4-2 · Plan P1 : l'ordre v22 est une feuille injectée, réversible, sans App.jsx.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_PLAN_V22_CSS as CSS } from "../styles/maPlanV22.js";
import { stilEinsetzen } from "../lib/maPlanV22.js";

describe("MA-Plan v22 · P1 (ordre)", () => {
  it("tout est sous .maapp et sous 1100 px (la grille deux colonnes reste)", () => {
    expect(CSS.trim().startsWith("@media (max-width:1099px){")).toBe(true);
    const regles = CSS.split("\n").filter((l) => /^\s*\.maapp|^\s*\.maapp/.test(l) || l.trim().startsWith(".maapp"));
    expect(regles.length).toBeGreaterThan(8);
    expect(CSS.split("\n").filter((l) => /^\s+\./.test(l) && !l.trim().startsWith(".maapp")).length).toBe(0);
  });
  it("l'ordre : en-tête, bandeau, liste, puis Deine Woche (kopf, jours) et la carte nächste Schicht", () => {
    const o = (sel) => Number((CSS.match(new RegExp(sel.replace(/[.>]/g, "\\$&") + "\\{order:(\\d)")) || [])[1]);
    expect(o(">.ma-week")).toBe(0);
    expect(o(">.mwk>.mwk-aktion")).toBe(1);
    expect(o(">.mpl-haupt")).toBe(2);
    expect(o(">.mwk>.mwk-kopf")).toBe(3);
    expect(o(">.mwk>.mwk-tage")).toBe(4);
    expect(o(">.mpl-seite")).toBe(5);
  });
  it("rien n'est caché : aucun display:none ni visibility:hidden", () => {
    expect(CSS).not.toMatch(/display:\s*none|visibility:\s*hidden/);
  });
  it("la feuille se pose une fois, en dernier dans <head>", () => {
    const enfants = []; const doc = { head: { appendChild: (e) => enfants.push(e) }, getElementById: (id) => enfants.find((e) => e.id === id) || null,
      createElement: () => ({ id: "", textContent: "" }) };
    expect(stilEinsetzen(doc)).toBe(true); expect(stilEinsetzen(doc)).toBe(false);
    expect(enfants.length).toBe(1); expect(enfants[0].id).toBe("ma-plan-v22");
  });
  it("main.jsx l'importe (retirer cette ligne = l'ordre du 03.11)", () => {
    expect(readFileSync(new URL("../main.jsx", import.meta.url), "utf8")).toContain('import "./lib/maPlanV22.js"');
  });
  it("mutant : la règle du bandeau SOMBRE porte vraiment le fond --navy (une règle vidée doit faire rougir)", () => {
    const m = CSS.match(/\.mwk-aktion:has\(\.mwk-zeichen:is\(\.bestaetigen,\.geaendert\)\)\{([^}]*)\}/);
    expect(m, "règle du bandeau sombre introuvable").not.toBeNull();
    expect(m[1]).toContain("background:var(--navy)");
    expect(m[1]).toContain("box-shadow:var(--sh-2)");
  });
});
