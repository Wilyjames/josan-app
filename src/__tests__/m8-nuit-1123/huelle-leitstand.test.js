// ============================================================
//  M8.p6 · nuit 23.11.2026 · n°734 (A.l-perf C1c, a/l-perf-1111 @3fadf21efd, réécrit sur T6 bc5ec4aa54)
//  LE MODULE QUE LE DÉMARRAGE PRÉCHARGE DE LUI-MÊME DOIT ÊTRE DANS LA HÜLLE.
//
//  En prod, `perf:start_nach_laden` est « an » : après « utilisable », kraftstoffVorladen.js précharge
//  KraftstoffLeitstand.jsx. Hors de HUELLE_DAZU (scripts/lib/chunk-plan.mjs), son partagé reste dans
//  `geteilt-spaet` : ce préchargement tire tout geteilt-spaet (+ vendor), mesuré ≈ 400 Ko gz pour un écran de 34.
//  Interrupteur de BUILD `perf:huelle_leitstand_1123` (AUS par défaut) : PERF_HUELLE_LEITSTAND_1123=an au build.
//  AUS = la liste d'aujourd'hui, à l'identique (même découpage, mêmes morceaux).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const LEITSTAND = "/src/modules/kraftstoff/components/KraftstoffLeitstand.jsx";
const HEUTE = ["/src/lib/dokument/planFolger.js", "/src/modules/gemeinsam/ZentraleBand.jsx", "/src/modules/dispoteam/components/DispoTeamLeiste.jsx",
  "/src/modules/lohn/einstellungen/repository.js", "/src/modules/assistent/jaWartenTor.js"];   // Z4 23.12 : lu au démarrage par App.jsx, il tirait geteilt-spaet et geteilt-mz
const laden = async (wert) => {
  vi.resetModules();
  if (wert === undefined) vi.stubEnv("PERF_HUELLE_LEITSTAND_1123", ""); else vi.stubEnv("PERF_HUELLE_LEITSTAND_1123", wert);
  return import("../../../scripts/lib/chunk-plan.mjs");
};
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

// Graphe à la forme de l'app : le Leitstand partage un module avec un écran sur geste.
const G = {
  "/src/main.jsx": { isEntry: true, importedIds: [], dynamicallyImportedIds: ["/src/legacy/App.jsx"] },
  "/src/legacy/App.jsx": { importedIds: [], dynamicallyImportedIds: [LEITSTAND, "/src/screens/AufGeste.jsx"] },
  [LEITSTAND]: { importedIds: ["/src/lib/partage.js"], dynamicallyImportedIds: [] },
  "/src/screens/AufGeste.jsx": { importedIds: ["/src/lib/partage.js"], dynamicallyImportedIds: [] },
  "/src/lib/partage.js": { importedIds: [], dynamicallyImportedIds: [] },
};

describe("n°734 · perf:huelle_leitstand_1123 — AN : le Leitstand préchargé est du démarrage", () => {
  it("HUELLE_DAZU nomme KraftstoffLeitstand.jsx", async () => {
    const m = await laden("an");
    expect(m.HUELLE_DAZU).toContain(LEITSTAND);
  });
  it("son partagé entre dans la Hülle (il ne tire plus geteilt-spaet)", async () => {
    const m = await laden("an");
    const { huelle } = m.bootPlan(Object.keys(G), (id) => G[id]);
    expect(huelle.has(LEITSTAND)).toBe(true);
    expect(huelle.has("/src/lib/partage.js")).toBe(true);
  });
});

describe("n°734 · AUS : la liste d'aujourd'hui", () => {
  for (const w of [undefined, "aus", "ein", "true"]) {
    it(`PERF_HUELLE_LEITSTAND_1123=${w === undefined ? "(absente)" : w} → HUELLE_DAZU inchangée`, async () => {
      const m = await laden(w);
      expect(m.HUELLE_DAZU).toEqual(HEUTE);
    });
  }
});
