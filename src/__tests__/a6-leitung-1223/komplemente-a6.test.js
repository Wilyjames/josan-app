// A6-LEITUNG (23.12.) : banc de la liste fermée A6_APP (c2-parcours-1222/_komplemente.js).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { A6_APP, vorParcours } from "../c2-parcours-1222/_komplemente.js";

const HOTE = "src/legacy/App.jsx";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
describe("la liste fermée A6_APP", () => {
  it("chaque correction est présente une fois ; défaite, aucune ligne en plus ni en moins", () => {
    for (const [neu] of A6_APP) expect(APP.split(neu).length - 1, neu.slice(0, 60)).toBe(1);
    const v = vorParcours(HOTE, APP);
    expect(v.split("\n").length).toBe(APP.split("\n").length);
    for (const [neu] of A6_APP) expect(v.includes(neu), neu.slice(0, 60)).toBe(false);
  });
  it("contre-épreuves : une correction en double lève ; une correction réécrite reste visible", () => {
    const [neu, alt] = A6_APP[0];
    expect(() => vorParcours(HOTE, `${APP}\n${neu}`)).toThrow(/trouvé 2 fois/);
    expect(vorParcours(HOTE, APP.replace(neu, () => `${alt}/*x*/`))).not.toBe(vorParcours(HOTE, APP));
  });
});
