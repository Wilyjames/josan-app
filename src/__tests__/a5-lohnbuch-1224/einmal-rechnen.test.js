// A5 24.12 : « Welche Löhne sind noch offen? » rechnet nur neu, wenn sich etwas geändert hat.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
const Z = vi.hoisted(() => ({ n: 0, lager: {}, kraft: [], kraftTot: false }));
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async (k, f) => (k in Z.lager ? structuredClone(Z.lager[k]) : f) }));
vi.mock("../../modules/lohn/lohnMonatRezept.js", async (o) => ({ ...(await o()), lohnMonatRechner: () => (m) => { Z.n += 1; return { monat: m, rows: [], summe: { brutto: Z.n } }; } }));
vi.mock("../../modules/kraftstoff/repository.js", async (o) => ({ ...(await o()), kraftstoffRepository: { lohnabzuege: async () => { if (Z.kraftTot) throw new Error("weg"); return Z.kraft; } } }));
vi.mock("../../modules/lohn/logic.js", async (o) => ({ ...(await o()), mitAbzuegen: (r) => ({ ...r }), abzuegeJeMitarbeiter: () => ({}) }));
import { lohnBuchLesen, lohnMarke } from "../../modules/dokumentation/repository.js";
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-24T19:31:00Z")); }); afterEach(() => vi.useRealTimers());
it("zweimal gefragt, nichts geändert : dasselbe Ergebnis, einmal gerechnet ; jede Änderung rechnet neu", async () => {
  const a = await lohnBuchLesen("2026-11", "2026-12"); expect(Object.keys(a.monate)).toEqual(["2026-11", "2026-12"]); expect(Z.n).toBe(2);
  const b = await lohnBuchLesen("2026-11", "2026-12"); expect(Z.n).toBe(2); expect(b.monate).toBe(a.monate);
  Z.lager["state:lohnsaetze"] = { loehne: { m1: { std: 20 } } }; await lohnBuchLesen("2026-11", "2026-12"); expect(Z.n).toBe(4);
  Z.kraft = [{ id: "k1" }]; await lohnBuchLesen("2026-11", "2026-12"); expect(Z.n).toBe(6);
  vi.setSystemTime(new Date("2026-12-24T19:36:00Z")); await lohnBuchLesen("2026-11", "2026-12"); expect(Z.n).toBe(8);   // eine Schicht kann zu Ende sein
  await lohnBuchLesen("2026-10", "2026-11"); expect(Z.n).toBe(10);
  Z.kraftTot = true; const t = await lohnBuchLesen("2026-10", "2026-11"); expect(t.monate["2026-10"].abzuegeNichtGelesen).toEqual(["Kraftstoff"]); expect(Z.n).toBe(12);
});
it("die Freigaben kommen immer frisch", async () => { Z.kraftTot = false; const a = await lohnBuchLesen("2026-11", "2026-12"), n = Z.n; Z.lager["state:lohnfreigabe"] = { x: 1 }; const b = await lohnBuchLesen("2026-11", "2026-12"); expect(Z.n).toBe(n); expect(a.freigaben).toEqual({}); expect(b.freigaben).toEqual({ x: 1 }); });
it("die Marke : ein Zeichen anders, eine andere Marke", () => { expect(lohnMarke([1, "a"])).toBe(lohnMarke([1, "a"])); expect(lohnMarke([1, "a"])).not.toBe(lohnMarke([1, "b"])); const o = {}; o.o = o; expect(lohnMarke(o)).toBe(""); const gross = Array.from({ length: 30000 }, (_, i) => ({ i, t: "Musterstadt Gbf 07:00-15:00 abcdefghijklmnopqrstuvwxyz" })), ab = performance.now(); lohnMarke(gross); expect(performance.now() - ab).toBeLessThan(1500); });
