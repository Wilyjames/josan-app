// ============================================================
//  08.11.2026 · MA-DESIGN — C.rel-cets M-1 : versenPlan (paletteVersen de 2b, fusionné ici) tient ses trois gardes.
//  Mutants tués : ① garde « paletteWelt » retirée ; ② AUCH_MAGAZIN vidé ([]) ; ③ garde « v == null » retirée.
// ============================================================
import { describe, it, expect } from "vitest";
import { versenPlan, paletteVersen, VOM_LADER, AUCH_MAGAZIN } from "../../maDesign2/paletteVersen.js";

const welt = (demoStates, paletteWelt = true) => ({ paletteWelt, demoStates });
const keys = (d) => versenPlan(d).map(([k]) => k);

describe("MA-DESIGN · versenPlan", () => {
  it("① hors monde palette : rien à verser", () => {
    expect(versenPlan(welt({ fahrgemeinschaften: { x: 1 } }, false))).toEqual([]);
    expect(versenPlan({ demoStates: { fahrgemeinschaften: { x: 1 } } })).toEqual([]);
    expect(versenPlan(null)).toEqual([]);
  });
  it("② une clé du chargeur ET relue au magasin (antraege) est versée ; les autres clés du chargeur, non", () => {
    expect(AUCH_MAGAZIN).toContain("antraege");
    const k = keys(welt({ antraege: [{ id: "a" }], wa: { x: 1 }, brett: [] }));
    expect(k).toContain("state:antraege");
    expect(k).not.toContain("state:wa");
    expect(k).not.toContain("state:brett");
    expect(VOM_LADER).toContain("wa");
  });
  it("③ une valeur absente (null / undefined) n'écrase rien", async () => {
    const d = welt({ anschlaege: null, material: undefined, sonstige_antraege: { checkins: [] } });
    expect(keys(d)).toEqual(["state:sonstige_antraege"]);
    const ecrit = [];
    await paletteVersen(d, { lies: async () => null, schreib: async (k, v) => { ecrit.push([k, v]); } });
    expect(ecrit).toEqual([["state:sonstige_antraege", { checkins: [] }]]);
  });
});
