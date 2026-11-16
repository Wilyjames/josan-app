// PR-ma-l-02 (11.11.2026, A.l-supakv) — repris tel quel du banc de M2.p-ma-l (src/__tests__/profils-1111/ma-l-einzel-lesung-kaskade.rouge.test.js,
// m2/p-ma-l-1111 @230957b1e6), chemins relatifs inchangés : rouge sur 0ad0c6a6a, vert après.
// ============================================================
//  PROFILS-1111 · M2.p-ma-l (11.11.2026) — PR-ma-l-02 · ROUGE VOULU.
//
//  LA LECTURE D'UNE SEULE CLÉ PARTAGÉE COÛTE DEUX ALLERS-RETOURS EN SÉRIE AU MITARBEITER.
//
//  Mesuré (scripts/profils-1111/ma-l-sonde.mjs, 360×740, CPU ×4, RTT 150 ms, train 30) :
//    Heute  : GET app_state?key=eq.state:nichtkonformitaeten → [] (vide), PUIS rpc/app_state_eigen_lesen ;
//    Tank   : idem pour state:lnanfragen, state:fuhrpark, plan:week:<semaine> ;
//    Urlaub : idem pour state:verwaltung ; connexion : idem pour state:verwaltung.
//  La ligne d'une clé partagée (kvEigen.js, EIGEN_SCHLUESSEL) est TOUJOURS cachée au Mitarbeiter par la RLS :
//  la première requête revient vide, la part ne part qu'APRÈS sa réponse (src/supabase.js:230-234, `return eigenTeil(key, sig)`).
//  Pour plusieurs clés (`getViele`), AUD-D20-G5-003 a déjà fait partir la part AVEC la ligne (lib/eigenVorab.js) ;
//  la lecture d'UNE clé (`get`) est restée en série : ≈ 1 RTT de trop par clé, à la première lecture de chaque écran.
//
//  ATTENDU (ce banc) : profil Mitarbeiter, clé partagée jamais lue → la part est DEMANDÉE avant que la lecture
//  de la ligne ait répondu (même règle que getViele) ; le résultat reste la part ; un autre profil : rien ne change.
//  Joue le VRAI src/supabase.js + storage.js (seul createClient est feint), comme aud-d20-g5-003-eigen-vorab.test.js.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenSchluessel } from "../../lib/kvEigen.js";

const NK = "state:nichtkonformitaeten";
const DB = { rows: new Map(), ma: false, rpc: [], log: [], halt: null };
const versteckt = (k) => DB.ma && eigenSchluessel(k);

function abfrage(tabelle) {
  const st = { in: null, key: null };
  const lauf = async (einzeln) => {
    if (tabelle !== "app_state") return { data: einzeln ? null : [], error: null, status: 200 };
    DB.log.push("zeile:start");
    if (DB.halt) await DB.halt;
    DB.log.push("zeile:ende");
    if (st.in) return { data: st.in.filter((k) => DB.rows.has(k) && !versteckt(k)).map((k) => ({ key: k, ...DB.rows.get(k) })), error: null, status: 200 };
    const r = DB.rows.get(st.key);
    return { data: r && !versteckt(st.key) ? r : null, error: null, status: 200 };
  };
  const b = { select() { return b; }, eq(c, v) { if (c === "key") st.key = v; return b; }, neq() { return b; }, in(c, v) { st.in = v; return b; },
    not() { return b; }, like() { return b; }, order() { return b; }, limit() { return b; }, gt() { return b; }, abortSignal() { return b; },
    maybeSingle() { return lauf(true); }, then(ok, no) { return lauf(false).then(ok, no); } };
  return b;
}
const teil = (k) => { const r = DB.rows.get(k); return r ? { value: JSON.stringify({ teil: k }), version: r.version } : null; };
function rpc(name, args) {
  DB.rpc.push([name, args && (args.p_keys || args.p_key)]);
  if (/^app_state_eigen(_viele)?_lesen$/.test(name)) DB.log.push("teil:start");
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
      getSession: async () => ({ data: { session: { user: { id: "konto-1" } } } }),
      refreshSession: async () => ({ data: { session: null }, error: null }), signOut: async () => ({}) },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: () => {},
  }),
}));

let S, ls;
beforeEach(async () => {
  vi.resetModules();
  DB.rows.clear(); DB.ma = false; DB.rpc.length = 0; DB.log.length = 0; DB.halt = null;
  ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  DB.rows.set(NK, { value: JSON.stringify({ voll: NK }), version: 3, updated_at: "2026-11-11T08:00:00.000Z" });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("PR-ma-l-02 — une clé partagée lue seule : la part du Mitarbeiter part avec la ligne", () => {
  it("garde-fou : la clé du banc est bien une clé partagée (sa ligne est cachée au Mitarbeiter)", () => {
    expect(eigenSchluessel(NK)).toBe(true);
  });

  it("ROUGE : Mitarbeiter, 1re lecture de la clé — la part est demandée AVANT la réponse de la ligne", async () => {
    DB.ma = true; ls.set("josan:letzteRolle", "mitarbeiter");
    let los; DB.halt = new Promise((r) => { los = r; });
    const p = S.sGet(NK, null);
    for (let i = 0; i < 30 && !DB.log.includes("teil:start"); i++) await new Promise((r) => setTimeout(r, 0));
    const vorDerAntwort = [...DB.log];
    los();
    const wert = await p;
    expect(wert).toEqual({ teil: NK });                 // le résultat, lui, est déjà juste
    expect(vorDerAntwort).toContain("zeile:start");
    expect(vorDerAntwort).not.toContain("zeile:ende");
    expect(vorDerAntwort).toContain("teil:start");      // AUJOURD'HUI : absent — la part attend la réponse (vide) de la ligne
  });

  it("garde-fou : autre profil (ligne lisible) — une seule lecture, aucune part", async () => {
    ls.set("josan:letzteRolle", "einsatzleiter");
    expect(await S.sGet(NK, null)).toEqual({ voll: NK });
    expect(DB.rpc.filter(([n]) => String(n).startsWith("app_state_eigen"))).toEqual([]);
  });
});
