// T34 · banc du branchement (rouge sur la 33a, vert après la FAUTE appliquée par A).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
describe("T34 branchement App.jsx", () => {
  it("import statique + montage sous la Lage, avec la file du profil (menueWelt)", () => {
    expect(app).toContain('import CockpitMetier from "../modules/cockpitMetier/CockpitMetier.jsx";');
    // 23.12 (S5-LAGE) : la Lage se rend en une ou deux parties, son ancre dit laquelle ; le Cockpit reste sous elle, partout sauf dans la partie du haut.
    const debut = app.indexOf('<div data-anker={teil==="rest"?"lage.tor-rest":"lage.tor"}>');
    expect(debut).toBeGreaterThan(-1);
    const lage = app.slice(debut, debut + 6000);
    expect(lage).toMatch(/\{teil!=="oben"&&<CockpitMetier drole=\{drole\} kontoId=\{emLow\(props\.account\?\.email\)\|\|null\} welt=\{menueWelt\}/);
  });
});
