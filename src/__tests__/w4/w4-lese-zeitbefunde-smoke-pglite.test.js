// ============================================================
//  W4 « Lese-Umstellung » × RLS-Lesen (27.10.2026) — state:zeitbefunde par la
//  porte kv_tabellen_lesen, DE BOUT EN BOUT (le vrai supabase.js, le vrai
//  storage.js ; PostgREST feint en SQL sous la session du compte, comme
//  rls-lesen-smoke-pglite). Condition de RLS-Lesen pour le déblocage :
//   ① un compte sans les € (teamleiter, einsatzleiter) lit par la porte (UNE
//     requête, la part ‹eigen›) puis écrit par sSet : l'écriture passe par
//     app_state_eigen_schreiben avec la version lue, jamais par un update
//     REST de la ligne cachée ; les € restent au serveur ;
//   ② la paie (lohn) lit la valeur entière, € compris, par la même porte.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const U = (n) => `00000000-0000-4000-8000-0000000a6${String(n).padStart(3, "0")}`;
const DISPO = ["teamleiter", "einsatzleiter", "lohn"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const G = vi.hoisted(() => ({ db: null, sub: null, rufe: [] }));
const KEY = "state:zeitbefunde";

// le PostgREST feint de rls-lesen-smoke-pglite (copie ; + journal des appels G.rufe, tableaux passés tels quels)
// ------------------------------------------------------------
//  PostgREST, ce que supabase.js et les repositories en demandent, joué en SQL
// ------------------------------------------------------------
// UNE requête à la fois : la session (claims + rôle) ne se mélange jamais
// entre deux appels qui courent en même temps (cloches, Verlauf).
let kette = Promise.resolve();
const reihe = (fn) => { const r = kette.then(fn, fn); kette = r.then(() => {}, () => {}); return r; };
function sql(text, params) {
  const sub = G.sub;
  return reihe(async () => {
    const db = G.db;
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return { rows: (await db.query(text, params)).rows, error: null }; }
    catch (e) { return { rows: null, error: { code: e.code || "XX000", message: String(e.message || e) } }; }
    finally { await db.exec("reset role"); }
  });
}
const status = (e) => (!e ? 200 : e.code === "42501" ? 403 : e.code === "23505" ? 409 : e.code === "42P01" || e.code === "42883" ? 404 : 400);
function von(tabelle) {
  const st = { op: "select", cols: "*", f: [], in: null, p: null, ret: null, lim: null };
  const ident = (c) => '"' + String(c).replace(/"/g, "") + '"';
  const where = (params) => {
    const w = [];
    for (const [c, op, v] of st.f) { params.push(v); w.push(`${ident(c)} ${op} $${params.length}`); }
    if (st.in) { params.push(st.in[1]); w.push(`${ident(st.in[0])} = any($${params.length})`); }
    return w.length ? " where " + w.join(" and ") : "";
  };
  const lauf = async (einzeln) => {
    const params = [];
    let r;
    if (st.op === "select") {
      r = await sql(`select ${st.cols === "*" ? "*" : st.cols.split(",").map(ident).join(",")} from public.${ident(tabelle)}${where(params)}${st.lim ? " limit " + st.lim : ""}`, params);
    } else if (st.op === "update") {
      const set = Object.keys(st.p).map((k) => { params.push(st.p[k]); return `${ident(k)} = $${params.length}`; });
      r = await sql(`update public.${ident(tabelle)} set ${set.join(",")}${where(params)} returning *`, params);
    } else {
      const ks = Object.keys(st.p);
      const vs = ks.map((k) => { params.push(st.p[k]); return "$" + params.length; });
      const konflikt = st.op === "upsert" ? ` on conflict (key) do update set ${ks.map((k) => `${ident(k)} = excluded.${ident(k)}`).join(",")}` : "";
      r = await sql(`insert into public.${ident(tabelle)} (${ks.map(ident).join(",")}) values (${vs.join(",")})${konflikt} returning *`, params);
    }
    if (r.error) return { data: null, error: r.error, status: status(r.error) };
    const zeilen = st.op === "select" || st.ret ? r.rows : null;
    return { data: einzeln ? (zeilen && zeilen[0]) || null : zeilen, error: null, status: 200 };
  };
  const b = {
    select(c) { if (st.op === "select") st.cols = c || "*"; else st.ret = c; return b; },
    update(p) { st.op = "update"; st.p = p; G.rufe.push(["update:" + tabelle, p]); return b; },
    insert(p) { st.op = "insert"; st.p = Array.isArray(p) ? p[0] : p; return b; },
    upsert(p) { st.op = "upsert"; st.p = Array.isArray(p) ? p[0] : p; return b; },
    eq(c, v) { st.f.push([c, "=", v]); return b; },
    gt(c, v) { st.f.push([c, ">", v]); return b; },
    in(c, v) { st.in = [c, v]; return b; },
    limit(n) { st.lim = n; return b; },
    not() { return b; }, like() { return b; }, order() { return b; }, gte() { return b; }, lte() { return b; },
    is() { return b; }, neq() { return b; }, or() { return b; }, range() { return b; },
    abortSignal() { return b; },
    maybeSingle() { return lauf(true); }, single() { return lauf(true); },
    then(ok, nein) { return lauf(false).then(ok, nein); },
  };
  return b;
}
function rpc(name, args) {
  G.rufe.push([name, args]);
  const lauf = async () => {
    const ks = Object.keys(args || {});
    const r = await sql(`select * from public.${name.replace(/[^a-z0-9_]/gi, "")}(${ks.map((k, i) => `${k} => $${i + 1}`).join(",")})`,
      ks.map((k) => (Array.isArray(args[k]) ? args[k] : args[k] != null && typeof args[k] === "object" ? JSON.stringify(args[k]) : args[k])));
    if (r.error) return { data: null, error: r.error, status: status(r.error) };
    const zeilen = r.rows;
    const eine = zeilen.length === 1 && Object.keys(zeilen[0]).length === 1 && Object.keys(zeilen[0])[0] === name;
    return { data: eine ? zeilen[0][name] : zeilen, error: null, status: 200 };
  };
  const p = { abortSignal() { return p; }, then(ok, nein) { return lauf().then(ok, nein); } };
  return p;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (t) => von(t),
    rpc: (n, a) => rpc(n, a),
    storage: { from: () => ({ upload: async () => ({ error: null }), download: async () => ({ data: null, error: null }) }) },
    auth: {
      onAuthStateChange: (cb) => { setTimeout(() => cb("INITIAL_SESSION", G.sub ? { user: { id: G.sub } } : null), 0); return { data: { subscription: { unsubscribe() {} } } }; },
      getSession: async () => ({ data: { session: G.sub ? { user: { id: G.sub } } : null } }),
      getUser: async () => ({ data: { user: G.sub ? { id: G.sub } : null } }),
      refreshSession: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({}),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: () => {},
  }),
}));
const roh = (text, p) => reihe(async () => (await G.db.query(text, p)).rows);
const voll = async () => JSON.parse((await roh("select value from public.app_state where key = $1", [KEY]))[0].value);
const versionAmServer = async () => Number((await roh("select version from public.app_state where key = $1", [KEY]))[0].version);
const WERT = { "s:1|p:anna": { sid: "1", tag: "2026-10-20", person: { name: "Anna Muster", maId: "ma-1" },
  quellen: {}, korrekturen: [{ id: "k1", art: "abrechnung", minuten: 480, satzCentProStunde: 1800, abweichungCent: 900 }] } };

