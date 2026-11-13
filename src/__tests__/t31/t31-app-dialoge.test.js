// T31 (M3.css37b, 13.11) — App.jsx : 6 fenêtres .modal se disent fenêtres (dialogA11y) ; 8 boutons « × » ont un nom.
// Banc de source (App.jsx ne s'importe pas seul) : rouge sans le patch, vert avec. Remplacement seul (22520 lignes).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const L = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const eine = (t) => { const z = L.filter((l) => l.includes(t)); expect(z.length, t).toBe(1); return z[0]; };
describe("T31 · App.jsx : fenêtres et boutons ×", () => {
  it("① dialogA11y est importé de lib/dialogFokus.js", () => {
    expect(L.some((l) => /import \{ dialogA11y \} from "\.\.\/lib\/dialogFokus\.js";/.test(l))).toBe(true);
  });
  it.each([
    ["data-anker=\"plan.import-vorschau\"", "Import-Vorschau"],
    ["data-anker=\"kette.fenster\"", "Ersatzkette"],
    ["data-anker=\"plan.schicht-detail\"", "Schicht-Details"],
  ])("② fenêtre %s → %s", (anker, name) => {
    const i = L.findIndex((l) => l.includes(anker));
    expect(L[i + 1]).toContain(`<div className="modal modal-weit" {...dialogA11y(tt("${name}"))}>`);
  });
  it.each(["Fahrzeug anfragen", "Leistungsnachweis hochladen", "Problem melden"])("③ fenêtre « %s »", (name) => {
    eine(`<div className="modal" {...dialogA11y(tt("${name}"))}>`);
  });
  it("④ les 4 boutons m-x de App.jsx portent « Schließen »", () => {
    const x = L.filter((l) => l.includes('className="m-x"'));
    expect(x.length).toBe(4);
    for (const l of x) expect(l).toContain('aria-label={tt("Schließen")}');
  });
  it.each(["onClick={()=>delP(bi,pi,d)}", "onClick={()=>del(l)}", "onClick={()=>del(i)}", "onClick={()=>delF(d)}"])("⑤ × « Entfernen » : %s", (t) => {
    expect(eine(t)).toContain('aria-label={tt("Entfernen")}');
  });
  it("⑥ le fichier garde son nombre de lignes", () => { expect(L.length).toBe(22521); });
});
