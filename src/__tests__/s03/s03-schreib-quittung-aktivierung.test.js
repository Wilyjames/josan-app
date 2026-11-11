// ============================================================
//  K3-GPT-S03 · 30.10.2026 (Koordinator #20 6517875601, Punkt 2) — WAS DER
//  AKTIVIERUNG DER SCHREIB-QUITTUNG FEHLTE (Client). Gegenstück zur
//  Staging-Prozedur scripts/s03/schreib-quittung-staging.mjs.
//
//   ① Der Schalter war nur LOKAL (localStorage `v2:schreib_quittung`, je
//     Gerät) ; die Migration 20261030400100 nennt aber app_config
//     `schreib_quittung`. Ohne Team-Schalter kann der Deploy weder für alle
//     einschalten noch für alle ZURÜCK. Jetzt : backendFlag.js liest
//     `schreib_quittung` in derselben Lesung wie read_from ; "an" schaltet
//     ein, "aus" ist die Bremse und schlägt den lokalen Schalter ; fehlt die
//     Zeile, gilt der lokale Schalter allein, wie bisher. Standard : AUS.
//   ② Die Schreibung IN PART (lib/kvEigen.js, rpc app_state_eigen_schreiben,
//     z. B. Mitarbeiter auf state:fuelreq) trug den Kopf nicht : für sie gab
//     es nie eine Quittung, der Rejeu lief weiter gegen sich selbst.
//   ③ Schalter AUS : weder Kopf noch Frage — der Weg von heute.
//  Ohne den Fix : ①a bis ①d und ② rot (5 von 6).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const KEY = "state:tankbelegzuordnung";
const TEIL = "state:fuelreq";
const DB = { rows: new Map(), config: [], kopfe: [], rpcKopfe: [], teil: { value: JSON.stringify({ anfragen: [] }), version: 3 } };

function abfrage(tabelle) {
  const st = { op: "select", f: {}, p: null, sel: "", h: {} };
  const lauf = async (einzeln) => {
    if (tabelle === "app_config") return { data: DB.config.filter((z) => st.in.includes(z.key)), error: null, status: 200 };
    const key = st.f.key, r = DB.rows.get(key);
    if (st.op === "select") {
      if (!r) return { data: einzeln ? null : [], error: null, status: 200 };
      const z = {}; for (const c of st.sel.split(",")) z[c] = r[c];
      return { data: einzeln ? z : [z], error: null, status: 200 };
    }
    DB.kopfe.push({ key: st.op === "update" ? key : st.p.key, ...st.h });
    if (st.op === "update") {
      if (!r || (st.f.version !== undefined && r.version !== st.f.version)) return { data: [], error: null, status: 200 };
      Object.assign(r, st.p);
      return { data: [{ version: r.version }], error: null, status: 200 };
    }
    DB.rows.set(st.p.key, { ...st.p, version: st.p.version ?? 1 });
    return { data: [{ version: st.p.version ?? 1 }], error: null, status: 201 };
  };
  const b = {
    select(sel) { if (st.op === "select") st.sel = sel; return b; },
    update(p) { st.op = "update"; st.p = p; return b; },
    insert(p) { st.op = "insert"; st.p = p; return b; },
    upsert(p) { st.op = "upsert"; st.p = p; st.f.key = p.key; return b; },
    eq(c, v) { st.f[c] = v; return b; },
    in(c, v) { st.in = v; return b; },
    setHeader(n, v) { st.h[n] = v; return b; },
    like() { return b; }, order() { return b; }, limit() { return b; }, gte() { return b; }, lte() { return b; },
    maybeSingle() { return lauf(true); },
    then(ok, nein) { if (st.op === "insert") st.f.key = st.p.key; return lauf(false).then(ok, nein); },
  };
  return b;
}

function rpcAufruf(nom, args) {
  const h = {};
  const lauf = async () => {
    if (nom === "app_state_eigen_lesen") return { data: { value: DB.teil.value, version: DB.teil.version }, error: null, status: 200 };
    if (nom === "app_state_eigen_schreiben" || nom === "app_state_eigen_schreiben_eintrag") {   // LOT B (11.11.2026) : state:fuelreq part d'abord par la porte « une demande = une ligne » — la même exigence, sur la porte réellement appelée
      DB.rpcKopfe.push({ key: args.p_key, ...h });
      DB.teil = { value: args.p_wert, version: DB.teil.version + 1 };
      return { data: { version: DB.teil.version }, error: null, status: 200 };
    }
    if (nom === "schreib_quittung") return { data: { angekommen: false }, error: null, status: 200 };
    return { data: null, error: null, status: 200 };
  };
  const b = {
    setHeader(n, v) { h[n] = v; return b; },
    abortSignal() { return b; },
    then(ok, nein) { return lauf().then(ok, nein); },
  };
  return b;
}

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (t) => abfrage(t),
    rpc: (nom, args) => rpcAufruf(nom, args),
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      getSession: async () => ({ data: { session: { user: { id: "00000000-0000-4000-8000-00000000a003" }, access_token: "t" } } }),
      refreshSession: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({}),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: () => {},
  }),
}));

