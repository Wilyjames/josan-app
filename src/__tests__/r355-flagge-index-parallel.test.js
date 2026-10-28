// ============================================================
//  R3.5.5 · EXT-27 · H3 (28.10.2026) — DEMO-FLAGGE UND WOCHENINDEX IN EINER WELLE.
//  Gemessen (scripts/r355/boot-zeit.mjs) : der Boot las `app:demoglobal`,
//  wartete, und las DANN `plan:index`/`plan_wochen` — eine ganze Welle
//  (RTT + Server) nur für eine Flagge, die fast immer gleich bleibt.
//  `flaggeUndIndex` liest beide ZUGLEICH ; ändert die Flagge die Welt
//  (Wortlaut 42 : ist sie gesetzt, kommt jede Lesung aus der Parallelwelt),
//  wird der Index NACH dem Setzen neu gelesen — nie ein Index der falschen Welt.
//   ① gleiche Welt : beide Lesungen starten, bevor die Flagge antwortet ; der
//     Index wird EINMAL gelesen ;
//   ② Flagge ändert die Welt : der Index wird nach `setzen` neu gelesen, das
//     spekulative Ergebnis verworfen ;
//   ③ die Flagge scheitert : die Welt bleibt, der Index gilt (wie vorher) ;
//   ④ der Index scheitert : der Fehler kommt beim Aufrufer an (Toast) ;
//   ⑤ App.jsx nutzt es am Boot.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { flaggeUndIndex } from "../lib/ladeplan.js";

const offen = () => { let res, rej; const p = new Promise((a, b) => { res = a; rej = b; }); return { p, res, rej }; };

describe("R3.5.5 · H3 : Flagge und Index parallel", () => {
  it("① gleiche Welt : parallel, Index einmal", async () => {
    let welt = false; const f = offen();
    const index = vi.fn(async () => ["w1", "w2"]);
    const setzen = vi.fn((an) => { welt = an; });
    const p = flaggeUndIndex({ flagge: () => f.p, setzen, index, weltJetzt: () => welt });
    await Promise.resolve();
    expect(index).toHaveBeenCalledTimes(1);   // schon gestartet, die Flagge steht noch aus
    f.res({ aktiv: false });
    expect(await p).toEqual(["w1", "w2"]);
    expect(index).toHaveBeenCalledTimes(1);
    expect(setzen).toHaveBeenCalledWith(false);
  });

  it("② Flagge ändert die Welt : Neu-Lesen nach dem Setzen", async () => {
    let welt = false; const reihenfolge = [];
    const index = vi.fn(async () => { reihenfolge.push("index:" + welt); return welt ? ["demo"] : ["echt"]; });
    const setzen = (an) => { reihenfolge.push("setzen:" + an); welt = an; };
    const r = await flaggeUndIndex({ flagge: async () => ({ aktiv: true }), setzen, index, weltJetzt: () => welt });
    expect(r).toEqual(["demo"]);
    expect(index).toHaveBeenCalledTimes(2);
    expect(reihenfolge.slice(-2)).toEqual(["setzen:true", "index:true"]);
  });

  it("③ Flagge scheitert : Welt bleibt, Index gilt", async () => {
    const setzen = vi.fn();
    const r = await flaggeUndIndex({ flagge: async () => { throw new Error("netz"); }, setzen, index: async () => ["w"], weltJetzt: () => false });
    expect(r).toEqual(["w"]); expect(setzen).not.toHaveBeenCalled();
  });

  it("④ Index scheitert : Fehler beim Aufrufer", async () => {
    await expect(flaggeUndIndex({ flagge: async () => ({ aktiv: false }), setzen: () => {}, index: async () => { throw new Error("weg"); }, weltJetzt: () => false })).rejects.toThrow("weg");
  });

  it("⑤ App.jsx : der Boot liest über flaggeUndIndex", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toMatch(/flaggeUndIndex\(\{flagge:globalDemoStatus,/);
    expect(APP).toMatch(/let idx=\[\];try\{idx=await idxVorab;\}/);
  });
});
