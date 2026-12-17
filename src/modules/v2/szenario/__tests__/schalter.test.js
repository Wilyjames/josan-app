// Clé AUS : chaque entrée du lot rend null, rien n'est calculé.
import { describe, it, expect } from "vitest";
import * as tor from "../index.js";
import { welt09 } from "./_welt09.js";

describe("concept:v2_szenario_1216 AUS", () => {
  it("toutes les entrées rendent null", () => {
    expect(tor.V2_SZENARIO_SCHALTER).toBe("concept:v2_szenario_1216");
    const fns = Object.entries(tor).filter(([k, f]) => typeof f === "function" && k !== "termineAusFenster");
    expect(fns.length).toBe(21);
    for (const [, f] of fns) expect(f(welt09())).toBeNull();
  });
});
