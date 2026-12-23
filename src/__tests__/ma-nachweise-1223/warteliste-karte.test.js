// MA-2 · 23.12.2026 — ohne die Karte der Schalter kennt « Material erhalten » seine Tür nicht : die Antwort wartet, statt verloren zu gehen.
import { describe, it, expect, vi, beforeEach } from "vitest";

const karte = { fehlt: true };
vi.mock("../../data/backendFlag.js", () => ({ readFromKarte: () => ({}), karteFehlt: () => karte.fehlt, karteNachholen: () => {} }));
const { warteliste } = await import("../../lib/warteliste.js");

const lager = () => { const m = new Map(); return { get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
let weg, w;
beforeEach(() => { vi.useFakeTimers(); karte.fehlt = true; weg = []; w = warteliste({ vor: "t:", karte: true, senden: async (e) => { weg.push(e.id); return { ok: true }; } }); w._banc({ lager: lager(), uid: "u" }); });

describe("Warteliste mit Schalter-Karte", () => {
  it("Karte fehlt : nichts geht hinaus, die Antwort bleibt ohne Fehler auf dem Gerät", async () => {
    const p = w.sendenOderWarten({ id: "a" }); await vi.advanceTimersByTimeAsync(4000);
    expect(await p).toEqual({ wartet: true }); expect(weg).toEqual([]);
    const n = w.nachholen(); await vi.advanceTimersByTimeAsync(21_000);
    expect(await n).toBe(0); expect(weg).toEqual([]); expect(await w.wartende()).toEqual([{ id: "a" }]);
  });
  it("Karte kommt während des Nachsendens : einmal gesendet, Liste leer", async () => {
    const p = w.sendenOderWarten({ id: "a" }); await vi.advanceTimersByTimeAsync(4000); await p;
    const n = w.nachholen(); await vi.advanceTimersByTimeAsync(1000); karte.fehlt = false; await vi.advanceTimersByTimeAsync(500);
    expect(await n).toBe(1); expect(weg).toEqual(["a"]); expect(await w.wartende()).toEqual([]);
  });
  it("Karte da : sofort gesendet ; eine Liste ohne `karte` fragt nie danach", async () => {
    karte.fehlt = false; await w.sendenOderWarten({ id: "b" }); expect(weg).toEqual(["b"]);
    karte.fehlt = true; const o = warteliste({ vor: "o:", senden: async (e) => e.id }); o._banc({ lager: lager(), uid: "u" }); expect(await o.sendenOderWarten({ id: "c" })).toBe("c");
  });
});
