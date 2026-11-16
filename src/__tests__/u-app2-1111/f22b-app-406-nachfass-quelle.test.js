// A.u-app2 · F22b (A.q-f22b) — App.jsx:406 importe useNachfassRegarde à SA source (modules/audit/nachfassRegarde.js),
// plus par le ré-export de NachfassMarke.jsx : ce ré-export (react-refresh/only-export-components) pourra partir.
// Même ligne, rien d'inséré ; le banc t5a lit toujours l'import de NachfassMarke sur cette ligne.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const L = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
describe("A.u-app2 · F22b — App.jsx:406", () => {
  it("NachfassMarke par défaut, useNachfassRegarde depuis nachfassRegarde.js", () => {
    const z = L.find((l) => l.startsWith("import NachfassMarke"));
    expect(z).toMatch(/^import NachfassMarke from "\.\.\/modules\/audit\/components\/NachfassMarke\.jsx"; import \{ useNachfassRegarde \} from "\.\.\/modules\/audit\/nachfassRegarde\.js";/);
    expect(L.indexOf(z)).toBe(405);
  });
});
