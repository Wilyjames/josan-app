// K11 · 23.12.2026 — ce que le premier écran attend part dans son propre groupe : la réponse lente des autres ne le retient plus. Sans groupe demandé : les lectures d'avant.
import { describe, it, expect } from "vitest";
import { rohLeseBuendel } from "../rohLesung.js";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bank = (vorn) => { const viele = [], einzeln = []; const b = rohLeseBuendel({ ...(vorn ? { vorn } : {}), max: 3, einzeln: async (k) => { einzeln.push(k); return "1:" + k; }, viele: async (ks) => { viele.push(ks); await warte(ks.includes("langsam") ? 80 : 1); return Object.fromEntries(ks.map((k) => [k, "n:" + k])); } }); return { b, viele, einzeln }; };
describe("Rohlesung · eigene Gruppen", () => {
  it("die eiligen Schlüssel kommen vor dem langsamen, jeder Schlüssel wird einmal gelesen", async () => {
    const { b, viele, einzeln } = bank(() => [new Set(["ln", "ist"]), new Set(["monat"])]), t0 = Date.now(); let ln = 0; const alle = ["langsam", "ln", "a", "ist", "monat"].map((k) => b.lies(k)); b.lies("ln").then(() => { ln = Date.now() - t0; });
    const r = await Promise.all(alle); expect(r).toEqual(["n:langsam", "n:ln", "n:a", "n:ist", "1:monat"]); expect(ln).toBeLessThan(60); expect(viele).toEqual([["ln", "ist"], ["langsam", "a"]]); expect(einzeln).toEqual(["monat"]); expect(b._imFlug()).toBe(0);
  });
  it("die Grenze je Lesung gilt in jeder Gruppe; ohne Gruppen alles wie vorher", async () => {
    const g = bank(() => [new Set(["1", "2", "3", "4", "5"])]); await Promise.all(["1", "x", "2", "3", "4", "5", "y"].map((k) => g.b.lies(k))); expect(g.viele).toEqual([["1", "2", "3"], ["4", "5"], ["x", "y"]]);
    for (const v of [null, () => null, () => []]) { const o = bank(v); await Promise.all(["1", "x", "2", "3"].map((k) => o.b.lies(k))); expect(o.viele).toEqual([["1", "x", "2"]]); expect(o.einzeln).toEqual(["3"]); }
  });
});
