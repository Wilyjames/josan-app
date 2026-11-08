// ============================================================
//  AUD-D17-007 (04.11.2026) — HEURES, KM, LITRES, NOTES ET € AU FORMAT de-DE.
//  Constat (g4) : « 8.0 h », « 7.5 h », « 16.5 h » (point décimal) dans les vues
//  Finanzen / Baustelle ; même défaut pour km, litres, ★ et « 12.50 EUR ».
//  Banc de source : plus aucune décimale anglaise rendue à l'écran depuis App.jsx
//  (les exports CSV/DATEV, format machine, ne sont pas visés).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stunden } from "../lib/format.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

describe("AUD-D17-007 — décimales allemandes", () => {
  it("stunden() rend « 8,0 h »", () => {
    expect(stunden(8)).toBe("8,0 h");
    expect(stunden(16.5)).toBe("16,5 h");
  });
  it("App.jsx : aucune heure, km, litre ou montant EUR en décimale anglaise à l'écran", () => {
    const motifs = [
      /\.toFixed\(1\)\s*\}\s*h\b/, /\.toFixed\(1\)\+" h"/, /toFixed\(1\)\}h /, /\(r\.net\/60\)\.toFixed\(1\)/,
      /\.toFixed\(1\)\}?\s*km\b/, /\.toFixed\(1\)\}?\s*L\b/, /\.toFixed\(2\)\} EUR/, /★ \{\(\+noten\[[a-z]+\.id\]\)\.toFixed\(1\)\}/,
      /v=\{sum\.h\.toFixed\(1\)/, /<td className="r">\{o\.h\.toFixed\(1\)\}/,
    ];
    for (const m of motifs) expect(APP, String(m)).not.toMatch(m);
  });
});
