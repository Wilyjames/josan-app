// ============================================================
//  AUD-D20-G5-003 (04.11.2026) — BOOT MA : LA PART PART AVEC LA LIGNE.
//
//  Joue le VRAI src/supabase.js + storage.js (seul createClient est feint) :
//  `app_state` en mémoire dont la RLS cache au Mitarbeiter les clés partagées.
//   ① profil Mitarbeiter (merker josan:letzteRolle) : `app_state_eigen_viele_lesen`
//     part AVANT que la lecture des lignes ne réponde — une vague de moins ;
//     même résultat, une seule lecture de la part ;
//   ② profil Dispo (aucun merker / autre rôle) : aucune part, comme avant ;
//   ③ Mitarbeiter dont une ligne est LISIBLE : la ligne gagne, la part de cette
//     clé n'est pas prise (pas de « Quelle fehlt » posé pour elle) ;
//   ④ lecture anticipée en échec : l'ancien chemin relit, même résultat.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eigenSchluessel } from "../lib/kvEigen.js";

const FUEL = "state:fuelreq", MSGS = "state:msgs";
const DB = { rows: new Map(), ma: false, sichtbar: new Set(), rpc: [], log: [], halt: null, spekFehler: false };
const versteckt = (k) => DB.ma && eigenSchluessel(k) && !DB.sichtbar.has(k);

function abfrage(tabelle) {
  const st = { in: null, key: null };
  const lauf = async (einzeln) => {
    if (tabelle !== "app_state") return { data: einzeln ? null : [], error: null, status: 200 };
    DB.log.push("zeilen:start");
    if (DB.halt) await DB.halt;
    DB.log.push("zeilen:ende");
    if (st.in) return { data: st.in.filter((k) => DB.rows.has(k) && !versteckt(k)).map((k) => ({ key: k, ...DB.rows.get(k) })), error: null, status: 200 };
    const r = DB.rows.get(st.key);
    return { data: r && !versteckt(st.key) ? r : null, error: null, status: 200 };
  };
  const b = { select() { return b; }, eq(c, v) { if (c === "key") st.key = v; return b; }, in(c, v) { st.in = v; return b; },
    not() { return b; }, like() { return b; }, order() { return b; }, limit() { return b; }, gt() { return b; }, abortSignal() { return b; },
    maybeSingle() { return lauf(true); }, then(ok, no) { return lauf(false).then(ok, no); } };
  return b;
}
const teil = (k) => { const r = DB.rows.get(k); return r ? { value: JSON.stringify({ teil: k }), version: r.version } : null; };
function rpc(name, args) {
  DB.rpc.push([name, args && (args.p_keys || args.p_key)]);
  if (name === "app_state_eigen_viele_lesen") DB.log.push("teil:start");
  const lauf = async () => {
    if (name === "app_state_eigen_viele_lesen") {
      const erste = DB.rpc.filter(([n]) => n === name).length === 1;
      if (DB.spekFehler && erste) return { data: null, error: { code: "57014", message: "timeout" }, status: 500 };
      const aus = {}; for (const k of args.p_keys) aus[k] = teil(k); return { data: aus, error: null, status: 200 };
    }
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
const ohneTuer = () => DB.rpc.filter(([n]) => !String(n).startsWith("kv_tabellen_lesen"));

let S, ls;
beforeEach(async () => {
  vi.resetModules();
  DB.rows.clear(); DB.sichtbar.clear(); DB.ma = false; DB.rpc.length = 0; DB.log.length = 0; DB.halt = null; DB.spekFehler = false;
  ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  await import("../supabase.js");
  S = await import("../lib/storage.js");
  S.setDemo(false);
  DB.rows.set(FUEL, { value: JSON.stringify({ voll: FUEL }), version: 3, updated_at: "2026-11-04T08:00:00.000Z" });
  DB.rows.set(MSGS, { value: JSON.stringify({ voll: MSGS }), version: 5, updated_at: "2026-11-04T08:00:00.000Z" });
  DB.rows.set("state:abschluss", { value: JSON.stringify({ c: 1 }), version: 1, updated_at: "2026-11-04T08:00:00.000Z" });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("AUD-D20-G5-003 — la part du Mitarbeiter part avec la ligne", () => {
  it("① Mitarbeiter : la part part AVANT la réponse des lignes, une seule fois, même résultat", async () => {
    DB.ma = true; ls.set("josan:letzteRolle", "mitarbeiter");
    let los; DB.halt = new Promise((r) => { los = r; });
    const p = S.sGetViele([FUEL, MSGS, "state:abschluss"], null);
    for (let i = 0; i < 20 && !DB.log.includes("teil:start"); i++) await new Promise((r) => setTimeout(r, 0));
    expect(DB.log).toContain("zeilen:start");
    expect(DB.log).not.toContain("zeilen:ende");
    expect(DB.log).toContain("teil:start");   // AVANT : la part ne partait qu'après « zeilen:ende »
    los();
    const o = await p;
    expect(o[FUEL]).toEqual({ teil: FUEL });
    expect(o[MSGS]).toEqual({ teil: MSGS });
    expect(o["state:abschluss"]).toEqual({ c: 1 });
    expect(ohneTuer().filter(([n]) => n.startsWith("app_state_eigen"))).toEqual([["app_state_eigen_viele_lesen", [FUEL, MSGS]]]);
  });

  it("② Dispo (pas de merker Mitarbeiter) : aucune part, comme avant", async () => {
    ls.set("josan:letzteRolle", "einsatzleiter");
    const o = await S.sGetViele([FUEL, MSGS], null);
    expect(o[FUEL]).toEqual({ voll: FUEL });
    expect(ohneTuer()).toEqual([]);
  });

  it("③ Mitarbeiter, ligne lisible : la ligne gagne, la part de cette clé n'est pas prise", async () => {
    DB.ma = true; DB.sichtbar.add(MSGS); ls.set("josan:letzteRolle", "mitarbeiter");
    const kv = await import("../lib/kvEigen.js");
    const o = await S.sGetViele([FUEL, MSGS], null);
    expect(o[MSGS]).toEqual({ voll: MSGS });
    expect(o[FUEL]).toEqual({ teil: FUEL });
    expect(kv.quelleFehltListe()).not.toContain(MSGS);
    expect(ohneTuer().filter(([n]) => n.startsWith("app_state_eigen"))).toHaveLength(1);
  });

  it("④ lecture anticipée en échec : l'ancien chemin relit, même résultat", async () => {
    DB.ma = true; DB.spekFehler = true; ls.set("josan:letzteRolle", "mitarbeiter");
    const o = await S.sGetViele([FUEL, MSGS], null);
    expect(o[FUEL]).toEqual({ teil: FUEL });
    expect(o[MSGS]).toEqual({ teil: MSGS });
    expect(ohneTuer().filter(([n]) => n === "app_state_eigen_viele_lesen")).toHaveLength(2);
  });
});
