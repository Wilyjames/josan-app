// 08.11.2026 · LAUF 4 · B2 — réserve de train (B, x2lz) : aucune couleur en dur dans les dossiers
// Team MA de cette branche (maTeamB1 remis à la tête de B1-r3, maTeamB2). Jetons MA seuls (M2).
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
function dateien(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    // Hors champ : les bancs et les outils de mesure (werkzeug/ : ex. le « #000 » qui remet à zéro un
    // canvas pour lire une couleur) — rien de ce qui s'y trouve n'est peint à l'écran.
    if (statSync(p).isDirectory()) return n === "__tests__" || n === "werkzeug" ? [] : dateien(p);
    return /\.(css|js|jsx|json|cjs|mjs)$/.test(n) ? [p] : [];
  });
}
export function hexFunde(dir) {
  return dateien(dir).flatMap((p) => (readFileSync(p, "utf8").match(HEX) || []).map((h) => p.slice(WURZEL.length + 1) + " " + h));
}

describe("Team MA : 0 hex", () => {
  it("le détecteur voit un hex", () => {
    expect("a{color:#a854b5}".match(HEX)).toEqual(["#a854b5"]);
  });
  for (const d of ["maTeamB1", "maTeamB2"]) {
    it(`src/modules/${d} : aucune couleur en dur`, () => {
      expect(hexFunde(join(WURZEL, d))).toEqual([]);
    });
  }
});
