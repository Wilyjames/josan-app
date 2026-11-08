// ============================================================
//  08.11.2026 · FIX-HEUTE (recette APRÈS-A, A 17:20Z) — le bouton Menü (ma-kopf-menu, .mx-avb) faisait 40 × 44 au toucher.
//  Sa BOÎTE prend --mx-ziel × --mx-ziel ; l'avatar (40) reste centré au même endroit (marge −2 de chaque côté).
//  Sonde (390 et 320) : bouton 44 × 44, avatar 330–370 / 260–300, cloche inchangée (274 / 204).
//  Mutant : la largeur remise à l'avatar → ROUGE. Réglé dans le générateur (régénération sûre).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const REGEL = ".maapp .mx-avb{padding:0;background:none;border:0;border-radius:999px;cursor:pointer;display:inline-grid;place-items:center;flex:none;width:var(--mx-ziel);height:var(--mx-ziel);margin-inline:calc((var(--sp-6) + var(--sp-2) - var(--mx-ziel)) / 2)}";
const ok = (css) => /\.maapp \.mx-avb\{[^}]*width:var\(--mx-ziel\);height:var\(--mx-ziel\)/.test(css);

describe("Menü-Knopf : 44 × 44 au toucher", () => {
  it("la boîte prend la cible, l'avatar ne bouge pas", () => {
    expect(MA_APP_CSS).toContain(REGEL);
    expect(ok(MA_APP_CSS)).toBe(true);
    expect(ok(MA_APP_CSS.replace("width:var(--mx-ziel);height:var(--mx-ziel);margin-inline", "margin-inline"))).toBe(false);   // mutant
  });
  it("le générateur la porte", () => {
    expect(readFileSync(new URL("../../../../scripts/maquette/palette-zu-modul.cjs", import.meta.url), "utf8")).toContain(JSON.stringify(REGEL));
  });
});
