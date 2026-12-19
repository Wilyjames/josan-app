// VITESSE 4 · V2-MZ — interrupteur de BUILD perf:mz_schnell_1218 (VITE_PERF_MZ_SCHNELL_1218=an, AUS par défaut).
// « Mein digitaler Zwilling » (morceau tagesbericht) attendait geteilt-spaet (≈ 911 Ko gz) pendant le démarrage : AN, ce que
// la Hülle statique de tagesbericht/index.js partage va dans `geteilt-mz`, fermé, hors du boot. AUS : le découpage d'hier
// (prouvé aussi sur le build entier : dist identique octet pour octet, rapport MESURE-VITESSE4.md section MZ).
import { describe, it, expect, afterEach } from "vitest";
import { bootPlan, chunkPlan, MZ_WURZELN, MA_DAZU, MA_EIGEN, START_DAZU, HUELLE_DAZU } from "../../../scripts/lib/chunk-plan.mjs";

const R = "/w/src/";
const G = {
  [R + "main.jsx"]: { isEntry: true, importedIds: [R + "boot.js"], dynamicallyImportedIds: [R + "App.jsx"] },
  [R + "App.jsx"]: { importedIds: [], dynamicallyImportedIds: [R + "modules/tagesbericht/index.js", R + "andere/Schirm.jsx"], dynamicImporters: [R + "main.jsx"] },
  [R + "boot.js"]: { importedIds: [] },   // App.jsx (import() du boot) est dans la Hülle ; ses écrans à la demande non
  [R + "modules/tagesbericht/index.js"]: { importedIds: [R + "modules/tagesbericht/hooks.js", R + "modules/tagesbericht/nurHier.js", R + "boot.js", "/w/node_modules/react/index.js"], importers: [], dynamicImporters: [R + "App.jsx"] },
  [R + "modules/tagesbericht/hooks.js"]: { importedIds: [R + "lib/tief.js"], importers: [R + "modules/tagesbericht/index.js", R + "andere/Schirm.jsx"] },
  [R + "lib/tief.js"]: { importedIds: [], importers: [R + "modules/tagesbericht/hooks.js"] },
  [R + "modules/tagesbericht/nurHier.js"]: { importedIds: [], importers: [R + "modules/tagesbericht/index.js"] },
  [R + "andere/Schirm.jsx"]: { importedIds: [R + "modules/tagesbericht/hooks.js"], importers: [], dynamicImporters: [R + "App.jsx"] },
  "/w/node_modules/react/index.js": { importedIds: [], importers: [R + "modules/tagesbericht/index.js"] },
};
const ids = Object.keys(G); const info = (id) => G[id];
const env0 = process.env.VITE_PERF_MZ_SCHNELL_1218;
afterEach(() => { if (env0 === undefined) delete process.env.VITE_PERF_MZ_SCHNELL_1218; else process.env.VITE_PERF_MZ_SCHNELL_1218 = env0; });

describe("geteilt-mz · le plan", () => {
  it("la racine est l'entrée de Mein Zwilling", () => { expect(MZ_WURZELN).toEqual(["/src/modules/tagesbericht/index.js"]); });
  it("AUS (sans racine) : ensemble vide, le reste du plan identique", () => {
    const aus = bootPlan(ids, info, START_DAZU, HUELLE_DAZU, MA_DAZU, MA_EIGEN);
    const an = bootPlan(ids, info, START_DAZU, HUELLE_DAZU, MA_DAZU, MA_EIGEN, MZ_WURZELN);
    expect([...aus.mzGeteilt]).toEqual([]);
    for (const k of ["start", "huelle", "ma", "maGeteilt"]) expect([...an[k]].sort()).toEqual([...aus[k]].sort());
  });
  it("AN : le partagé de la Hülle (hooks.js) ET sa dépendance (tief.js) ; jamais le boot, node_modules, ni ce que seul MZ importe", () => {
    const an = bootPlan(ids, info, START_DAZU, HUELLE_DAZU, MA_DAZU, MA_EIGEN, MZ_WURZELN);
    expect([...an.mzGeteilt].sort()).toEqual([R + "lib/tief.js", R + "modules/tagesbericht/hooks.js"]);
  });
});

describe("geteilt-mz · les groupes", () => {
  const namen = () => chunkPlan().gruppen.map((g) => `${g.name}:${g.priority}`);
  it("AUS (variable absente ou ≠ « an ») : la liste d'hier, sans geteilt-mz", () => {
    delete process.env.VITE_PERF_MZ_SCHNELL_1218; const aus = namen();
    process.env.VITE_PERF_MZ_SCHNELL_1218 = "ja"; expect(namen()).toEqual(aus);
    expect(aus.some((n) => n.startsWith("geteilt-mz"))).toBe(false);
  });
  it("AN : geteilt-mz entre geteilt-ma (12) et geteilt-spaet (10)", () => {
    process.env.VITE_PERF_MZ_SCHNELL_1218 = "an"; const n = namen();
    expect(n).toContain("geteilt-mz:11");
    expect(n.indexOf("geteilt-ma:12")).toBeLessThan(n.indexOf("geteilt-mz:11"));
    expect(n.indexOf("geteilt-mz:11")).toBeLessThan(n.indexOf("geteilt-spaet:10"));
  });
});
