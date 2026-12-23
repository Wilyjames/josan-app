// T34 · banc du branchement (rouge sur la 33a, vert après la FAUTE appliquée par A).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
describe("T34 branchement App.jsx", () => {
  it("import statique + montage sous la Lage, avec la file du profil (menueWelt)", () => {
    expect(app).toContain('import CockpitMetier from "../modules/cockpitMetier/CockpitMetier.jsx";');
    // 80909030e0e (23.12.2026, ordre du Chef : la Lage en deux morceaux) : l'ancre est « lage.tor », ou « lage.tor-rest » pour le bas ; le Cockpit n'est pas dans le haut seul.
    const ANKER = '<div data-anker={teil==="rest"?"lage.tor-rest":"lage.tor"}>', i = app.indexOf(ANKER);
    expect(app.split(ANKER).length - 1).toBe(1);
    const lage = app.slice(i, i + 6000);
    expect(lage).toMatch(/\{teil!=="oben"&&<CockpitMetier drole=\{drole\} kontoId=\{emLow\(props\.account\?\.email\)\|\|null\} welt=\{menueWelt\}/);
  });
});
