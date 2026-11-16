// FIX-TANK · décision A (16:39Z) — l'assistant KraftstoffAnfrage (feuille palette « Neue Anfrage », n°9) passe au jeu d'icônes palette :
// 📍 pin · 🗺 / 📏 route · ✎ pen · 🔍 search · ⚠ / ⛔ warn · ✅ check · 🚗 / 🚐 car · ⭐ spark · 💡 info · 📎 clip · ⛽ tank · ↩ back,
// toutes par KfIc (IC de ma-design/icons.jsx, --mx-ic-m). Restent les glyphes typographiques ✓ / ✕ / → / ⇄, que la palette emploie.
// Aucun banc existant n'exigeait l'emoji littéral (37 fichiers lisant l'assistant, verts sans retouche).
// Mutants : un emoji remis (⛽, ⭐) → ROUGE ; une icône inconnue du jeu palette → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { IC } from "../../modules/ma-design/icons.jsx";
const Q = readFileSync(fileURLToPath(new URL("../../modules/kraftstoff/components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");
const code = (q) => q.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/\s\/\/ .*$/, "")).join("\n");   // commentaires de bloc, puis de ligne
const PIKTO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2B50}\u{2705}\u{270E}]/u;
const namen = (q) => [...q.matchAll(/<KfIc n="([a-z]+)"/g)].map((m) => m[1]).concat([...q.matchAll(/\["(?:auto|bus)", "([a-z]+)",/g)].map((m) => m[1]));
const gut = (q) => !PIKTO.test(code(q)) && namen(q).length >= 22 && namen(q).every((n) => typeof IC[n] === "string" && IC[n].length > 0);

describe("KraftstoffAnfrage · icônes palette", () => {
  it("aucun emoji pictographique dans le code ; chaque icône existe dans le jeu palette", () => {
    expect(PIKTO.test(code(Q)), code(Q).split("\n").filter((l) => PIKTO.test(l)).join("\n")).toBe(false);
    expect(gut(Q)).toBe(true);
  });
  it("Mutant : ⛽ remis sur « Anfrage senden » → ROUGE", () => {
    const m = Q.replace('<><KfIc n="tank" />{tt("Anfrage senden")}</>', '"⛽ " + tt("Anfrage senden")');
    expect(m).not.toBe(Q); expect(gut(m)).toBe(false);
  });
  it("Mutant : ⭐ remis devant « Besonderheit » → ROUGE", () => {
    const m = Q.replace('<><KfIc n="spark" />{tt("Besonderheit")}</>', '"⭐ " + tt("Besonderheit")');
    expect(m).not.toBe(Q); expect(gut(m)).toBe(false);
  });
  it("Mutant : une icône inconnue du jeu palette → ROUGE", () => {
    const m = Q.replace('<KfIc n="clip" />{d.name}', '<KfIc n="trombone" />{d.name}');
    expect(m).not.toBe(Q); expect(gut(m)).toBe(false);
  });
});
