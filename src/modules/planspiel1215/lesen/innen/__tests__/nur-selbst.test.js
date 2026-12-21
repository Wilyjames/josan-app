// PLANSPIEL-2 · 19.12 — C2-SICHT-MA M1–M9 : l'aide commune nurSelbst / bueroSicht (_innen.js). Un compte Mitarbeiter ne voit que lui.
import { describe, it, expect } from "vitest";
import { nurSelbst, bueroSicht, BUERO } from "../_innen.js";

describe("nurSelbst / bueroSicht", () => {
  it("bureau : tout ; Mitarbeiter : lui seul, par id (un homonyme n'est pas lui) ; sans selbst ou autre profil : personne", () => {
    for (const p of BUERO) { expect(nurSelbst(p, null)("m2"), p).toBe(true); expect(bueroSicht(p), p).toBe(true); }
    const ma = nurSelbst("mitarbeiter", "m1");
    expect(ma("m1")).toBe(true);
    expect(ma(" m1 ")).toBe(true);
    expect(ma("m2")).toBe(false);
    expect(ma("m3")).toBe(false);
    expect(ma(null)).toBe(false);
    expect(nurSelbst("mitarbeiter", null)("m1")).toBe(false);
    expect(nurSelbst("", "m1")("m1")).toBe(false);
    expect(nurSelbst("inconnu", "m1")("m1")).toBe(false);
    expect(bueroSicht("mitarbeiter")).toBe(false);
    expect(bueroSicht(null)).toBe(false);
  });
});
