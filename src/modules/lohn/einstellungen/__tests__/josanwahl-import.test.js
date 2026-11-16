// ============================================================
//  T43 · LohnEinstellungen — JosanWahl doit être IMPORTÉ dans du code, pas dans un commentaire (M5, 16.11.2026).
//  Défaut vu par la revue (paiea39-r) sur 7ffeb118dc : l'import collé après « // » à la l.14 était avalé
//  par le commentaire ; sous lohn:einstellungen = "ein", l'écran levait ReferenceError. Même famille que les imports LV du 42.
//  Le banc retire les commentaires de chaque ligne, puis exige : chaque balise de composant utilisée a son import.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../LohnEinstellungen.jsx", import.meta.url), "utf8");
// commentaires retirés : bloc /* … */ puis « // … » jusqu'en fin de ligne (hors « :// » des URL)
const CODE = SRC.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/(^|[^:])\/\/.*$/, "$1")).join("\n");

describe("LohnEinstellungen · imports réels", () => {
  it("JosanWahl est utilisé ET importé dans le code", () => {
    expect(CODE).toMatch(/<JosanWahl\b/);
    expect(CODE).toMatch(/import\s+JosanWahl\s+from\s+"\.\.\/\.\.\/gemeinsam\/JosanWahl\.jsx"/);
  });
  it("plus aucun <select> natif (clause 459)", () => {
    expect(CODE).not.toMatch(/<select\b/);
  });
  it("chaque composant en majuscule utilisé dans le JSX est importé ou défini", () => {
    const utilises = new Set([...CODE.matchAll(/<([A-Z][A-Za-z0-9]*)\b/g)].map((m) => m[1]));
    for (const n of utilises) {
      const connu = new RegExp(`import\\s+(?:${n}\\b|\\{[^}]*\\b${n}\\b[^}]*\\})|(?:function|const|let)\\s+${n}\\b`).test(CODE);
      expect(connu, n).toBe(true);
    }
  });
});
