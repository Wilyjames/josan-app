// ============================================================
//  I104b C2-LANGSAM-GETEILT (19.12.2026) — interrupteur de BUILD `perf:huelle_ohne_pont_1219` (scripts/lib/chunk-plan.mjs).
//  AUS (variable absente ou autre que « an ») : la Hülle d'avant, à l'identique. AN : la racine import() pont.js et sa
//  fermeture ne comptent plus dans la Hülle (donc plus dans `geteilt`, chargé au démarrage) — sauf ce que la Hülle
//  atteint AUSSI autrement. Graphe factice : aucun build, aucune lecture de src.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { bootPlan, chunkPlan, HUELLE_OHNE, HUELLE_OHNE_SCHALTER } from "../../../scripts/lib/chunk-plan.mjs";

const P = "/r/src/lib/vernetzung/";
const G = {
  "/r/src/main.jsx": { isEntry: true, importedIds: [P + "pontHoerer.js"], dynamicallyImportedIds: ["/r/src/legacy/App.jsx"] },
  [P + "pontHoerer.js"]: { importedIds: [], dynamicallyImportedIds: [P + "pont.js"] },
  [P + "pont.js"]: { importedIds: [P + "ereignis.js"] },
  [P + "ereignis.js"]: { importedIds: [P + "ausfuehren.js", "/r/src/lib/gemeinsam.js"] },
  [P + "ausfuehren.js"]: { importedIds: [] },
  "/r/src/legacy/App.jsx": { importedIds: ["/r/src/lib/gemeinsam.js"] },
  "/r/src/lib/gemeinsam.js": { importedIds: [] },
};
const ids = Object.keys(G); const info = (id) => G[id];
const ENV = "VITE_PERF_HUELLE_OHNE_PONT_1219";
const merk = process.env[ENV];
afterEach(() => { if (merk === undefined) delete process.env[ENV]; else process.env[ENV] = merk; });

// le plugin de chunkPlan calcule le plan à buildEnd : on lui donne le graphe factice
const planVon = () => { const c = chunkPlan(); const p = [].concat(c.plugin)[0]; p.buildEnd.call({ getModuleIds: () => ids, getModuleInfo: info }); return c.plan(); };

describe("I104b · perf:huelle_ohne_pont_1219", () => {
  it("la clé et la liste sont nommées (pont.js seul)", () => {
    expect(HUELLE_OHNE_SCHALTER).toBe("perf:huelle_ohne_pont_1219");
    expect(HUELLE_OHNE).toEqual(["/src/lib/vernetzung/pont.js"]);
  });
  it("bootPlan sans 8e argument = Hülle d'avant (pont, ereignis, ausfuehren dedans)", () => {
    const { huelle } = bootPlan(ids, info);
    for (const m of ["pont.js", "ereignis.js", "ausfuehren.js"]) expect(huelle.has(P + m)).toBe(true);
  });
  it("bootPlan avec HUELLE_OHNE : la fermeture de pont sort ; ce que la Hülle atteint autrement reste", () => {
    const { huelle, start } = bootPlan(ids, info, undefined, undefined, undefined, undefined, [], HUELLE_OHNE);   // I130d : 7e = mzWurzeln (VITESSE 4, 1629017257), 8e = huelleOhne
    for (const m of ["pont.js", "ereignis.js", "ausfuehren.js"]) expect(huelle.has(P + m)).toBe(false);
    expect(huelle.has("/r/src/lib/gemeinsam.js")).toBe(true);
    expect(huelle.has("/r/src/legacy/App.jsx")).toBe(true);
    expect(start.has(P + "pontHoerer.js")).toBe(true);
  });
  for (const v of [undefined, "aus", "ein", "true", "AN"]) it(`AUS (${String(v)}) : chunkPlan garde la Hülle d'avant`, () => {
    if (v === undefined) delete process.env[ENV]; else process.env[ENV] = v;
    const avant = bootPlan(ids, info).huelle;
    expect([...planVon().huelle].sort()).toEqual([...avant].sort());
  });
  it("AN (« an » seul) : chunkPlan sort pont.js et sa fermeture de la Hülle", () => {
    process.env[ENV] = "an";
    const h = planVon().huelle;
    expect(h.has(P + "pont.js")).toBe(false);
    expect(h.has(P + "ereignis.js")).toBe(false);
    expect(h.has("/r/src/lib/gemeinsam.js")).toBe(true);
  });
});
