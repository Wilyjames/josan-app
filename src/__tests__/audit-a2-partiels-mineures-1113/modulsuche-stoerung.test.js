// FAUTE-A2-partiels-16 (audit 13.11, mineure) — une source de recherche qui casse n'est pas « Keine Treffer »,
// et un clic qui casse le dit. Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { modulSuchen } from "../../modules/gemeinsam/modulSuche.js";

const gut = { id: "a", titel: "Akten", lesen: () => [{ n: "Testakte" }], felder: (o) => [o.n], zeile: (o) => ({ titel: o.n }), schluessel: (o) => o.n };
const kaputt = { id: "b", titel: "Belege", lesen: () => { throw new Error("hors service"); }, felder: () => [] };

describe("FAUTE-A2-partiels-16 · recherche du module", () => {
  it("une source qui casse est nommée (gestoert), pas confondue avec « rien trouvé »", () => {
    const g = modulSuchen([kaputt], "test");
    expect(g.gestoert).toEqual(["Belege"]);
    expect(g).toEqual([]);
  });
  it("témoin : la forme lue ne change pas (gestoert n'est pas un élément), une source saine trouve", () => {
    const g = modulSuchen([gut, kaputt], "testakte");
    expect(g.length).toBe(1);
    expect(Object.keys(g)).toEqual(["0"]);
    expect(g.gestoert).toEqual(["Belege"]);
    expect(modulSuchen([gut], "testakte").gestoert).toEqual([]);
  });
  it("l'écran dit « Suche gestört » et un clic qui casse le dit (role=alert)", () => {
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/gemeinsam/ModulSuche.jsx"), "utf8");
    expect(d).toContain('gestoert.length ? tt("Suche gestört") : tt("Keine Treffer")');
    expect(d).toMatch(/catch \(err\) \{ console\.warn\("\[ModulSuche\] öffnen", err\); setOeffnenFehler\(/);
    expect(d).toContain('role="alert" data-anker="msuche-fehler"');
  });
});
