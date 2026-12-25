// WORTLAUT 489 (08.10.2026) hatte einen gebogenen Bildschirm verlangt. Am 25.12.2026 sagt der Chef : « enlève l'effet cockpit, l'app est toujours penchée ».
// Seither : keine Schicht über der Seite, keine Dalle-Ecken, kein Schatten des Menüs auf der Seite, und der Verlauf des Menüs läuft gerade von oben nach unten.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8"), ohneWorte = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
describe("der Schirm ist gerade", () => {
  it("keine Schicht über der Seite und keine am Menü", () => {
    for (const p of ["src/styles.js", "src/styles/scrollFein.js", "src/styles/qualitaet.js"]) expect(ohneWorte(lies(p))).not.toMatch(/\.app-bg(?::has\([^)]*\))?::(?:after|before)\{|\.side::after\{/);
  });
  it("der Verlauf des Menüs ist nicht schräg", () => { const v = /SEITE_VERLAUF="linear-gradient\((\d+)deg/.exec(lies("src/styles/tokens.js")); expect(lies("src/styles/refonte/side.js")).not.toMatch(/160deg,#787C85/i); expect(v && v[1]).toBe("180"); });
});
