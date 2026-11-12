// ============================================================
//  M3.perf-double (11.11.2026) — FAUTE perf « lecture double » — banc ROUGE voulu.
//
//  Mesuré (scripts/r33/boot-bank, einsatzleiter, --rundgang, CPU ×4, RTT 250 ms, 2e tour, mêmes clés
//  déjà lues dans la session) : 22 appels de part (rpc app_state_eigen_viele_lesen / eigen_lesen) partent
//  APRÈS la réponse de la lecture des lignes (GET app_state key=in.(…)) sur les MÊMES clés, 63 vues,
//  ≈ 4,6 s d'attente en série. Deux causes dans la porte (src/supabase.js, lib/kvEigen.js, lib/eigenVorab.js) :
//   1. la part revenue VIDE (clé jamais écrite, ou projection vide pour ce profil) n'est retenue nulle part
//      (`eigenGelesen.vergessen`) : chaque ouverture refait ligne PUIS part ;
//   2. la part anticipée (PR-dispo-l-02, clés déjà lues en part) n'est prise que si elle couvre TOUTES les
//      lignes absentes ; sinon le lot entier repart en série — les clés anticipées sont lues DEUX fois.
//  LA RÈGLE ATTENDUE : rien ne change de ce qui est lu (la part n'est prise que pour une ligne revenue
//  absente, même RPC, même RLS) ; seulement QUAND et COMBIEN de fois.
//  Joue le VRAI src/supabase.js + storage.js (seul createClient est feint). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenSchluessel } from "../../lib/kvEigen.js";

const VOLL = "state:antraege", LEER = "state:monatsabschluss", LEER2 = "state:fuelreq", OFFEN = "state:dispoprofiles";
const DB = { rows: new Map(), cache: new Set(), teile: new Map(), rpc: [], log: [], halt: null };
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
const teil = (k) => (DB.teile.has(k) ? DB.teile.get(k) : null);
function rpc(name, args) {
  DB.rpc.push([name, [].concat(args && (args.p_keys || args.p_key))]);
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
  DB.rows.clear(); DB.cache.clear(); DB.teile.clear(); DB.rpc.length = 0; DB.log.length = 0; DB.halt = null;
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
  // VOLL : ligne cachée, part pleine · LEER, LEER2 : ligne absente/cachée, part vide · OFFEN : ligne lisible
  DB.rows.set(VOLL, { value: JSON.stringify({ entier: VOLL }), version: 3, updated_at: "2026-11-11T08:00:00.000Z" }); DB.cache.add(VOLL);
  DB.teile.set(VOLL, { value: JSON.stringify({ part: VOLL }), version: 3 });
  DB.rows.set(OFFEN, { value: JSON.stringify({ entier: OFFEN }), version: 5, updated_at: "2026-11-11T08:00:00.000Z" });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const magasin = () => globalThis.window.storage;
const parts = () => DB.rpc.filter(([n]) => n.startsWith("app_state_eigen"));
/** Lance `f`, retient la réponse des lignes et dit si une part est partie AVANT elle. */
async function uneVague(f) {
  DB.log.length = 0; DB.rpc.length = 0;
  let los; DB.halt = new Promise((r) => { los = r; });
  const p = f();
  for (let i = 0; i < 30 && !DB.log.includes("part:départ"); i++) await new Promise((r) => setTimeout(r, 0));
  const avant = DB.log.includes("part:départ");
  los(); DB.halt = null;
  return { avant, aus: await p };
}

describe("M3.perf-double — témoins (verts avant et après)", () => {
  it("1re lecture : lignes, puis part — la part VIDE rend « absent », la part pleine est rendue", async () => {
    const o = await magasin().getViele([VOLL, LEER]);
    expect(JSON.parse(o[VOLL].value)).toEqual({ part: VOLL });
    expect(o[LEER]).toBeUndefined();
    expect(DB.log.indexOf("part:départ")).toBeGreaterThan(DB.log.indexOf("lignes:réponse"));
  });
  it("ligne lisible : jamais de part, ni à la 1re ni à la 2e lecture", async () => {
    await magasin().getViele([OFFEN]); await magasin().getViele([OFFEN]); await magasin().get(OFFEN);
    expect(parts()).toHaveLength(0);
  });
  it("part vide retenue, puis la ligne NAÎT lisible : la ligne est rendue, pas la part", async () => {
    await magasin().getViele([LEER]);
    DB.rows.set(LEER, { value: JSON.stringify({ entier: LEER }), version: 1, updated_at: "2026-11-11T09:00:00.000Z" });
    DB.teile.set(LEER, { value: JSON.stringify({ part: LEER }), version: 1 });
    const o = await magasin().getViele([LEER]);
    expect(JSON.parse(o[LEER].value)).toEqual({ entier: LEER });
    const g = await magasin().get(LEER);
    expect(JSON.parse(g.value)).toEqual({ entier: LEER });
  });
  it("part vide retenue, puis la part se REMPLIT (ligne toujours cachée) : la part est rendue", async () => {
    DB.cache.add(LEER); DB.rows.set(LEER, { value: "{}", version: 1, updated_at: "2026-11-11T08:00:00.000Z" });
    await magasin().getViele([LEER]);
    DB.teile.set(LEER, { value: JSON.stringify({ part: LEER }), version: 2 });
    const o = await magasin().getViele([LEER]);
    expect(JSON.parse(o[LEER].value)).toEqual({ part: LEER });
  });
});

describe("M3.perf-double — ROUGE : la 2e ouverture lit en UNE vague, chaque part une fois", () => {
  it("cause 2 · getViele : clé à part VIDE déjà constatée → la part part AVEC les lignes", async () => {
    await magasin().getViele([LEER, LEER2]);
    const { avant, aus } = await uneVague(() => magasin().getViele([LEER, LEER2]));
    expect(aus[LEER]).toBeUndefined();
    expect(avant).toBe(true);
    expect(parts()).toHaveLength(1);
  });
  it("cause 2 · get : clé à part VIDE déjà constatée → la part part AVEC la ligne", async () => {
    await magasin().get(LEER);
    const { avant, aus } = await uneVague(() => magasin().get(LEER));
    expect(aus).toBeNull();
    expect(avant).toBe(true);
    expect(parts()).toHaveLength(1);
  });
  it("cause 1 · getViele : part anticipée qui ne couvre qu'une partie → chaque clé lue en part UNE fois", async () => {
    await magasin().getViele([VOLL]);            // VOLL : lue en part (marquée)
    const { aus } = await uneVague(() => magasin().getViele([VOLL, LEER]));   // LEER : jamais vue
    expect(JSON.parse(aus[VOLL].value)).toEqual({ part: VOLL });
    const fois = parts().flatMap(([, ks]) => ks).filter((k) => k === VOLL).length;
    expect(fois).toBe(1);
  });
});
