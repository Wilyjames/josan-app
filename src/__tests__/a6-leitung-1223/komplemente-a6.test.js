// A6-LEITUNG (23.12.) : banc de la liste fermée _komplementeA6.js.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { A6_HOTE, A6_KOMPLEMENTE, ohneA6 } from "./_komplementeA6.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
describe("la liste fermée A6", () => {
  it("défait chaque correction, sans ligne en plus ni en moins ; le fichier d'avant passe tel quel", () => {
    const v = ohneA6(A6_HOTE, APP);
    const a = APP.split("\n"), b = v.split("\n");
    expect(b.length).toBe(a.length);
    expect(a.filter((z, i) => z !== b[i])).toHaveLength(A6_KOMPLEMENTE.length);
    expect(ohneA6(A6_HOTE, v)).toBe(v);
    expect(ohneA6("src/x.jsx", APP)).toBe(APP);
  });
  it("contre-épreuves : une correction en double ou manquante lève ; une autre ligne changée reste visible", () => {
    const [neu, alt] = A6_KOMPLEMENTE[0];
    expect(() => ohneA6(A6_HOTE, `${APP}\n${neu}`)).toThrow(/complément A6 inconnu/);
    expect(() => ohneA6(A6_HOTE, APP.replace(neu, () => alt))).toThrow(/complément A6 inconnu/);
    expect(ohneA6(A6_HOTE, `${APP}// neu\n`)).not.toBe(ohneA6(A6_HOTE, APP));
  });
});
