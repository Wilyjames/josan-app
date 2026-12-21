// ============================================================
//  HOTFIX 13.11 · ÉCRAN DE CONNEXION — LE DÉBORDEMENT CACHÉ DE .jg-root (nav37b …1u7x : sw 384 pour 360,
//  1457 pour 1440). La lueur de fond (keyframes josanGlow : translate ±8 %, scale 1.15) est un calque absolu
//  inset:0 : en bougeant, elle sortait de la racine. Débordement caché (overflow hidden) mais compté, et
//  DÉFILABLE par le navigateur (focus d'un champ) : d'où un panneau qui peut se trouver poussé hors du bord.
//  Remède : la lueur vit dans un cadre absolu inset:0 overflow:hidden, qui ne déborde jamais lui-même.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");

describe("hotfix 13.11 — la lueur de l'écran de connexion reste dans son cadre", () => {
  it("le calque animé josanGlow est l'enfant d'un cadre absolu inset:0 overflow:hidden", () => {
    const i = SRC.indexOf('animation: "josanGlow');
    expect(i).toBeGreaterThan(0);
    const ligne = SRC.slice(SRC.lastIndexOf("\n", i) + 1, SRC.indexOf("\n", i));
    expect(ligne).toMatch(/<div className="jg-glow-rahmen" aria-hidden="true" style=\{\{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" \}\}><div style=\{\{[^}]*animation: "josanGlow/);
    expect(ligne).toMatch(/josanGlow 16s ease-in-out infinite" \}\} \/><\/div>/);
  });
  it("la lueur garde son mouvement (le remède cadre, il n'éteint rien)", () => {
    expect(SRC).toMatch(/@keyframes josanGlow \{ 0%\{transform:translate\(-8%,-6%\) scale\(1\)\} 50%\{transform:translate\(8%,6%\) scale\(1\.15\)\}/);
  });
});
