// ============================================================
//  Z1 Q11 suite (13.12) — app_state_eigen_viele_lesen UNE fois par lecture groupée.
//  Mesure (docs/z1-rapports/q11-perf-1213.md) : à l'ouverture de Wochenplan / Kraftstoff, deux appels de part
//  dans la MÊME lecture groupée (getViele) : la part anticipée (clés déjà lues en part, PR-dispo-l-02) puis,
//  après les lignes, une seconde part pour les clés partagées jamais vues (absentes). Désormais, QUAND la part
//  anticipée part de toute façon, elle emmène les clés partagées dont la ligne n'a jamais été vue lisible par
//  ce compte : un appel au lieu de deux. Règle de prise inchangée (part prise seulement si la ligne est absente) ;
//  sans part anticipée, rien de plus (ligne lisible : jamais de part — témoin m3-perf-double).
//  Harnais repris de l-supakv-1111/pr-dispo-l-02-part-mit-zeilen.test.js (vrai supabase.js + storage.js,
//  seul createClient feint). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenSchluessel } from "../../lib/kvEigen.js";

const CONF2 = "state:conf2", DURCH = "state:durchfuehrung", NEU = "state:unterkunft";
const DB = { rows: new Map(), cache: new Set(), rpc: [], log: [], halt: null };
const versteckt = (k) => eigenSchluessel(k) && DB.cache.has(k);

function abfrage(tabelle) {
  const st = { in: null, key: null };
  const lauf = async (einzeln) => {
    if (tabelle !== "app_state") return { data: einzeln ? null : [], error: null, status: 200 };
    DB.log.push("lignes:départ");
    if (DB.halt) await DB.halt;
    DB.log.push("lignes:réponse");
    if (st.in) return { data: st.in.filter((k) => DB.rows.has(k) && !versteckt(k)).map((k) => ({ key: k, ...DB.rows.get(k) })), error: null, status: 200 };
    const r = DB.rows.get(st.key);
    return { data: r && !versteckt(st.key) ? r : null, error: null, status: 200 };
  };
  const b = { select() { return b; }, eq(c, v) { if (c === "key") st.key = v; return b; }, in(c, v) { st.in = v; return b; },
    not() { return b; }, neq() { return b; }, like() { return b; }, order() { return b; }, limit() { return b; }, gt() { return b; }, abortSignal() { return b; },
    maybeSingle() { return lauf(true); }, then(ok, no) { return lauf(false).then(ok, no); } };
  return b;
}
const teil = (k) => { const r = DB.rows.get(k); return r ? { value: JSON.stringify({ part: k }), version: r.version } : null; };
function rpc(name, args) {
  DB.rpc.push([name, args && (args.p_keys || args.p_key)]);
  if (name.startsWith("app_state_eigen")) DB.log.push("part:départ");
  const lauf = async () => {
    if (name === "app_state_eigen_viele_lesen") { const aus = {}; for (const k of args.p_keys) aus[k] = teil(k); return { data: aus, error: null, status: 200 }; }
    if (name === "app_state_eigen_lesen") return { data: teil(args.p_key), error: null, status: 200 };
    return { data: null, status: 404, error: { code: "PGRST202", message: "not found" } };
  };
  const p = { abortSignal() { return p; }, then(ok, no) { return lauf().then(ok, no); } };
  return p;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (t) => abfrage(t), rpc: (n, a) => rpc(n, a),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      getSession: async () => ({ data: { session: { user: { id: "konto-el" } } } }),
      refreshSession: async () => ({ data: { session: null }, error: null }), signOut: async () => ({}) },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: () => {},
  }),
}));

let ls;
beforeEach(async () => {
  vi.resetModules();
  DB.rows.clear(); DB.cache.clear(); DB.rpc.length = 0; DB.log.length = 0; DB.halt = null;
  ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  ls.set("josan:letzteRolle", "einsatzleiter");
  for (const k of [CONF2, DURCH, NEU]) { DB.rows.set(k, { value: JSON.stringify({ entier: k }), version: 3, updated_at: "2026-11-11T08:00:00.000Z" }); DB.cache.add(k); }
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const magasin = () => globalThis.window.storage;
const teile = () => DB.rpc.filter(([n]) => n.startsWith("app_state_eigen"));

describe("Q11 — une seule part par lecture groupée", () => {
  it("clé déjà lue en part + clé partagée jamais vue (cachée) : UN appel de part, avec les deux clés ; résultat = les parts", async () => {
    await magasin().getViele([CONF2]);   // CONF2 : lue en part une fois (marquée)
    DB.rpc.length = 0; DB.log.length = 0;
    const o = await magasin().getViele([CONF2, NEU]);
    expect(teile()).toHaveLength(1);
    expect(teile()[0][0]).toBe("app_state_eigen_viele_lesen");
    expect([...teile()[0][1]].sort()).toEqual([CONF2, NEU].sort());
    expect(JSON.parse(o[CONF2].value)).toEqual({ part: CONF2 });
    expect(JSON.parse(o[NEU].value)).toEqual({ part: NEU });
  });
  it("même lecture, clé nouvelle LISIBLE : un appel de part, la LIGNE est rendue (prise inchangée) ; ensuite elle ne voyage plus", async () => {
    DB.cache.delete(NEU);
    await magasin().getViele([CONF2]);
    DB.rpc.length = 0;
    const o = await magasin().getViele([CONF2, NEU]);
    expect(teile()).toHaveLength(1);
    expect(JSON.parse(o[NEU].value)).toEqual({ entier: NEU });
    expect(JSON.parse(o[CONF2].value)).toEqual({ part: CONF2 });
    DB.rpc.length = 0;
    await magasin().getViele([CONF2, NEU]);
    expect(teile()).toHaveLength(1);
    expect(teile()[0][1]).toEqual([CONF2]);   // vue lisible : plus jamais emmenée
  });
  it("aucune clé déjà lue en part : pas de part anticipée ; la clé lisible ne coûte aucun appel de part", async () => {
    DB.cache.delete(NEU);
    const o = await magasin().getViele([NEU]);
    expect(teile()).toHaveLength(0);
    expect(JSON.parse(o[NEU].value)).toEqual({ entier: NEU });
  });
  it("aucune clé déjà lue en part, clés cachées : la 1re lecture d'hier (lignes, puis part) — inchangée", async () => {
    const o = await magasin().getViele([CONF2, NEU]);
    expect(DB.log.slice(0, 3)).toEqual(["lignes:départ", "lignes:réponse", "part:départ"]);
    expect(teile()).toHaveLength(1);
    expect(JSON.parse(o[NEU].value)).toEqual({ part: NEU });
  });
});
