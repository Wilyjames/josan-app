// HOTFIX 13.11.2026 — « Quelle fehlt » nach EINER gefallenen Lesung blieb stehen,
// weil kein Schirm des Mitarbeiters diese Schlüssel neu liest. Jetzt : selbst
// nachlesen (15 s / 60 s / 180 s) ; gelingt es, ist das Band weg ; fällt es
// weiter, bleibt es (dann ist es wahr). Kein Netz : nur Doubles.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { leseFehlerRelesenSetzen, leseFehlerMelden, leseFehlerFrei, leseFehlerLeserSetzen, _leseFehlerVergessen, NACHLESEN_MS } from "../lib/leseFehler.js";
import { quelleFehltListe } from "../lib/kvEigen.js";

const KEYS = ["plan:praesenz:09.11-15.11.26", "state:warueck", "state:planungsfaelle", "state:erinner"];

describe("hotfix 13.11 — Quelle fehlt : selbst nachlesen", () => {
  beforeEach(() => { vi.useFakeTimers(); _leseFehlerVergessen(); });
  afterEach(() => { _leseFehlerVergessen(); leseFehlerLeserSetzen(null); leseFehlerRelesenSetzen(null); vi.useRealTimers(); });

  it("eine gefallene Startlesung verschwindet, sobald das Nachlesen gelingt", async () => {
    const gelesen = [];
    leseFehlerLeserSetzen(async (k) => { gelesen.push(k); leseFehlerFrei(k); return null; });   // wie sGet : gelungen (abwesend) → frei
    for (const k of KEYS) leseFehlerMelden(k, Object.assign(new Error("Failed to fetch"), { status: 0 }));
    expect(quelleFehltListe()).toEqual(expect.arrayContaining(KEYS));
    await vi.advanceTimersByTimeAsync(NACHLESEN_MS[0] + 1);
    expect(gelesen.sort()).toEqual([...KEYS].sort());
    expect(quelleFehltListe().filter((k) => KEYS.includes(k))).toEqual([]);
  });

  it("fällt die Lesung weiter, bleibt das Band (wahr) — drei Versuche, dann Ruhe", async () => {
    let n = 0;
    leseFehlerLeserSetzen(async (k) => { n++; leseFehlerMelden(k, new Error("timeout")); return null; });
    leseFehlerMelden("state:warueck", new Error("timeout"));
    await vi.advanceTimersByTimeAsync(NACHLESEN_MS.reduce((a, b) => a + b, 0) + 10);
    expect(n).toBe(3);
    expect(quelleFehltListe()).toContain("state:warueck");
    await vi.advanceTimersByTimeAsync(600000);
    expect(n).toBe(3);
  });

  it("MA-3 23.12 : ist nachgelesen, holt die App die Schlüssel auf den Schirm — einmal, zusammen ; fällt es weiter, nicht", async () => {
    const relesen = vi.fn(async () => {}); leseFehlerRelesenSetzen(relesen); let gut = false;
    leseFehlerLeserSetzen(async (k) => { if (gut) leseFehlerFrei(k); else leseFehlerMelden(k, new Error("timeout")); return null; });
    for (const k of ["state:conf", "state:conf2"]) leseFehlerMelden(k, new Error("timeout"));
    await vi.advanceTimersByTimeAsync(NACHLESEN_MS[0] + 500); expect(relesen).not.toHaveBeenCalled();
    gut = true; await vi.advanceTimersByTimeAsync(NACHLESEN_MS[1] + 500);
    expect(relesen).toHaveBeenCalledTimes(1); expect([...relesen.mock.calls[0][0]].sort()).toEqual(["state:conf", "state:conf2"]);
  });

  it("ohne Ausfall wird nichts nachgelesen", async () => {
    const leser = vi.fn(async () => null); leseFehlerLeserSetzen(leser);
    await vi.advanceTimersByTimeAsync(300000);
    expect(leser).not.toHaveBeenCalled();
  });
});
