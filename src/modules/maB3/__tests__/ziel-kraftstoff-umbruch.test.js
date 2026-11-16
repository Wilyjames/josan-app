// APRÈS-A · 08.11 — le lien « Kraftstoff » de Tank (b[role=button] dans .mx-lead) ne se coupe jamais : à 360 px il se
// coupait sur deux lignes, et sa zone de clic ::after (M20, ziel-kraftstoff.test.js) se calait sur une boîte disloquée
// de 287 × 35. Mesure au navigateur : scripts/recette/tank-kraftstoff-banc.mjs (320/360/390/414, tactile).
// Contre-épreuve : la même vérification sur un CSS sans `white-space:nowrap` (mutant) doit être ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const B3_CSS = readFileSync(fileURLToPath(new URL("../ma-b3.css", import.meta.url)), "utf8");

const ok = (css) => /\.maapp \.mx-lead b\[role=button\]\{[^}]*white-space:nowrap[^}]*\}/.test(css);

describe("Kraftstoff-Link : insécable (zone de clic d'un seul tenant)", () => {
  it("la règle du lien porte white-space:nowrap", () => {
    expect(ok(B3_CSS)).toBe(true);
  });
  it("mutant : sans nowrap, ROUGE", () => {
    expect(ok(B3_CSS.replace(/(\.mx-lead b\[role=button\]\{[^}]*);white-space:nowrap/, "$1"))).toBe(false);
  });
});
