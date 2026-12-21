// FIX-VITESSE 1216 · point 6 côté client (audit 3 A3) — clé perf:dokumente_archiv_hinten_1216.
//  ① AUS : le ménage est attendu et sa valeur rendue (hier) ; ② AN : le geste repart aussitôt, le ménage court quand même ;
//  ③ AN : une erreur du ménage ne remonte pas ; ④ ablage.js : les deux appelants passent par auslagernHinten, plus aucun
//     `await vorgaengerAuslagern(` direct.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { auslagernHinten, archivHintenAn } from "../../lib/dokument/archivHinten1216.js";

const spaeter = (wert, ms = 30) => new Promise((r) => setTimeout(() => r(wert), ms));

describe("auslagernHinten", () => {
  it("① AUS : attendu, valeur rendue", async () => {
    let fertig = false;
    const r = await auslagernHinten(async () => { const x = await spaeter({ ok: true }); fertig = true; return x; }, { schalter: false });
    expect(fertig).toBe(true); expect(r).toEqual({ ok: true });
  });
  it("② AN : rend avant la fin du ménage, qui a lieu quand même", async () => {
    let fertig = false;
    const r = await auslagernHinten(async () => { await spaeter(null); fertig = true; }, { schalter: true });
    expect(r).toBeUndefined(); expect(fertig).toBe(false);
    await spaeter(null, 60); expect(fertig).toBe(true);
  });
  it("③ AN : une erreur du ménage ne remonte pas", async () => {
    await expect(auslagernHinten(async () => { throw new Error("porte"); }, { schalter: true })).resolves.toBeUndefined();
    await expect(auslagernHinten(() => { throw new Error("sync"); }, { schalter: true })).resolves.toBeUndefined();
  });
  it("sans carte lisible : AUS", async () => { expect(await archivHintenAn()).toBe(false); });
  it("④ ablage.js : les appelants passent par auslagernHinten", () => {
    const src = fs.readFileSync("src/lib/dokument/ablage.js", "utf8");
    expect(src).not.toMatch(/await vorgaengerAuslagern\(/);
    expect(src.match(/auslagernHinten\(\(\) => vorgaengerAuslagern\(/g)).toHaveLength(2);
  });
});
