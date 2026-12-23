// S1-FRAGEN (23.12.2026) : le catalogue des questions ne rend pas le démarrage plus lourd. Ce qu'il partage avec l'écran de Josan
// va dans `geteilt-josan`, jamais dans `geteilt` (chargé par tous) ; ce qu'un autre écran charge aussi reste où il était.
import { describe, it, expect } from "vitest";
import { josanEigen, chunkPlan, bootPlan, JOSAN_WURZEL, JOSAN_FRAGEN } from "../../../scripts/lib/chunk-plan.mjs";

const F = "/r/src/lib/assistent/wissen/fragen/index.js", Q = "/r/src/modules/assistent/wissen/fragen-quellen/ln.js", A = `/r${JOSAN_WURZEL}`;
const N = {
  "/r/src/main.jsx": { isEntry: true, importedIds: [], dynamicallyImportedIds: ["/r/src/App.jsx", A] },
  "/r/src/App.jsx": { importedIds: ["/r/src/lib/dates.js"], dynamicImporters: ["/r/src/main.jsx"] },
  [A]: { importedIds: ["/r/src/lib/dates.js", "/r/src/lib/assistent/grammatik.js", "/r/src/lib/spaet.js", "/r/node_modules/x/i.js"], dynamicallyImportedIds: [F], dynamicImporters: ["/r/src/main.jsx"] },
  [F]: { importedIds: ["/r/src/lib/assistent/grammatik.js", "/r/src/lib/dates.js"], dynamicImporters: [A] },
  [Q]: { importedIds: [], dynamicallyImportedIds: ["/r/src/modules/ln/repository.js"], dynamicImporters: [F] },
  "/r/src/lib/dates.js": { importedIds: [] }, "/r/src/lib/assistent/grammatik.js": { importedIds: [] }, "/r/src/lib/spaet.js": { importedIds: [] }, "/r/node_modules/x/i.js": { importedIds: [] },
  "/r/src/modules/ln/repository.js": { importedIds: [], dynamicImporters: [Q] },
  "/r/src/Schirm.jsx": { importedIds: ["/r/src/lib/spaet.js"], dynamicImporters: ["/r/src/App.jsx"] },
};
const ids = Object.keys(N), info = (id) => N[id];

describe("S1-FRAGEN · le découpage", () => {
  it("seul ce que l'écran de Josan et ses questions sont seuls à charger", () => {
    expect([...josanEigen(ids, info)]).toEqual(["/r/src/lib/assistent/grammatik.js"]);   // ni App (dates), ni un autre écran (spaet), ni node_modules, ni l'écran lui-même
    expect([...bootPlan(ids, info).josan]).toEqual(["/r/src/lib/assistent/grammatik.js"]);
    expect(josanEigen(["/r/src/main.jsx"], info).size).toBe(0);
  });
  it("le groupe vient après geteilt et demande un vrai partage ; les questions sont reconnues", () => {
    const g = chunkPlan().gruppen, i = (n) => g.findIndex((x) => x.name === n); expect(i("geteilt-josan")).toBe(i("geteilt") + 1); expect(g[i("geteilt-josan")].minShareCount).toBe(2);
    expect(JOSAN_FRAGEN.test(F) && JOSAN_FRAGEN.test(Q)).toBe(true); expect(JOSAN_FRAGEN.test("/r/src/lib/assistent/grammatik.js")).toBe(false);
  });
});
