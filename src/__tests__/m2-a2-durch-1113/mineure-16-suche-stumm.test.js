// M2.a2-durch (13.11) — FAUTE-A2-partiels-16 (mineure) : une source de
// recherche qui casse s'affichait « Keine Treffer » ; un clic qui casse
// n'ouvrait rien sans rien dire. Règle §3.1 : « ok:false ≠ rien ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { modulSuchen } from "../../modules/gemeinsam/modulSuche.js";

const gut = { id: "a", titel: "Alpha", lesen: () => [{ n: "Baustelle Nord" }], felder: (o) => [o.n], zeile: (o) => ({ titel: o.n }), schluessel: (o) => o.n };
const kaputt = { id: "b", titel: "Beta", lesen: () => { throw new Error("weg"); }, felder: () => [] };

describe("FAUTE-A2-partiels-16 · la source muette est nommée", () => {
  it("une source qui casse est rendue dans `stumm`, les autres cherchent", () => {
    const g = modulSuchen([gut, kaputt], "nord");
    expect(g.map((x) => x.id)).toEqual(["a"]);
    expect(g.stumm).toEqual([{ id: "b", titel: "Beta" }]);
  });
  it("le contrat du tableau ne bouge pas (stumm hors des index)", () => {
    expect(Object.keys(modulSuchen([gut], "nord"))).toEqual(["0"]);
    expect(modulSuchen([gut], "nord").stumm).toEqual([]);
  });
  it("l'écran le dit, et dit le clic raté", () => {
    const J = readFileSync(new URL("../../modules/gemeinsam/ModulSuche.jsx", import.meta.url), "utf8");
    expect(J).toContain('tt("nicht durchsucht")');
    expect(J).toContain('setOeffnenFehler(`${tt("Konnte nicht geöffnet werden")}');
    expect(J).toContain('data-anker="msuche-oeffnen-fehler"');
  });
});
