// PR-dispo-l-02 (11.11.2026, A.l-supakv) — double de client repris du banc de M2.p-dispo-l
// (src/__tests__/profils-1111/dispo-l-02-part-deux-vagues.rouge.test.js, m2/p-dispo-l-1111 @ecad056c16).
// ============================================================
//  PROFILS-1111 · Einsatzleitung · axe L · FAUTE PR-dispo-l-02 — banc ROUGE voulu.
//
//  Mesuré (scripts/profils-1111/dispo-l-ecrans.mjs, candidate train 30) : pour l'Einsatzleitung, presque chaque
//  écran lit ses clés en DEUX vagues en série — « GET app_state?key=in.(…) » rend vide pour les clés que la RLS
//  lui cache (antraege, conf2, durchfuehrung, verwaltung, unterkunft, fahrgemeinschaften…), PUIS
//  « rpc/app_state_eigen_viele_lesen » rend sa part. À la 2e ouverture du même écran : encore les deux vagues,
//  alors que le magasin SAIT déjà que ces clés se lisent « en part » pour ce compte (eigenGelesen, supabase.js).
//  La lecture d'UNE clé (`get`, supabase.js:226) prend ce raccourci ; la lecture de PLUSIEURS (`getViele`,
//  supabase.js:281) ne le prend que pour le profil Mitarbeiter (lib/eigenVorab.js:31).
//
//  Joue le VRAI src/supabase.js + storage.js (seul createClient est feint), comme aud-d20-g5-003-eigen-vorab.test.js.
//   témoin (vert) : 1re lecture, Einsatzleitung, clés cachées → lignes puis part, résultat = la part ;
//   ROUGE         : 2e lecture des mêmes clés → la part doit partir AVANT la réponse des lignes (une vague).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenSchluessel } from "../../lib/kvEigen.js";

const CONF2 = "state:conf2", DURCH = "state:durchfuehrung";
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
  for (const k of [CONF2, DURCH]) { DB.rows.set(k, { value: JSON.stringify({ entier: k }), version: 3, updated_at: "2026-11-11T08:00:00.000Z" }); DB.cache.add(k); }
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** Le magasin distant tel que l'app le pose (window.storage) : on lit par lui, sans le cache de storage.js. */
const magasin = () => globalThis.window.storage;

describe("PR-dispo-l-02 (l-supakv) — Einsatzleitung : une clé déjà lue en part part AVEC les lignes", () => {
  it("1re lecture : lignes, puis part, puis relecture par la ligne (046-1 · P096-04, une fois par session) — la part est rendue", async () => {
    const o = await magasin().getViele([CONF2, DURCH]);
    expect(JSON.parse(o[CONF2].value)).toEqual({ part: CONF2 });
    expect(DB.log).toEqual(["lignes:départ", "lignes:réponse", "part:départ", "lignes:départ", "lignes:réponse"]);
  });
  it("2e lecture : la part part AVANT la réponse des lignes, un seul appel de part, aucune relecture (une vague)", async () => {
    await magasin().getViele([CONF2, DURCH]);
    DB.log.length = 0; DB.rpc.length = 0;
    let los; DB.halt = new Promise((r) => { los = r; });
    const p = magasin().getViele([CONF2, DURCH]);
    for (let i = 0; i < 20 && !DB.log.includes("part:départ"); i++) await new Promise((r) => setTimeout(r, 0));
    const avantReponse = DB.log.slice();
    los();
    const o = await p;
    expect(JSON.parse(o[DURCH].value)).toEqual({ part: DURCH });
    expect(avantReponse).toContain("part:départ");
    expect(DB.rpc.filter(([n]) => n.startsWith("app_state_eigen"))).toHaveLength(1);
    expect(DB.log.filter((x) => x === "lignes:départ")).toHaveLength(1);
  });
  it("clé non marquée : aucun appel de part anticipé pour un profil non Mitarbeiter (rien ne change)", async () => {
    await magasin().getViele([CONF2]);
    expect(DB.log[0]).toBe("lignes:départ");
    expect(DB.log.indexOf("part:départ")).toBeGreaterThan(DB.log.indexOf("lignes:réponse"));
  });
});
