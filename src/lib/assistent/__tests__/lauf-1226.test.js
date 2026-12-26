// Z2 26.12.2026 — ein Satz, ein Lauf : im Lauf wird nichts zweimal gerechnet, danach ist alles vergessen.
import { describe, it, expect } from "vitest"; import { lauf, merk } from "../lauf1226.js"; import { woerterDerWelt } from "../faktenraum.js";
const zaehler = () => { let n = 0; return { f: () => ++n, n: () => n }; };
describe("lauf1226", () => {
  it("rechnet im Lauf einmal, ohne Lauf jedes Mal", () => { const z = zaehler(); lauf(() => { merk("a", ["x"], z.f); merk("a", ["x"], z.f); }); expect(z.n()).toBe(1); merk("a", ["x"], z.f); merk("a", ["x"], z.f); expect(z.n()).toBe(3); });
  it("vergisst nach dem Lauf, auch wenn er bricht", () => { const z = zaehler(); expect(() => lauf(() => { merk("a", ["x"], z.f); throw new Error("halt"); })).toThrow("halt"); lauf(() => merk("a", ["x"], z.f)); expect(z.n()).toBe(2); });
  it("merkt sich keinen Bruch", () => { const z = zaehler(); lauf(() => { const g = () => { z.f(); throw new Error("x"); }; expect(() => merk("a", [1], g)).toThrow(); expect(() => merk("a", [1], g)).toThrow(); }); expect(z.n()).toBe(2); });
  it("trennt Werte, Gegenstände und lose Bündel", () => { const z = zaehler(), w = {}, v = {}; lauf(() => { merk("a", ["1"], z.f); merk("a", [1], z.f); merk("a", [w], z.f); merk("a", [v], z.f); merk("a", [null], z.f); merk("a", [undefined], z.f); expect(z.n()).toBe(6); merk("b", ["s", { welt: w }], z.f, true); merk("b", ["s", { welt: w }], z.f, true); expect(z.n()).toBe(7); merk("b", ["s", { welt: v }], z.f, true); expect(z.n()).toBe(8); }); });
  it("liest nach dem Lauf neue Daten", () => { const welt = { data: { weeks: [{ blocks: [{ titles: ["Gleis Beispiel", " Gleis  Beispiel ", ""] }] }], stammdaten: { mitarbeiter: [{ name: "Max Muster" }] } } }; expect(lauf(() => woerterDerWelt(welt)).baustellen).toEqual(["Gleis Beispiel"]); welt.data.weeks[0].blocks[0].titles.push("Bahnhof Muster"); expect(lauf(() => woerterDerWelt(welt)).baustellen).toEqual(["Gleis Beispiel", "Bahnhof Muster"]); });
});
