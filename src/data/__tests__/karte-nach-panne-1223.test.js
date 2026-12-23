// 23.12.2026 · K11 — la carte des clés tombée à l'ouverture est redemandée en secondes, pas après 5 minutes (start_wiederholt_1223).
//  Réunion h97 : K5 (C4-ABNAHME-3) redemande la carte SANS clé ; il n'y a qu'UNE relance dans backendFlag.js, la sienne. `karteErneut` passe par la même porte.
//  Une lecture muette y est abandonnée après 30 s (jamais deux à la fois), puis redemandée 15 s plus tard.
import { describe, it, expect, afterEach, vi } from "vitest";
const faux = vi.hoisted(() => ({ session: null, n: 0, antwort: null, auth: null }));
vi.mock("../../supabase.js", () => ({ supabase: {
  from: () => { const api = { select: () => api, eq: () => api, in: () => { faux.n += 1; const p = Promise.resolve(faux.antwort()); return Object.assign(p, { abortSignal: (s) => Promise.race([p, new Promise((_, no) => s.addEventListener("abort", () => no(new Error("AbortError"))))]) }); } }; return api; },
  auth: { getSession: async () => ({ data: { session: faux.session } }), onAuthStateChange: (cb) => { faux.auth = cb; return { data: { subscription: {} } }; } },
} }));
const TOT = () => ({ data: null, error: { message: "Failed to fetch" }, status: 0 }), GUT = () => ({ data: [{ key: "read_from", value: { start_wiederholt_1223: "an", probe: "an" } }], error: null, status: 200 });
async function auf({ gemerkt = true, session = { user: { id: "u-1" } }, antwort = TOT } = {}) {
  vi.resetModules(); const m = new Map(gemerkt ? [["v2:schalter_gemerkt", JSON.stringify({ start_wiederholt_1223: "an" })]] : []);
  vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
  vi.stubGlobal("window", { storage: {}, navigator: { onLine: true }, addEventListener() {}, removeEventListener() {} }); vi.spyOn(console, "warn").mockImplementation(() => {});
  Object.assign(faux, { session, n: 0, antwort }); (await import("../../lib/storage.js")).setDemo(false); const F = await import("../backendFlag.js");
  vi.useFakeTimers(); vi.stubGlobal("AbortSignal", { timeout: (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; } }); F.schalterAn("probe"); await vi.dynamicImportSettled(); await vi.advanceTimersByTimeAsync(1); return F;
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("la carte des clés après une panne à l'ouverture", () => {
  it("tombée : redemandée au bout de 15 à 20 s ; lue : les clés valent, plus de demande avant la minuterie de 5 min", async () => {
    const F = await auf(); expect(faux.n).toBe(1); expect(F.schalterAn("probe")).toBe(false); faux.antwort = GUT; await vi.advanceTimersByTimeAsync(20_100); expect(faux.n).toBe(2); expect(F.schalterAn("probe")).toBe(true);
    await vi.advanceTimersByTimeAsync(200_000); expect(faux.n).toBe(2);
  });
  it("première demande suspendue sans fin : la suivante part quand même", async () => {
    const F = await auf({ antwort: () => new Promise(() => {}) }); faux.antwort = GUT; await vi.advanceTimersByTimeAsync(29_000); expect(faux.n, "jamais deux à la fois").toBe(1); await vi.advanceTimersByTimeAsync(17_000); expect(faux.n).toBe(2); expect(F.schalterAn("probe")).toBe(true);
  });
  it("l'écran de panne la demande avec le profil : jamais deux en moins de 8 s, jamais une fois lue", async () => {
    const F = await auf(); F.karteErneut(); await vi.advanceTimersByTimeAsync(0); expect(faux.n).toBe(1); await vi.advanceTimersByTimeAsync(9000); faux.antwort = GUT; F.karteErneut(); F.karteErneut(); await vi.advanceTimersByTimeAsync(1); expect(faux.n).toBe(2);
    await vi.advanceTimersByTimeAsync(60_000); F.karteErneut(); await vi.advanceTimersByTimeAsync(1); expect(faux.n).toBe(2);
  });
  it("sans session, ou déconnecté entre-temps : aucune demande", async () => {
    await auf({ session: null }); await vi.advanceTimersByTimeAsync(120_000); expect(faux.n).toBe(0);
    await auf(); expect(faux.n).toBe(1); faux.auth("SIGNED_OUT", null); await vi.advanceTimersByTimeAsync(120_000); expect(faux.n).toBe(1);
  });
  it("clé absente de l'appareil : redemandée quand même (K5, sans clé), au plus dix fois en 5 minutes, et plus une fois lue", async () => {
    const F = await auf({ gemerkt: false }); await vi.advanceTimersByTimeAsync(14_000); expect(faux.n).toBe(1); await vi.advanceTimersByTimeAsync(281_000); expect(faux.n).toBeGreaterThan(1); expect(faux.n).toBeLessThanOrEqual(10);
    faux.antwort = GUT; await vi.advanceTimersByTimeAsync(61_000); expect(F.schalterAn("probe")).toBe(true); const n = faux.n; await vi.advanceTimersByTimeAsync(200_000); expect(faux.n).toBeLessThanOrEqual(n + 1);
  });
});
