// ============================================================
//  fix:netz_lesen_ohne_stamm_1213 (Z1, 13.12) — prod : `rpc:tagesbericht_stamm_lesen` 42501 chaque jour (07.12–11.12).
//  Les deux vues en lecture du Netz, montées HORS Leitung, demandaient le Stamm (Leitung seule) : refus certain.
//   AUS : l'appel d'hier.   AN : le Stamm n'est plus demandé (null, l'écran prend les noms lisibles des ids, comme sur refus).
//  Le dépôt n'a pas de rendu à réconciliation (ni jsdom ni react-test-renderer) : la décision est une fonction pure,
//  et les deux vues sont tenues de passer par elle. Données inventées, aucun réseau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";

async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return import("../netzLesenStamm.js");
}
afterEach(() => { vi.resetModules(); });
const stammFalle = () => ({ stammLesen: vi.fn(async () => ({ fehler: "Keine Berechtigung", code: "42501" })) });

describe("fix:netz_lesen_ohne_stamm_1213", () => {
  it("AUS : le Stamm est demandé et sa réponse rendue, comme hier", async () => {
    const M = await lade({});
    const st = stammFalle();
    expect(await M.stammFuerNetzLesen(st)).toEqual({ fehler: "Keine Berechtigung", code: "42501" });
    expect(st.stammLesen).toHaveBeenCalledTimes(1);
  });
  it("AN : aucun appel, null", async () => {
    const M = await lade({ "fix:netz_lesen_ohne_stamm_1213": "an" });
    const st = stammFalle();
    expect(await M.stammFuerNetzLesen(st)).toBe(null);
    expect(st.stammLesen).not.toHaveBeenCalled();
  });
  it("les deux vues en lecture passent par elle, et plus par stamm.stammLesen() directement", () => {
    for (const f of ["NetzCockpitLesen.jsx", "NetzQvLesen.jsx"]) {
      const s = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components", f), "utf8");
      expect(s).toContain("lesen(() => stammFuerNetzLesen(stamm))");
      expect(s).not.toContain("stamm.stammLesen()");
    }
  });
});
