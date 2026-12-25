// ============================================================
//  R3.5 · 28.10.2026 (perf login) — LES MORCEAUX DU BUILD SONT GROUPÉS.
//  Le découpage par défaut servait 134 morceaux avant le menu (Staging : menu
//  à 7–9 s). vite.config.js pose trois groupes (start / vendor / geteilt).
//   ① les trois groupes, dans l'ordre des priorités, avec les bons filtres ;
//   ② `chunkFehler.js` reconnaît l'échec sans dépendre d'un nom de fichier.
// ============================================================
import { describe, it, expect } from "vitest";
import config from "../../vite.config.js";
import { istVeralteterChunk } from "../lib/chunkFehler.js";

describe("R3.5 · groupes de morceaux", () => {
  // 30.10.2026 (K4-GPT-PERF-BUNDLE, #43 6517876057 P7) : six groupes. `start` ne lit plus le tag
  // `$initial` mais la même clôture calculée depuis le graphe (+ rechte.js) ; le comportement au
  // bundler est pinné par k4-chunk-plan.test.js. Ici : l'ordre et les filtres sans graphe.
  // 13.11.2026 (PR-ma-l-04, M2.s-secu37, OUI M2 requis) : geteilt-ma entre geteilt et geteilt-spaet — le partagé des
  // écrans MA, calculé depuis le graphe (scripts/lib/chunk-plan.mjs) ; sans graphe il est VIDE, comme geteilt.
  it("① vendor-start > stil > start > vendor (node_modules, ≥ 2) > geteilt (Hülle, ≥ 2) > geteilt-ma (graphe MA) > geteilt-spaet (src, ≥ 2)", () => {
    const g = config.build && config.build.rolldownOptions && config.build.rolldownOptions.output
      && config.build.rolldownOptions.output.codeSplitting && config.build.rolldownOptions.output.codeSplitting.groups;
    expect(Array.isArray(g)).toBe(true);
    expect(g.map((x) => x.name)).toEqual(["vendor-start", "stil", "start", "vendor", "geteilt", "geteilt-josan", "geteilt-faden", "geteilt-ma", "geteilt-ma-spaet", "faul-ville", "geteilt-spaet", "stadt-teile", "faul-loesen", "demodata", "faul-klein"]);   // 24.12.2026 (épingle RÉÉCRITE DÉCLARÉE, lot 5 de la plateforme « Smart + Wily ») : + « geteilt-faden », les marques et les feuilles communes au téléphone et à la fenêtre « Wily » du bureau, banc wilyPlattform1224/__tests__/paket-1224.test.js   // 23.12.2026 · h97b (MAX_ASSETS 400, 417 atteints) : + « stadt-teile », les Teile du Planspiel toujours demandés ensemble   // 13.12.2026 · Q11 (épingle RÉÉCRITE DÉCLARÉE, demande Z1 : MAX_ASSETS 140 atteinte) : + « faul-klein », dernier (priorité 4) : 14 petits morceaux à la demande en un fichier, banc src/__tests__/q11-perf-1213/faul-klein.test.js   // 14.11.2026 · chunk-plan 39 (épingle RÉÉCRITE DÉCLARÉE, OUI M4 …8vy0, M2.chef-serveur-2) : + « demodata », dernier (priorité 5) : les semis de démo en un fichier, borne MAX_ASSETS 140 inchangée
    for (let i = 1; i < g.length; i++) expect(g[i - 1].priority).toBeGreaterThan(g[i].priority);
    const [, stil, , vendor, geteilt, josan, faden, ma, , , spaet, , , demo] = g; expect(faden.test("/home/u/josan-app/src/modules/wilyTeam1224/stil/ja.css")).toBe(true); expect(faden.test("/home/u/josan-app/src/modules/wilyTeam1224/WilyFaden.jsx")).toBe(false); expect(josan.test("/home/u/josan-app/src/lib/assistent/grammatik.js")).toBe(false); // S1-FRAGEN 23.12. : ohne Graph leer
    expect(demo.test("/home/u/josan-app/src/lib/demo/smart.demodata.js")).toBe(true); expect(demo.test("/home/u/josan-app/src/lib/rechte.js")).toBe(false); expect(demo.test("/home/u/josan-app/src/lib/demo/saatSitzung.js")).toBe(false);
    expect(ma.test("/home/u/josan-app/src/modules/maB3/MaterialMaEinstieg.jsx")).toBe(false); // ohne Graph : leer
    expect(ma.test("/x/node_modules/react/index.js")).toBe(false);
    expect(stil.test("/home/u/josan-app/src/styles.js")).toBe(true);
    expect(vendor.test.test("/x/node_modules/react/index.js")).toBe(true);
    expect(spaet.test("/home/u/josan-app/src/lib/rechte.js")).toBe(true);   // ohne Graph : alles src ist « spät »
    expect(geteilt.test("/home/u/josan-app/src/lib/rechte.js")).toBe(false); // ohne Graph : leere Hülle
    expect(geteilt.test("/x/node_modules/react/index.js")).toBe(false);
    expect(spaet.test("/x/node_modules/react/index.js")).toBe(false);
    expect(vendor.minShareCount).toBe(2);
    expect(spaet.minShareCount).toBe(2);
    expect(geteilt.minShareCount).toBe(2);
  });
  it("② l'échec d'un morceau se reconnaît sans nom", () => {
    expect(istVeralteterChunk(new Error("Failed to fetch dynamically imported module: https://a/assets/geteilt-X.js"))).toBe(true);
  });
});
