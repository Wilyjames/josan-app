// K5, repris par la réunion h97 (23.12.2026) : la PREMIÈRE lecture d'app_config est tombée ; la carte est redemandée après 15 s au lieu de 5 minutes.
// Le vrai backendFlag.js, un faux serveur, des minuteries simulées ; données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

let antwort, gefragt, F, T;
const zeilen = (karte) => ({ data: karte ? [{ key: "read_from", value: karte }] : [], error: null, status: 200 });
const PANNE = { data: null, error: { message: "Störung" }, status: 503 };
vi.mock("../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ in: async () => { gefragt += 1; return antwort; } }) }), auth: { getSession: async () => ({ data: { session: {} } }), onAuthStateChange: () => ({ data: { subscription: {} } }) } } }));

const MIN5 = 5 * 60 * 1000, ruhe = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
beforeEach(async () => {
  vi.useFakeTimers(); vi.resetModules(); gefragt = 0; antwort = PANNE; vi.stubGlobal("window", globalThis); globalThis.storage = { get: async () => null, set: async () => null };
  T = await import("../../lib/automatikTor.js"); F = await import("../../data/backendFlag.js");
});
afterEach(() => { vi.useRealTimers(); delete globalThis.storage; vi.unstubAllGlobals(); });

describe("app_config tombé à l'ouverture : la carte est redemandée", () => {
  it("après 15 à 30 s ; elle arrive : les automates repartent seuls, sans attendre 5 minutes", async () => {
    F.schalterAn("x"); await ruhe(100); expect(gefragt).toBe(1); expect(T.automatikDarf()).toBe(false);
    await ruhe(14000); expect(gefragt).toBe(1);
    antwort = zeilen({ "nur:hier": "an" }); await ruhe(16500); expect(gefragt).toBe(2); expect(T.automatikDarf()).toBe(true); expect(F.schalterAn("nur:hier")).toBe(true);
    await ruhe(MIN5 - 40000); expect(gefragt).toBe(2);   // une réponse : plus aucun essai anticipé
  });
  it("la panne dure : 15 s, puis toutes les 30 s, puis une fois par minute ; jamais plus (K5 45d9150008e, repris par h97)", async () => {
    F.schalterAn("x"); await ruhe(4 * 60 * 1000); const n = gefragt; expect(n).toBeGreaterThanOrEqual(8); expect(n).toBeLessThanOrEqual(10);
    await ruhe(16 * 60 * 1000); expect(gefragt - n).toBeGreaterThanOrEqual(14); expect(gefragt - n).toBeLessThanOrEqual(16 + 4); expect(T.automatikDarf()).toBe(false);
  });
  it("session expirée (401) : aucun essai anticipé", async () => {
    antwort = { data: null, error: { message: "JWT expired", code: "PGRST301" }, status: 401 }; F.schalterAn("x"); await ruhe(120000); expect(gefragt).toBe(1);
  });
  it("une carte lue, puis une relecture tombée : aucun essai anticipé, la carte reste", async () => {
    antwort = zeilen({ "nur:hier": "an" }); F.schalterAn("x"); await ruhe(100); antwort = PANNE; await ruhe(MIN5); expect(gefragt).toBe(2); await ruhe(60000); expect(gefragt).toBe(2); expect(F.schalterAn("nur:hier")).toBe(true);
  });
});
