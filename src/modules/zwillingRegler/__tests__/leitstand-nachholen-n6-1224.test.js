// N6 · 24.12.2026 — eine gefallene Lesung wird einmal selbst nachgeholt ; ein Nein der Datenbank und ein Schreiben nie. Erfunden.
import { describe, expect, it, vi } from "vitest";
import { tor, wahrLesenLeitstand } from "../leitstand/laden.js";
describe("nachholen", () => {
  it("Lesung fällt einmal : der Wert ist da ; zweimal : gesagt", async () => {
    let n = 0; const rpc = vi.fn(async () => { n += 1; if (n === 1) throw new Error("503"); return { a: 1 }; });
    expect(await tor("zwilling_x_lesen", {}, rpc)).toEqual({ a: 1 });
    const tot = vi.fn(async () => { throw new Error("503"); }); expect(await tor("zwilling_x_lesen", {}, tot)).toEqual({ fehler: true, code: "" }); expect(tot).toHaveBeenCalledTimes(2);
  });
  it("kein Recht und Schreiben : ein einziger Versuch", async () => {
    const nein = vi.fn(async () => { throw Object.assign(new Error("nein"), { code: "42501" }); }); expect(await tor("zwilling_x_lesen", {}, nein)).toEqual({ fehler: true, code: "42501" }); expect(nein).toHaveBeenCalledTimes(1);
    const schreibt = vi.fn(async () => { throw new Error("503"); }); expect(await tor("zwilling_x_setzen", {}, schreibt)).toEqual({ fehler: true, code: "" }); expect(schreibt).toHaveBeenCalledTimes(1);
  });
  it("die Quellen der Kette ebenso", async () => {
    const mal = {}; const stand = async (k) => { mal[k] = (mal[k] || 0) + 1; return mal[k] === 1 ? { gefallen: true, wert: null } : { wert: { x: 1 } }; };
    expect((await wahrLesenLeitstand({ stand })).durch).toEqual({ x: 1 });
  });
});
