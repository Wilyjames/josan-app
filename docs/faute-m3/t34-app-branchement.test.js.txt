// T34 · banc du branchement (rouge sur la 33a, vert après la FAUTE appliquée par A).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
describe("T34 branchement App.jsx", () => {
  it("import statique + montage sous la Lage, avec la file du profil (menueWelt)", () => {
    expect(app).toContain('import CockpitMetier from "../modules/cockpitMetier/CockpitMetier.jsx";');
    const lage = app.slice(app.indexOf('<div data-anker="lage.tor">'), app.indexOf('<div data-anker="lage.tor">') + 6000);
    expect(lage).toMatch(/<CockpitMetier drole=\{drole\} kontoId=\{emLow\(props\.account\?\.email\)\|\|null\} welt=\{menueWelt\}/);
  });
});
