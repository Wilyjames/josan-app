// LOTS-RESTES · 26.12.2026 — Wily und die Abwesenheiten der Einsatzleitung, über die ECHTE Lesetür (src/supabase.js, storage.js, leseAbgelehnt.js ; nur createClient ist nachgebaut).
//  app_state zeigt ihr keine Zeile, app_state_lesbar sagt nein, ihre Sicht kommt aus app_state_eigen_lesen. Fällt diese Lesung oder ist sie langsam, darf daraus nie « kein Recht » werden :
//  sonst käme ein Plan ohne Urlaube. Erfundene Daten.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const FREI = [{ id: "u1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "m1" }], DB = { teil: null, tuer: null, lesbar: null, rpc: [] }, ok = (data) => ({ data, error: null, status: 200 }), tot = (code = "57014", status = 500) => ({ data: null, error: { code, message: "timeout" }, status });
const kette = (lauf) => { const b = { then: (a, n) => lauf().then(a, n), maybeSingle: () => lauf() }; for (const k of ["select", "eq", "in", "not", "like", "order", "limit", "gt", "abortSignal"]) b[k] = () => b; return b; };
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({
  from: () => ({ ...kette(async () => ok(null)) }),
  rpc: (n, a) => { DB.rpc.push(n); return kette(async () => (n === "app_state_eigen_lesen" ? DB.teil(a.p_key) : n === "app_state_lesbar" ? DB.lesbar(a.p_key) : /^kv_tabellen_lesen/.test(n) ? DB.tuer(a.p_keys) : tot("PGRST202", 404))); },
  auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: { session: { user: { id: "konto-1" } } } }), refreshSession: async () => ({ data: { session: null }, error: null }), signOut: async () => ({}) },
  channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: () => {},
}) }));
const sicht = (v) => ok({ value: JSON.stringify(v), version: 3 }), woche = { tag: "KW49", monday: "2026-11-30", baustellen: [] };
let W, AS;
beforeEach(async () => {
  vi.resetModules(); const ls = new Map(); DB.rpc.length = 0; DB.tuer = () => tot(); DB.teil = () => sicht(FREI); DB.lesbar = () => ok(false);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true }); vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "log").mockImplementation(() => {});
  await import("../../../supabase.js"); (await import("../../../lib/storage.js")).setDemo(false); AS = await import("../../v2/anschluss/appStand.js"); W = await import("../wily.js");
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const plan = (frist = 4000) => { AS._appStandLeeren(); return W.standVon({ welt: { data: { weeks: [woche], stammdaten: {} } } }, null, { dazu: async () => { AS.appStandMelden({ weeks: [woche], sd: {}, verf: null, antraege: null, qualis: [] }, { an: () => true }); }, frist }); };
const spaet = (ms, x) => new Promise((r) => setTimeout(() => r(x), ms));
describe("Einsatzleitung : app_state_lesbar sagt nein, die Abwesenheiten liest sie über ihre Sicht", () => {
  it("die Sicht antwortet : der Plan rechnet mit den Abwesenheiten", async () => { const s = await plan(); expect(s.antraege).toEqual(FREI); expect(s.zu).toBeUndefined(); expect(DB.rpc).toContain("app_state_eigen_lesen"); }, 60000);
  it("die Sicht antwortet spät : gewartet, dann mit den Abwesenheiten", async () => { DB.teil = () => spaet(900, sicht(FREI)); const s = await plan(); expect(s.antraege).toEqual(FREI); expect(s.zu).toBeUndefined(); }, 60000);
  it("sechs Lesungen, langsamer als die Frist : nie ein Plan ohne die Abwesenheiten", async () => { DB.teil = () => spaet(600, sicht(FREI)); const e = []; for (let i = 0; i < 6; i++) e.push(await plan(150)); expect(e[0]).toEqual({ knapp: ["Abwesenheiten"] }); for (const s of e) { expect(s.zu).toBeUndefined(); expect(s.knapp ? FREI : s.antraege).toEqual(FREI); } /* eine laufende Lesung wird geteilt : die späteren können sie schon haben */ }, 60000);
  it.each([["Zeitüberschreitung am Server", () => tot()], ["Verbindung weg", () => { throw new TypeError("Failed to fetch"); }], ["503", () => tot("", 503)]])("die Sicht fällt (%s) : kein Plan, kein « nicht einsehbar »", async (_n, f) => { DB.teil = f; expect(await plan(1500)).toEqual({ knapp: ["Abwesenheiten"] }); }, 60000);
  it("wer wirklich kein Recht hat, behält seine Pläne und liest es", async () => { DB.teil = () => ok(null); const s = await plan(); expect(s.zu).toEqual(["Abwesenheiten"]); expect(s.knapp).toBeUndefined(); }, 60000);
  it("die Frage nach dem Recht bleibt ohne Antwort : kein Plan", async () => { DB.teil = () => ok(null); DB.lesbar = () => tot(); expect(await plan(1500)).toEqual({ knapp: ["Abwesenheiten"] }); }, 60000);
});