let S;
const ruhe = () => new Promise((r) => setTimeout(r, 20));

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  for (const d of DISPO) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4z.test"]);
    await roh("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [DU[d], d + "@w4z.test", d]);
  }
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"zeitbefunde": "an"}'::jsonb)
             on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await roh(`insert into public.app_config (key, value) values ('read_from', '{"kvs:zeitbefunde": "tables"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1",
    [KEY, JSON.stringify(WERT)]);

  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  // le drapeau read_from arrive en asynchrone (backendFlag) : un premier appel l'amorce
  G.sub = DU.lohn;
  const flag = await import("../../data/backendFlag.js");
  for (let i = 0; i < 100 && flag.modusFuer("kvs:zeitbefunde") !== "tables"; i++) await ruhe();
  expect(flag.modusFuer("kvs:zeitbefunde")).toBe("tables");
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("W4 × RLS-Lesen · zeitbefunde par la porte", () => {
  for (const rolle of ["teamleiter", "einsatzleiter"]) {
    it(`① ${rolle} : la part par la porte (une requête), puis sSet → app_state_eigen_schreiben avec la version lue ; les € restent`, async () => {
      G.sub = DU[rolle];
      const vorher = await versionAmServer();
      G.rufe.length = 0;
      const z = await S.sGet(KEY, {});
      expect(G.rufe.map(([n]) => n)).toEqual(["kv_tabellen_lesen"]);   // ni eigen_lesen ni select app_state en plus
      expect(z["s:1|p:anna"].korrekturen[0]).toEqual({ id: "k1", art: "abrechnung", minuten: 480 });   // sans €
      G.rufe.length = 0;
      await S.sSet(KEY, { ...z, "s:1|p:anna": { ...z["s:1|p:anna"], quellen: { praesenz: { wer: rolle } } } });
      const schreiben = G.rufe.filter(([n]) => n === "app_state_eigen_schreiben");
      expect(schreiben).toHaveLength(1);
      expect(Number(schreiben[0][1].p_version)).toBe(vorher);
      expect(G.rufe.filter(([n]) => n.startsWith("update:app_state"))).toEqual([]);
      const v = await voll();
      expect(v["s:1|p:anna"].quellen.praesenz).toEqual({ wer: rolle });
      expect(v["s:1|p:anna"].korrekturen[0]).toMatchObject({ satzCentProStunde: 1800, abweichungCent: 900 });
      expect(await versionAmServer()).toBeGreaterThan(vorher);
    });
  }
  it("② lohn : la valeur entière, € compris, par la même porte", async () => {
    G.sub = DU.lohn;
    G.rufe.length = 0;
    const z = await S.sGet(KEY, {});
    expect(G.rufe.map(([n]) => n)).toEqual(["kv_tabellen_lesen"]);
    expect(z["s:1|p:anna"].korrekturen[0]).toMatchObject({ satzCentProStunde: 1800, abweichungCent: 900 });
    expect(z).toEqual(await voll());
  });
});
