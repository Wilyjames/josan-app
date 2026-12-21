// K-TROUS-FILS (19.12.2026) · le glob de seedPalette.js ne liste jamais un dossier « lohn ».
// Sous bank-wache, sans les deux motifs négatifs, la transformation du module liste src/modules/lohn/ : refus (crash du worker).
// Charger le module suffit donc à prouver le trou ; le banc vérifie aussi le texte des motifs (les deux formes : avec et sans « /** »).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { paletteAktiv, PALETTE_WELT } from "../seedPalette.js";

describe("seedPalette.js · glob sans dossier lohn", () => {
  it("le module se charge (la transformation du glob ne liste aucun dossier lohn)", () => {
    expect(typeof paletteAktiv).toBe("function");
    expect(PALETTE_WELT).toBe("palette");
  });
  it("le glob porte les deux motifs négatifs « *lohn*/** » ET « *lohn* » (toute casse)", () => {
    const t = readFileSync(new URL("../seedPalette.js", import.meta.url), "utf8");
    const g = t.match(/import\.meta\.glob\(\[(.*?)\]\)/);
    expect(g).not.toBeNull();
    expect(g[1]).toContain('"!../**/*[lL][oO][hH][nN]*/**"');
    expect(g[1]).toContain('"!../**/*[lL][oO][hH][nN]*"');
    expect(g[1]).toContain('"../**/seedPalette.*.js"');
  });
});
