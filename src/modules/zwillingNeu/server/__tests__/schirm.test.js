import { describe, it, expect } from "vitest";
import { schirmLesen, spiegelnDanach } from "../schirm.js";
describe("Z5 · la porte des écrans", () => {
  it("une partie qui manque reste null avec son motif ; une lecture tombée n'est jamais une page vide", async () => {
    const rufe = [], gut = async (n, a) => { rufe.push([n, a]); return { data: { form: 1, tag: "2026-12-23", gelesen_am: "x", ich: { profile: ["lohn"], leitung: null }, teile: { zahlen: null, stopp: { an: true } }, nicht_gelesen: [{ teil: "zahlen", code: "42501", weil: "kein_recht" }] } }; };
    const r = await schirmLesen("steuerung", { p_teile: ["zahlen", "stopp"] }, gut);
    expect(rufe).toEqual([["zwilling_schirm_steuerung_lesen", { p_teile: ["zahlen", "stopp"] }]]); expect(r.teile.zahlen).toBeNull(); expect(r.nichtGelesen).toEqual([{ teil: "zahlen", weil: "kein_recht" }]);
    expect(await schirmLesen("mein", {}, async () => ({ error: { code: "55000" } }))).toEqual({ fehler: true, code: "55000", weil: "aus" });
    expect(await schirmLesen("mein", {}, async () => { throw new Error("Netz"); })).toEqual({ fehler: true, code: "", weil: "fehler" });
    expect((await schirmLesen("ablaeufe", {}, async () => ({ data: null }))).fehler).toBe(true);
    await expect(schirmLesen("lohn", {}, gut)).rejects.toThrow();
    expect(await spiegelnDanach(async () => ({ error: { code: "55000" } }))).toBe(false);
  });
});
