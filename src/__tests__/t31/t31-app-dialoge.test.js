// T31 (M3.css37b, 13.11) — App.jsx : 4 fenêtres .modal se disent fenêtres (dialogA11y) ; 4 boutons « × » ont un nom.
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
  // Leistungsnachweis hochladen / Problem melden (MaPlan) : hors lot, le wagon MaPlan du 37 réécrit ce bloc ; à refaire après sa pose.
  it.each(["Fahrzeug anfragen"])("③ fenêtre « %s »", (name) => {
    eine(`<div className="modal" {...dialogA11y(tt("${name}"))}>`);
  });
  it("④ les 2 boutons m-x hors MaPlan portent « Schließen »", () => {
    for (const t of ['onClick={onClose}>{tt("×")}', "<button className=\"m-x\" aria-label={tt(\"Schließen\")} onClick={anfrageSchliessen}>"]) expect(eine(t)).toContain('aria-label={tt("Schließen")}');
  });
  // delP et del(i) : hors lot — épinglés mot pour mot par agenten-11-09-rezepte ⑫, konf2-S75 ④, konf2-S21 ③.
  it.each(["onClick={()=>del(l)}", "onClick={()=>delF(d)}"])("⑤ × « Entfernen » : %s", (t) => {
    expect(eine(t)).toContain('aria-label={tt("Entfernen")}');
  });
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : banc de garde retiré — « ⑥ le fichier garde son nombre de lignes » (App.jsx).
});
