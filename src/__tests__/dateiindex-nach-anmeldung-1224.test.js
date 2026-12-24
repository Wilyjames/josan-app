// MA-3 24.12.2026 (F2) — une ligne d'index notée sans réseau ne s'écrit pas sur l'écran de connexion (sans compte, elle se garait pour toujours).
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const platte = new Map(); let konto = null, gesetzt = [];
beforeEach(() => {
  platte.clear(); gesetzt = []; konto = null; vi.resetModules(); vi.useFakeTimers();
  const lager = { getItem: (k) => (platte.has(k) ? platte.get(k) : null), setItem: (k, v) => platte.set(k, v), removeItem: (k) => platte.delete(k), key: (i) => [...platte.keys()][i], get length() { return platte.size; } };
  vi.stubGlobal("localStorage", lager);
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, localStorage: lager,
    storage: { kontoId: () => konto, get: async () => ({ value: "[]", version: 1 }), set: async (k, v) => { gesetzt.push([k, v, konto]); return { version: 2 }; } } });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it("ohne Konto wird nichts geschrieben, nach der Anmeldung genau einmal", async () => {
  platte.set("dateiindex:nachholen", '["abc"]');
  const { dateiIndexNachholen } = await import("../lib/files.js");
  expect(await dateiIndexNachholen()).toEqual(["abc"]); expect(gesetzt).toEqual([]);
  konto = "k1"; await vi.advanceTimersByTimeAsync(3500);
  const zeilen = gesetzt.filter(([k]) => k === "state:fileindex");
  expect(zeilen).toEqual([["state:fileindex", '["abc"]', "k1"]]); expect(platte.get("dateiindex:nachholen")).toBe("[]");
});
