// ============================================================
//  H2 · grappe « lecture » (06.11.2026) — la doublure commune des quatre bancs.
//
//  Joue le VRAI `src/supabase.js` et le vrai `lib/storage.js` ; seul
//  `createClient` est feint : une table app_state en mémoire (avec version et
//  heure), des lectures qu'on fait tomber à volonté (`DB.lesenFaellt`), une
//  RLS qu'on règle clé par clé (`DB.verborgen` : la ligne est cachée, la part
//  vient de la RPC app_state_eigen_lesen, `DB.teile`), et les RPC
//  app_state_eigen_lesen / app_state_eigen_schreiben comptées. Aucun réseau,
//  aucune base. L'état vit sur `globalThis` : il survit à `vi.resetModules()`.
//  DONNÉES INVENTÉES.
// ============================================================
export const DB = (globalThis.__H2_LECTURE_DB ||= {
  rows: new Map(), allers: [], rpc: [], abos: [], lesenFaellt: new Set(), verborgen: new Set(), teile: new Map(), uhr: 0,
});
export const uhrAm = () => new Date(Date.UTC(2026, 10, 6, 9, 0, DB.uhr++)).toISOString();
export function dbLeeren() {
  DB.rows.clear(); DB.allers.length = 0; DB.rpc.length = 0; DB.abos.length = 0;
  DB.lesenFaellt.clear(); DB.verborgen.clear(); DB.teile.clear(); DB.schreibenFaellt = false; DB.konfigFaellt = false;
}
const spalten = (sel, r, key) => {
  const o = {};
  for (const c of String(sel || "value").split(",").map((x) => x.trim())) o[c] = c === "key" ? key : r[c];
  return o;
};
function abfrage(tabelle) {
  const st = { op: "select", sel: "", eq: {}, is: {}, in: null, p: null };
  const lauf = async (einzeln) => {
    await Promise.resolve();
    if (tabelle === "app_config" && DB.konfigFaellt) return { data: null, status: 503, error: { code: "", message: "Störung (H2-Doublure)" } };
    if (tabelle !== "app_state") return { data: einzeln ? null : [], error: null, status: 200 };
    DB.allers.push({ op: st.op, sel: st.sel, eq: { ...st.eq }, p: st.p });
    if (st.op === "select") {
      if (st.eq.key != null && DB.lesenFaellt.has(st.eq.key) && /value/.test(st.sel)) return { data: null, status: 503, error: { code: "", message: "upstream connect error (H2-Doublure)" } };
      let z = [...DB.rows.entries()].filter(([k]) => !DB.verborgen.has(k));
      if (st.in) z = z.filter(([k]) => st.in.includes(k));
      if (st.eq.key != null) z = z.filter(([k]) => k === st.eq.key);
      const data = z.map(([k, r]) => spalten(st.sel, r, k));
      return { data: einzeln ? data[0] || null : data, error: null, status: 200 };
    }
    if (st.op === "update") {
      const r = DB.rows.get(st.eq.key);
      const passt = r && !DB.verborgen.has(st.eq.key) && (("version" in st.eq) ? r.version === st.eq.version : ("version" in st.is) ? r.version == null : true);
      if (!passt) return { data: [], error: null, status: 200 };
      Object.assign(r, st.p, { updated_at: uhrAm() });
      return { data: [{ version: r.version }], error: null, status: 200 };
    }
    if (st.op === "insert") {
      if (DB.rows.has(st.p.key)) return { data: null, status: 409, error: { code: "23505", message: "duplicate key value violates unique constraint" } };
      DB.rows.set(st.p.key, { value: st.p.value, version: st.p.version, updated_at: uhrAm() });
      return { data: [{ version: st.p.version }], error: null, status: 201 };
    }
    if (st.op === "upsert") {
      const r = DB.rows.get(st.p.key) || { version: null };
      DB.rows.set(st.p.key, { ...r, value: st.p.value, updated_at: uhrAm() });
      return { data: null, error: null, status: 201 };
    }
    return { data: null, status: 400, error: { code: "x", message: "?" } };
  };
  const b = {
    select(sel) { if (st.op === "select") st.sel = sel; return b; },
    update(p) { st.op = "update"; st.p = p; return b; },
    insert(p) { st.op = "insert"; st.p = p; return b; },
    upsert(p) { st.op = "upsert"; st.p = p; return b; },
    eq(c, v) { st.eq[c] = v; return b; }, is(c, v) { st.is[c] = v; return b; }, in(_c, v) { st.in = v; return b; },
    neq() { return b; }, like() { return b; }, gt() { return b; }, not() { return b; }, order() { return b; }, limit() { return b; },
    gte() { return b; }, lte() { return b; }, filter() { return b; }, abortSignal() { return b; }, setHeader() { return b; },
    maybeSingle() { return lauf(true); },
    then(ok, nein) { return lauf(false).then(ok, nein); },
  };
  return b;
}
function rpc(name, args) {
  const lauf = async () => {
    await Promise.resolve();
    DB.rpc.push({ name, args });
    if (name === "app_state_eigen_lesen") {
      const r = DB.rows.get(args.p_key);
      if (!DB.teile.has(args.p_key)) return { data: null, error: null, status: 200 };
      return { data: { value: DB.teile.get(args.p_key), version: r ? r.version : null }, error: null, status: 200 };
    }
    if (name === "app_state_eigen_schreiben" && DB.schreibenFaellt) return { data: null, status: 503, error: { code: "", message: "upstream connect error (H2-Doublure)" } };
    if (name === "app_state_eigen_schreiben") return { data: { version: (DB.rows.get(args.p_key) || { version: 0 }).version }, error: null, status: 200 };
    return { data: null, status: 404, error: { code: "PGRST202", message: "not found" } };
  };
  const p = { gt() { return p; }, filter() { return p; }, order() { return p; }, limit() { return p; }, abortSignal() { return p; }, setHeader() { return p; },
    then(ok, nein) { return lauf().then(ok, nein); } };
  return p;
}
export function supabaseDoublure() {
  return {
    createClient: () => ({
      from: (t) => abfrage(t),
      rpc: (n, a) => rpc(n, a),
      auth: {
        onAuthStateChange: (cb) => { DB.abos.push(cb); return { data: { subscription: { unsubscribe() {} } } }; },
        getSession: async () => ({ data: { session: { user: { id: "konto-1" } } } }),
        refreshSession: async () => ({ data: { session: null }, error: null }),
        signOut: async () => ({}),
      },
      channel: () => { const k = { on() { return k; }, subscribe() { return k; } }; return k; },
      removeChannel: () => {},
    }),
  };
}
/** Globales du navigateur, en mémoire ; rend le localStorage feint. */
export function weltAufbauen(vi, ls = new Map()) {
  const localStorage = {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  };
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("sessionStorage", { getItem: () => null, setItem() {}, removeItem() {} });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "" }, localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  return { ls };
}
/** Charge supabase.js (qui pose window.storage) puis storage.js, compte « konto-1 » connecté. */
export async function laden() {
  const SB = await import("../../supabase.js");
  for (const cb of DB.abos) cb("INITIAL_SESSION", { user: { id: "konto-1" } });
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  return { SB, S };
}
export const zeile = (key) => { const r = DB.rows.get(key); return r ? { ...r, wert: JSON.parse(r.value) } : null; };
export const fremdSchreiben = (key, wert) => { const r = DB.rows.get(key); DB.rows.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1, updated_at: uhrAm() }); };
export const datei = (ls, k) => { const v = ls.get(k); return v == null ? null : JSON.parse(v); };
