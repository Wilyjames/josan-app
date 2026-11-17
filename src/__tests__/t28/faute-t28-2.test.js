// FAUTE T28-2 (M3.t28, 12.11) — App.jsx : 4 états vides dérivés du plan disaient « rien » quand la lecture du plan tombait.
// Banc de source (App.jsx ne s'importe pas seul) : rouge sans le patch, vert avec. À poser en src/__tests__/t28/faute-t28-2.test.js.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle, appAllein } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)
const L = quelle().split("\n");
describe("FAUTE T28-2 · Empty suit ui:fehlerzustand", () => {
  it("① Empty ne lit `schalterQuelle` que sous l'interrupteur (AUS : comme avant)", () => {
    const e = L.find((l) => l.startsWith("function Empty("));
    expect(e).toMatch(/schalterQuelle&&fehlerzustandAn\(\)\?schalterQuelle:null/);
    expect(L[34]).toMatch(/import \{ fehlerzustandAn \} from "\.\.\/modules\/gemeinsam\/FehlerZustand\.jsx";/);
  });
  it("② les 4 états vides du plan portent leur source", () => {
    for (const t of ["Noch keine Baustelle — oben", "Keine Einsätze.\")}</Empty>", "Keine Einsätze in dieser Woche.", "Diese Woche hast du keine Einsätze"]) {
      const z = L.find((l) => l.includes(t));
      expect(z, t).toMatch(/<Empty schalterQuelle="plan:week:\*">\{tt\("[^"]*$|<Empty schalterQuelle="plan:week:\*">/);
    }
  });
  it("③ le fichier garde son nombre de lignes", () => { expect(appAllein().split("\n").length).toBe(22521); });   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
});
