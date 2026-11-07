// ma-v22-k6 — le héros « Heute » et la recherche de Team MA (parties pures).
import { describe, it, expect } from "vitest";
import { heutigeSchicht, bsKurz, trifft } from "../teamHeld.js";

describe("ma-v22-k6 · héros et recherche", () => {
  it("la Schicht d'aujourd'hui seule est choisie", () => {
    const heute = new Date("2026-11-07T10:00:00Z");
    const s = [{ id: "a", datum: new Date("2026-11-06T00:00:00") }, { id: "b", datum: new Date("2026-11-07T00:00:00") }];
    expect(heutigeSchicht(s, heute)?.id).toBe("b");
    expect(heutigeSchicht([s[0]], heute)).toBeNull();
    expect(heutigeSchicht([], heute)).toBeNull();
  });
  it("BS-Nr extraite, sinon le libellé tel quel", () => {
    expect(bsKurz("BS-014 Nordring")).toBe("BS-014");
    expect(bsKurz("bs 7 Hafen")).toBe("BS-7");
    expect(bsKurz("Hafen")).toBe("Hafen");
    expect(bsKurz("")).toBe("—");
  });
  it("la recherche ignore casse et diacritiques ; vide = tout", () => {
    expect(trifft("", "x")).toBe(true);
    expect(trifft("nord", "BS-014 Nordring")).toBe(true);
    expect(trifft("muller", "Müller")).toBe(true);
    expect(trifft("zzz", "Nordring", null)).toBe(false);
  });
});
