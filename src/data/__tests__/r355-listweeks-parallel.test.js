// ============================================================
//  R3.5.5 · EXT-27 · H3b (28.10.2026) — DER WOCHENINDEX WARTET NICHT MEHR AUF read_from.
//  Gemessen (scripts/r355/boot-zeit.mjs, master desktop, nach H3) : `read_from`
//  (3249–3407 ms), DANN `plan:index` + `plan_wochen` (3414–3574) — eine
//  ganze Welle, weil `listWeeks` die Team-Entscheidung abwartete, BEVOR es
//  las. Die Entscheidung bleibt abgewartet (SIM5 T4) ; gelesen wird schon
//  währenddessen, verworfen wird, was die Entscheidung nicht braucht.
//   ① beide Lesungen starten, bevor die Entscheidung da ist ;
//   ② 'kv'/'dual' : das kv-Ergebnis, die Tabellen-Lesung zählt nicht (auch
//     nicht ihr Fehler) ;
//   ③ 'tables' : Vereinigung wie vorher (plan:index-Reihenfolge, Zusatz hinten) ;
//   ④ ein Fehler der kv-Lesung kommt in 'kv' beim Aufrufer an (wie vorher) ;
//   ⑤ listWeeks nutzt es und wartet weiter auf planungBackendBereit().
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { indexMitEntscheidung } from "../repositories/planung.js";

const offen = () => { let res; const p = new Promise((a) => { res = a; }); return { p, res }; };

describe("R3.5.5 · H3b : listWeeks liest parallel zur Team-Entscheidung", () => {
  it("① beide Lesungen starten vor der Entscheidung", async () => {
    const e = offen(); const kv = vi.fn(async () => ["a"]); const tab = vi.fn(async () => ["a"]);
    const p = indexMitEntscheidung({ entscheidung: () => e.p, kv, tabellen: tab });
    await Promise.resolve();
    expect(kv).toHaveBeenCalledTimes(1); expect(tab).toHaveBeenCalledTimes(1);
    e.res("tables"); expect(await p).toEqual(["a"]);
  });
  it("② kv/dual : das kv-Ergebnis, Tabellen-Fehler egal", async () => {
    for (const d of ["kv", "dual"]) {
      const r = await indexMitEntscheidung({ entscheidung: async () => d, kv: async () => ["k1", "k2"], tabellen: async () => { throw new Error("tab"); } });
      expect(r).toEqual(["k1", "k2"]);
    }
  });
  it("③ tables : Vereinigung, Reihenfolge von plan:index, Zusatz hinten", async () => {
    expect(await indexMitEntscheidung({ entscheidung: async () => "tables", kv: async () => ["b", "a"], tabellen: async () => ["a", "c", "b"] })).toEqual(["b", "a", "c"]);
    expect(await indexMitEntscheidung({ entscheidung: async () => "tables", kv: async () => null, tabellen: async () => ["x"] })).toEqual(["x"]);
    expect(await indexMitEntscheidung({ entscheidung: async () => "tables", kv: async () => { throw new Error("kv"); }, tabellen: async () => ["x"] })).toEqual(["x"]);
  });
  it("④ kv : Fehler der kv-Lesung beim Aufrufer", async () => {
    await expect(indexMitEntscheidung({ entscheidung: async () => "kv", kv: async () => { throw new Error("weg"); }, tabellen: async () => null })).rejects.toThrow("weg");
  });
  it("⑤ listWeeks nutzt es, die Entscheidung bleibt abgewartet", () => {
    const src = readFileSync(fileURLToPath(new URL("../repositories/planung.js", import.meta.url)), "utf8");
    const i = src.lastIndexOf("async listWeeks(");
    const body = src.slice(i, src.indexOf("\n  },", i));
    expect(body).toMatch(/indexMitEntscheidung\(\{ entscheidung: async \(\) => await planungBackendBereit\(\),/);
  });
});
