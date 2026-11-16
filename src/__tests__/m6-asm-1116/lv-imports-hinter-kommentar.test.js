// ============================================================
//  M6.ASM-41-42 (16.11.2026) — un import placé après un commentaire `//`
//  sur la même ligne est avalé : le nom n'est jamais lié, l'appel lève
//  une ReferenceError à l'exécution.
//
//  LvLosePanel.jsx l.19 (`laufenderLosNachtragFrisch`, T51 W6) et
//  LvWaechter.jsx l.23 (`gesendetBereinigen`, T51 W6 + W4) : chaque
//  import doit être lié par du code, pas par un commentaire.
//  Lecture du source seule ; l'app n'est pas touchée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "../../modules/projekte");

// partie code d'une ligne : tout ce qui précède le premier `//` hors chaîne
function codeTeil(zeile) {
  let q = null;
  for (let i = 0; i < zeile.length; i++) {
    const c = zeile[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "/" && zeile[i + 1] === "/") return zeile.slice(0, i);
  }
  return zeile;
}

function importiertImCode(datei, name, quelle) {
  const src = readFileSync(join(ROOT, datei), "utf8");
  const re = new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*["']${quelle.replace(/[./]/g, "\\$&")}["']`);
  return src.split("\n").some((z) => re.test(codeTeil(z)));
}

describe("M6.ASM 1116 · les imports T51 W6 ne sont pas avalés par un commentaire", () => {
  it("① LvLosePanel lie laufenderLosNachtragFrisch par du code", () => {
    expect(importiertImCode("components/LvLosePanel.jsx", "laufenderLosNachtragFrisch", "../lvNachtragTuer.js")).toBe(true);
  });
  it("② LvWaechter lie gesendetBereinigen par du code", () => {
    expect(importiertImCode("components/LvWaechter.jsx", "gesendetBereinigen", "../lvGesendet.js")).toBe(true);
  });
  it("③ les deux noms sont bien utilisés dans le corps (le banc garde un vrai appel)", () => {
    const a = readFileSync(join(ROOT, "components/LvLosePanel.jsx"), "utf8");
    const b = readFileSync(join(ROOT, "components/LvWaechter.jsx"), "utf8");
    expect(a).toMatch(/await laufenderLosNachtragFrisch\(/);
    expect(b).toMatch(/gesendetBereinigen\(/);
  });
});
