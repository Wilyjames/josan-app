import { describe, it, expect } from "vitest";
import { zielMerken, ZIEL_ORT } from "../zielMerken.js";
const ablage = () => { const m = new Map(); return { m, setItem: (k, v) => m.set(k, v) }; };
describe("Im Leitwerk zeigen : le lieu passe à la page", () => {
  it("un lieu en attente est écrit une fois, avec son heure", () => { const a = ablage(); expect(zielMerken({ nehmen: () => "mod.plan", ablage: a, jetzt: () => 5 })).toBe("mod.plan"); expect(JSON.parse(a.m.get(ZIEL_ORT))).toEqual({ id: "mod.plan", am: 5 }); });
  it("sans lieu, rien n'est écrit", () => { const a = ablage(); expect(zielMerken({ nehmen: () => null, ablage: a })).toBe(null); expect(a.m.size).toBe(0); });
  it("une mémoire fermée ne casse rien", () => { expect(zielMerken({ nehmen: () => "mod.plan", ablage: { setItem() { throw new Error("zu"); } } })).toBe(null); });
});
