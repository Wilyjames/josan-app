// S-INDEX-13 (11.11.2026, A.l-supakv) — setMitEntfernen sans attente : relire la VERSION seule, pas la valeur
// entière (clés-listes de plusieurs Mo). Faute de M2.s-index (bus 20261111T041551Z-M2_s-index-A_l-supakv-d1u0).
// Rouge avant (select "value,version,updated_at"), vert après (select "version,updated_at").
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const DB = { rows: new Map(), selects: [], rpc: [] };
function abfrage(tabelle) {
  const st = { cols: "", key: null };
  const lauf = async (einzeln) => {
    if (tabelle === "app_state") DB.selects.push(st.cols);   // 23.12 : la carte des clés (app_config) se lit quand elle veut, elle n'est pas l'objet du banc
    const r = DB.rows.get(st.key);
    const z = r ? Object.fromEntries(Object.entries({ key: st.key, ...r }).filter(([c]) => st.cols.split(",").includes(c))) : null;
    return { data: einzeln ? z : z ? [z] : [], error: null, status: 200 };
  };
  const b = { select(c) { st.cols = c; return b; }, eq(c, v) { if (c === "key") st.key = v; return b; }, in() { return b; },
    not() { return b; }, neq() { return b; }, like() { return b; }, order() { return b; }, limit() { return b; }, gt() { return b; }, abortSignal() { return b; },
    maybeSingle() { return lauf(true); }, then(ok, no) { return lauf(false).then(ok, no); } };
  return b;
}
function rpc(name, args) {
  DB.rpc.push([name, args]);
  const lauf = async () => name === "app_state_setzen_mit_entfernen"
    ? { data: { ok: true, version: Number(args.p_version) + 1 }, error: null, status: 200 }
    : { data: null, status: 404, error: { code: "PGRST202", message: "not found" } };
  const p = { abortSignal() { return p; }, then(ok, no) { return lauf().then(ok, no); } };
  return p;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (t) => abfrage(t), rpc: (n, a) => rpc(n, a),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      getSession: async () => ({ data: { session: { user: { id: "konto-x" } } } }),
      refreshSession: async () => ({ data: { session: null }, error: null }), signOut: async () => ({}) },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: () => {},
  }),
}));

beforeEach(async () => {
  vi.resetModules(); DB.rows.clear(); DB.selects.length = 0; DB.rpc.length = 0;
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  const { supabaseSpeicher } = await import("../../supabase.js");
  DB.rows.set("state:probe-liste", { value: JSON.stringify({ gross: "x".repeat(10000) }), version: 7, updated_at: "2026-11-11T08:00:00.000Z" });
  await supabaseSpeicher.get("state:probe-liste");   // la colonne `version` est connue (versionSpalteDa)
  DB.selects.length = 0;
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("S-INDEX-13 — setMitEntfernen sans attente", () => {
  it("relit la version par kopf (sans la colonne value) et écrit sur cette version", async () => {
    const { supabaseSpeicher } = await import("../../supabase.js");
    const r = await supabaseSpeicher.setMitEntfernen("state:probe-liste", JSON.stringify({ gross: "" }), undefined, ["a"], "test");
    expect(DB.selects).toEqual(["version,updated_at"]);
    expect(DB.rpc.find(([n]) => n === "app_state_setzen_mit_entfernen")[1].p_version).toBe(7);
    expect(r).toEqual({ version: 8 });
  });
  it("ligne absente : retombe sur get puis set, comme avant", async () => {
    const { supabaseSpeicher } = await import("../../supabase.js");
    const set = vi.spyOn(supabaseSpeicher, "set").mockResolvedValue({ version: 1 });
    await supabaseSpeicher.setMitEntfernen("state:probe-neu", "{}", undefined, ["a"], "test");
    expect(set).toHaveBeenCalledTimes(1);
  });
});