let S, ls;
async function laden({ lokal = null, config = [] } = {}) {
  vi.resetModules();
  DB.rows.clear(); DB.kopfe.length = 0; DB.rpcKopfe.length = 0; DB.config = config;
  DB.teil = { value: JSON.stringify({ anfragen: [] }), version: 3 };
  ls = new Map();
  if (lokal != null) ls.set("v2:schreib_quittung", lokal);
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  DB.rows.set(KEY, { key: KEY, value: JSON.stringify({ B1: "F0" }), version: 4, updated_at: "2026-10-30T08:00:00.000Z" });
  await new Promise((r) => setTimeout(r, 0));   // getSession → aktuellesKonto
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const schreiben = async (wert = { B1: "F1" }) => { await S.sGet(KEY, null); await S.sSet(KEY, wert); };
const mitKopf = () => DB.kopfe.filter((h) => h.key === KEY && "x-schreib-intent" in h);

describe("K3-GPT-S03 · ① der Team-Schalter app_config `schreib_quittung`", () => {
  it("①a Team \"an\", kein lokaler Schalter : die Schreibung trägt die Intention", async () => {
    await laden();
    S.schreibQuittungTeamSetzen("an");
    await schreiben();
    expect(mitKopf(), "x-schreib-intent").toHaveLength(1);
    expect(mitKopf()[0]["x-schreib-intent"]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("①b Team \"aus\" bremst auch den lokalen Schalter \"1\" (Rückweg für alle)", async () => {
    await laden({ lokal: "1" });
    S.schreibQuittungTeamSetzen("aus");
    await schreiben();
    expect(DB.kopfe.length, "die Schreibung ist gegangen").toBeGreaterThan(0);
    expect(mitKopf(), "kein Kopf").toHaveLength(0);
  });

  it("①c keine Team-Zeile : der lokale Schalter allein, wie bisher ; lokal \"0\" schlägt Team \"an\"", async () => {
    await laden({ lokal: "1" });
    await schreiben();
    expect(mitKopf()).toHaveLength(1);
    await laden({ lokal: "0" });
    S.schreibQuittungTeamSetzen("an");
    await schreiben();
    expect(mitKopf(), "lokal \"0\" : dieses Gerät bleibt aus").toHaveLength(0);
  });

  it("①d backendFlag.js liest `schreib_quittung` in derselben Lesung wie read_from", async () => {
    await laden({ config: [{ key: "schreib_quittung", value: "an" }] });
    const F = await import("../../data/backendFlag.js");
    F.backendFuer("chat");
    for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
    await schreiben();
    expect(mitKopf(), "Team \"an\" aus app_config").toHaveLength(1);
  });
});

describe("K3-GPT-S03 · ② die Schreibung in Part trägt die Intention", () => {
  it("② Schalter an : rpc app_state_eigen_schreiben mit x-schreib-intent", async () => {
    await laden({ lokal: "1" });
    const t = await S.sGet(TEIL, null);
    expect(t, "die Part ist gelesen").toBeTruthy();
    await S.sSet(TEIL, { anfragen: [{ id: "an-1" }] });
    expect(DB.rpcKopfe.length, "die Part-Schreibung ist gegangen").toBe(1);
    expect(DB.rpcKopfe[0]["x-schreib-intent"], "mit Intention").toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe("K3-GPT-S03 · ③ Schalter AUS (Standard) : der Weg von heute", () => {
  it("③ weder Kopf an app_state noch an der Part-Schreibung", async () => {
    await laden();
    await schreiben();
    await S.sGet(TEIL, null);
    await S.sSet(TEIL, { anfragen: [{ id: "an-2" }] });
    expect(DB.kopfe.length).toBeGreaterThan(0);
    expect(DB.kopfe.every((h) => !("x-schreib-intent" in h))).toBe(true);
    expect(DB.rpcKopfe.length).toBe(1);
    expect("x-schreib-intent" in DB.rpcKopfe[0]).toBe(false);
  });
});
