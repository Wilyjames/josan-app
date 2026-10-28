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
  it("① start ($initial) > vendor (node_modules, ≥ 2) > geteilt (src, ≥ 2)", () => {
    const g = config.build && config.build.rolldownOptions && config.build.rolldownOptions.output
      && config.build.rolldownOptions.output.codeSplitting && config.build.rolldownOptions.output.codeSplitting.groups;
    expect(Array.isArray(g)).toBe(true);
    expect(g.map((x) => x.name)).toEqual(["start", "vendor", "geteilt"]);
    expect(g[0].tags).toEqual(["$initial"]);
    expect(g[0].priority).toBeGreaterThan(g[1].priority);
    expect(g[1].priority).toBeGreaterThan(g[2].priority);
    expect(g[1].test.test("/x/node_modules/react/index.js")).toBe(true);
    expect(g[2].test.test("/home/u/josan-app/src/lib/rechte.js")).toBe(true);
    expect(g[2].test.test("/x/node_modules/react/index.js")).toBe(false);
    expect(g[1].minShareCount).toBe(2);
    expect(g[2].minShareCount).toBe(2);
  });
  it("② l'échec d'un morceau se reconnaît sans nom", () => {
    expect(istVeralteterChunk(new Error("Failed to fetch dynamically imported module: https://a/assets/geteilt-X.js"))).toBe(true);
  });
});
