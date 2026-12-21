// T41 · J1 (T31), part MaPlan.jsx (M1.a2-ma, seul écrivain de MaPlan.jsx) — les 2 fenêtres de MaPlan
// (« Leistungsnachweis hochladen », « Problem melden ») se disent fenêtres (dialogA11y, {} sous ui:barrierefrei AUS)
// et leurs boutons « × » ont un nom. Source : m3/t31-39-1113 @07c4e581ac. Remplacements seuls (789 lignes).
// Banc de source, comme t31-app-dialoge (qui laisse MaPlan « à refaire après sa pose ») : rouge sans le patch, vert avec.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const L = readFileSync(new URL("../MaPlan.jsx", import.meta.url), "utf8").split("\n");
const eine = (t) => { const z = L.filter((l) => l.includes(t)); expect(z.length, t).toBe(1); return z[0]; };
describe("J1 · MaPlan.jsx : fenêtres et boutons ×", () => {
  it("① dialogA11y est importé de lib/dialogFokus.js", () => {
    expect(L.some((l) => /import \{ dialogA11y \} from "\.\.\/\.\.\/lib\/dialogFokus\.js";/.test(l))).toBe(true);
  });
  it.each(["Leistungsnachweis hochladen", "Problem melden"])("② fenêtre « %s »", (name) => {
    eine(`<div className="modal" {...dialogA11y(tt("${name}"))}>`);
  });
  it.each(["onClick={()=>setLnForm(null)}>{tt(\"×\")}", "onClick={()=>setProb(null)}>{tt(\"×\")}"])("③ × « Schließen » : %s", (t) => {
    expect(eine(t)).toContain('aria-label={tt("Schließen")}');
  });
  it("④ le fichier garde son nombre de lignes", () => { expect(L.length).toBe(790); });
});
