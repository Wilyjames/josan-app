// 23.12.2026 · A5 + K5 — app_config PAS ENCORE LUE : la cloche attend sur l'appareil, puis part en lot, dans la table, une seule fois.
// Le vrai repository et le vrai backendFlag ; seul le client Supabase est un faux.
import { it, expect, beforeEach, afterEach, vi } from "vitest";
const S = vi.hoisted(() => ({ rufe: [], tisch: [], app: 503 }));
vi.mock("../../../supabase.js", () => {
  const antwort = async () => (S.app === 200 ? { data: [{ key: "read_from", value: { notifications: "tables", "notifications:kv": "aus" } }], error: null, status: 200 } : { data: null, error: { message: "Störung" }, status: 503 });
  const frage = { select: () => frage, in: () => frage, eq: () => frage, abortSignal: () => frage, maybeSingle: () => frage, then: (a, b) => antwort().then(a, b) };
  return { supabase: { from: () => frage, auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    functions: { invoke: async (nom) => { S.rufe.push(nom); return { data: {}, error: null }; } },
    rpc: async (nom, a) => { if (nom === "push_kette_bereit") return { data: { bereit: true, eingerichtet: true }, error: null, status: 200 }; if (/^glocke_senden$/.test(nom)) { S.rufe.push(nom); S.tisch.push(...a.p_liste.map((n) => n.id)); } return { data: nom === "glocke_unveraendert_lesen" ? {} : { geschrieben: 1, empfaenger: 1 }, error: null, status: 200 }; } } };
});
const SP = {};
beforeEach(() => { vi.resetModules(); Object.assign(S, { rufe: [], tisch: [], app: 503 }); for (const k of Object.keys(SP)) delete SP[k];
  vi.stubEnv("VITE_VAPID_PUBLIC_KEY", "B" + "A".repeat(86));
  const ls = { getItem: (k) => SP[k] ?? null, setItem: (k, v) => { SP[k] = String(v); }, removeItem: (k) => { delete SP[k]; } }; vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("window", { localStorage: ls, storage: {}, location: { hostname: "x" }, addEventListener() {}, removeEventListener() {}, dispatchEvent() {} });
  vi.useFakeTimers(); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const LISTE = Array.from({ length: 106 }, (_, i) => ({ id: "x:" + i, an: "ma:m" + i, typ: "zuweisung", titel: "Neue Schicht " + i }));
async function app() { const s = await import("../../../lib/storage.js"); s.setDemo(false); for (const k of Object.keys(s.MEM)) delete s.MEM[k]; const r = await import("../repository.js"); r.notificationsBackend(); await vi.advanceTimersByTimeAsync(50); return { ...r, MEM: s.MEM }; }

it("106 gestes sans réglages : 0 appel, rien dans l'ancienne copie ; à l'arrivée des réglages 2 appels, chaque cloche une fois", async () => {
  const r = await app(); const p = Promise.all(LISTE.map((n) => r.notificationsRepository.sende(n))); await vi.advanceTimersByTimeAsync(5000); await p;
  expect(S.rufe).toEqual([]); expect(r.MEM["state:notifv2"]).toBeUndefined();
  S.app = 200; await vi.advanceTimersByTimeAsync(60_000);
  expect(S.rufe).toEqual(["glocke_senden", "glocke_senden"]); expect(S.tisch).toEqual(LISTE.map((n) => n.id));
  await vi.advanceTimersByTimeAsync(600_000); expect(S.tisch.length).toBe(106);
});
it("l'app est fermée avant : la cloche part à l'ouverture suivante", async () => {
  const r = await app(); const p = r.notificationsRepository.sendeAlle(LISTE); await vi.advanceTimersByTimeAsync(5000); await p; vi.clearAllTimers();
  vi.resetModules(); S.app = 200; const b = await app(); await b.glockenNachholen(); await vi.advanceTimersByTimeAsync(5000);
  expect(S.tisch.length).toBe(106); expect(S.rufe.length).toBeLessThanOrEqual(2); expect(S.rufe).not.toContain("notify");
});
