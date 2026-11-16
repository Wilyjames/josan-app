// S-INDEX-16 (11.11.2026, A.l-supakv) — window.storage.schluesselPraefix : les clés seules d'une famille.
// Rouge avant (méthode absente), vert après. Faute de A.l-storage (bus 20261111T084604Z-A_l-storage-A_l-supakv-dsry).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const DB = { rows: new Map(), rpc: [], selects: [], tuer: true, fehler: null };
function abfrage() {
  const st = { cols: "" };
  const b = { select(c) { st.cols = c; return b; }, eq() { return b; }, in() { return b; }, not() { return b; }, neq() { return b; },
    like() { return b; }, gte() { return b; }, lte() { return b; }, lt() { return b; }, gt() { return b; }, filter() { return b; },
    order() { return b; }, limit() { return b; }, abortSignal() { return b; },
    maybeSingle() { return Promise.resolve({ data: null, error: null, status: 200 }); },
    then(ok, no) { DB.selects.push(st.cols); return Promise.resolve({ data: [...DB.rows].map(([key, value]) => ({ key, value })), error: null, status: 200 }).then(ok, no); } };
  return b;
}
function rpc(name, args) {
  DB.rpc.push(name);
  let lauf;
  if (name === "app_state_praefix_schluessel") lauf = async () => DB.fehler ? { data: null, error: DB.fehler, status: 500 }
    : DB.tuer ? { data: [...DB.rows.keys()].filter((k) => k.startsWith(args.p_praefix)).map((key) => ({ key })), error: null, status: 200 }
    : { data: null, error: { code: "PGRST202", message: "not found" }, status: 404 };
  else if (name === "app_state_praefix_lesen") lauf = async () => ({ data: [...DB.rows].filter(([k]) => k.startsWith(args.p_praefix)).map(([key, value]) => ({ key, value })), error: null, status: 200 });
  else lauf = async () => ({ data: null, error: { code: "PGRST202", message: "not found" }, status: 404 });
  const p = { abortSignal() { return p; }, gt() { return p; }, filter() { return p; }, order() { return p; }, limit() { return p; }, then(ok, no) { return lauf().then(ok, no); } };
  return p;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => abfrage(), rpc: (n, a) => rpc(n, a),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      getSession: async () => ({ data: { session: { user: { id: "konto-x" } } } }),
      refreshSession: async () => ({ data: { session: null }, error: null }), signOut: async () => ({}) },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: () => {},
  }),
}));

let SB;
beforeEach(async () => {
  vi.resetModules(); DB.rows.clear(); DB.rpc.length = 0; DB.selects.length = 0; DB.tuer = true; DB.fehler = null;
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  ({ supabaseSpeicher: SB } = await import("../../supabase.js"));
  for (const k of ["backup:vor_wiederherstellung:g:1", "backup:vor_wiederherstellung:g:2", "backup:vor_wiederherstellung:x", "state:autre"]) DB.rows.set(k, "x".repeat(1000));
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("S-INDEX-16 — schluesselPraefix", () => {
  it("existe et rend les clés de la famille par la RPC des clés seules, sans aucune valeur", async () => {
    expect(typeof SB.schluesselPraefix).toBe("function");
    const r = await SB.schluesselPraefix("backup:vor_wiederherstellung:g:");
    expect(r).toEqual({ schluessel: ["backup:vor_wiederherstellung:g:1", "backup:vor_wiederherstellung:g:2"], abgeschnitten: false });
    expect(DB.rpc).toEqual(["app_state_praefix_schluessel"]);
    expect(DB.selects).toEqual([]);
  });
  it("RPC absente : retombe sur getPraefix (comme avant), même forme", async () => {
    DB.tuer = false;
    const r = await SB.schluesselPraefix("backup:vor_wiederherstellung:g:");
    expect(r.schluessel).toEqual(["backup:vor_wiederherstellung:g:1", "backup:vor_wiederherstellung:g:2"]);
    expect(r.abgeschnitten).toBe(false);
  });
  it("garde : préfixe vide ou joker → lève ; erreur serveur → lève (illisible n'est pas vide)", async () => {
    await expect(SB.schluesselPraefix("")).rejects.toThrow();
    await expect(SB.schluesselPraefix("backup:%")).rejects.toThrow();
    DB.fehler = { code: "57014", message: "timeout" };
    await expect(SB.schluesselPraefix("backup:")).rejects.toBeTruthy();
  });
});
