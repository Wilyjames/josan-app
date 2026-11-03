// ============================================================
//  03.11.2026 · PERF-0311 — LECTURES PAR PRÉFIXE, LECTURE CONDITIONNELLE,
//  ÉCRITURE SANS VERSION, ONGLET SANS SESSION.
//
//  Joue le VRAI `src/supabase.js` et le vrai `lib/storage.js` ; seul
//  `createClient` est feint : une table app_state en mémoire qui compte ses
//  allers (et les octets de valeur rendus), et la RPC app_state_praefix_lesen.
//   (a) seiteLesen passe par la RPC (aucun `like`) et rend les mêmes lignes que
//       le `like` d'avant — pagination et filtre `match` compris ; RPC absente :
//       le `like` d'avant ;
//   (b) 2e lecture d'une clé à version inchangée : aucun octet de valeur ;
//       avec la Echtzeit vivante et muette : aucun aller du tout ; un
//       changement annoncé : la tête, puis la valeur ;
//   (c) écriture après lecture conditionnelle : le CAS part de la version lue,
//       et un écrivain passé entre-temps donne la collision, comme avant ;
//   Zusatz ① deux écrivains sans version connue ne s'écrasent plus ;
//   Zusatz ③ sans session, aucune requête app_state/RPC ne part.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.setConfig({ testTimeout: 60_000, hookTimeout: 90_000 });

const DB = { rows: new Map(), allers: [], rpc: [], ohneRpc: false, maxRows: 1000, optionen: null, kanal: null, abos: [] };
const uhrAm = (() => { let n = 0; return () => new Date(Date.UTC(2026, 10, 3, 9, 0, n++)).toISOString(); })();
const spalten = (sel, r, key) => {
  const o = {};
  for (const c of String(sel || "value").split(",").map((x) => x.trim())) o[c] = c === "key" ? key : c === "updated_at" ? r.updated_at : r[c];
  return o;
};
const oktette = (zeilen) => zeilen.reduce((s, z) => s + (typeof z.value === "string" ? z.value.length : 0), 0);

function abfrage(tabelle) {
  const st = { op: "select", sel: "", eq: {}, neq: {}, is: {}, gt: null, like: null, in: null, p: null };
  const lauf = async (einzeln) => {
    await Promise.resolve();
    if (tabelle !== "app_state") return { data: einzeln ? null : [], error: null, status: 200 };
    const a = { op: st.op, sel: st.sel, eq: { ...st.eq }, neq: { ...st.neq }, like: st.like };
    DB.allers.push(a);
    if (st.op === "select") {
      let z = [...DB.rows.entries()].map(([key, r]) => ({ key, r }));
      if (st.in) z = z.filter((x) => st.in.includes(x.key));
      if (st.eq.key != null) z = z.filter((x) => x.key === st.eq.key);
      if (st.neq.version != null) z = z.filter((x) => x.r.version !== st.neq.version);
      if (st.like) z = z.filter((x) => x.key.startsWith(st.like.replace(/%$/, "")));
      if (st.gt != null) z = z.filter((x) => x.key > st.gt);
      z.sort((x, y) => (x.key < y.key ? -1 : 1));
      const data = z.slice(0, DB.maxRows).map((x) => spalten(st.sel, x.r, x.key));
      a.oktette = oktette(data);
      return { data: einzeln ? data[0] || null : data, error: null, status: 200 };
    }
    if (st.op === "update") {
      const r = DB.rows.get(st.eq.key);
      const passt = r && (("version" in st.eq) ? r.version === st.eq.version : ("version" in st.is) ? r.version == null : true);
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
    eq(c, v) { st.eq[c] = v; return b; }, neq(c, v) { st.neq[c] = v; return b; }, is(c, v) { st.is[c] = v; return b; },
    in(_c, v) { st.in = v; return b; }, like(_c, m) { st.like = m; return b; }, gt(_c, v) { st.gt = v; return b; },
    not() { return b; }, order() { return b; }, limit() { return b; }, gte() { return b; }, lte() { return b; }, filter() { return b; },
    abortSignal() { return b; }, setHeader() { return b; },
    maybeSingle() { return lauf(true); },
    then(ok, nein) { return lauf(false).then(ok, nein); },
  };
  return b;
}

function rpc(name, args) {
  const st = { gt: null, muster: null, limit: null };
  const lauf = async () => {
    await Promise.resolve();
    DB.rpc.push({ name, args, gt: st.gt, muster: st.muster });
    if (DB.ohneRpc || name !== "app_state_praefix_lesen") return { data: null, status: 404, error: { code: "PGRST202", message: "not found" } };
    let z = [...DB.rows.entries()].filter(([k]) => k.startsWith(args.p_praefix)).sort((x, y) => (x[0] < y[0] ? -1 : 1));
    z = z.slice(0, args.p_limit);   // la limite INTERNE de la fonction
    if (st.gt != null) z = z.filter(([k]) => k > st.gt);
    if (st.muster) z = z.filter(([, r]) => new RegExp(st.muster).test(r.value));
    return { data: z.slice(0, Math.min(st.limit ?? Infinity, DB.maxRows)).map(([key, r]) => ({ key, value: r.value })), error: null, status: 200 };
  };
  const p = {
    gt(_c, v) { st.gt = v; return p; }, filter(_c, _op, m) { st.muster = m; return p; },
    order() { return p; }, limit(n) { st.limit = n; return p; }, abortSignal() { return p; }, setHeader() { return p; },
    then(ok, nein) { return lauf().then(ok, nein); },
  };
  return p;
}

vi.mock("@supabase/supabase-js", () => ({
  createClient: (_url, _key, optionen) => {
    DB.optionen = optionen;
    return {
      from: (t) => abfrage(t),
      rpc: (n, a) => rpc(n, a),
      auth: {
        onAuthStateChange: (cb) => { DB.abos.push(cb); return { data: { subscription: { unsubscribe() {} } } }; },
        getSession: async () => ({ data: { session: { user: { id: "konto-1" } } } }),
        refreshSession: async () => ({ data: { session: null }, error: null }),
        signOut: async () => ({}),
      },
      channel: () => {
        const k = { handler: null, on(_t, _f, h) { k.handler = h; return k; }, subscribe(cb) { k.status = cb; return k; } };
        DB.kanal = k;
        return k;
      },
      removeChannel: () => {},
    };
  },
}));

let SB, S;
beforeEach(async () => {
  vi.resetModules();
  DB.rows.clear(); DB.allers.length = 0; DB.rpc.length = 0; DB.ohneRpc = false; DB.maxRows = 1000; DB.kanal = null; DB.abos.length = 0;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("sessionStorage", { getItem: () => null, setItem() {}, removeItem() {} });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  SB = await import("../../supabase.js");
  for (const cb of DB.abos) cb("INITIAL_SESSION", { user: { id: "konto-1" } });
  S = await import("../../lib/storage.js");
  S.setDemo(false);
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const P = "state:eventlog_archiv_tag_";
const familie = (n) => { for (let i = 0; i < n; i++) DB.rows.set(P + String(i).padStart(5, "0"), { value: JSON.stringify(i % 7 === 0 ? [{ aktion: "eintrag_richtiggestellt", id: "e" + i }] : [{ aktion: "x", id: "e" + i }]), version: 1, updated_at: uhrAm() }); };
const likes = () => DB.allers.filter((a) => a.like).length;

describe("(a) seiteLesen passe par la RPC et rend les mêmes lignes", () => {
  it("2 500 tranches, plafond 1 000 : mêmes lignes qu'avec le `like`, AUCUN `like`", async () => {
    familie(2500);
    DB.rows.set("state:eventlog_archivX", { value: "[]", version: 1 });   // hors famille
    const r = await SB.supabaseSpeicher.getPraefix(P);
    expect(likes()).toBe(0);
    expect(DB.rpc.map((x) => x.gt)).toEqual([null, P + "00999", P + "01999"]);
    DB.ohneRpc = true; SB.supabaseSpeicher._praefixSeiteFuerBank();
    DB.allers.length = 0;
    const alt = await SB.supabaseSpeicher.getPraefix(P);
    expect(likes()).toBe(3);   // le chemin d'avant, quand la RPC manque
    expect(r.zeilen).toEqual(alt.zeilen);
    expect(r.zeilen.length).toBe(2500);
    expect(r.abgeschnitten).toBe(false);
  });

  it("le filtre `match` (getPraefixMit, repli regex) passe aussi par la RPC, mêmes lignes", async () => {
    familie(300);
    const r = await SB.supabaseSpeicher.getPraefixMit(P, ["eintrag_richtiggestellt"]);
    expect(likes()).toBe(0);
    const mitMuster = DB.rpc.filter((x) => x.name === "app_state_praefix_lesen");
    expect(mitMuster.map((x) => x.muster)).toEqual(["eintrag_richtiggestellt"]);
    const erwartet = [...DB.rows.keys()].filter((k) => k.startsWith(P) && /eintrag_richtiggestellt/.test(DB.rows.get(k).value)).sort();
    expect(r.zeilen.map((z) => z.key)).toEqual(erwartet);
  });
});

const K = "state:projekte_test";   // une clé ordinaire (hors porte, hors part), valeur de 300 octets
const WERT = { liste: Array.from({ length: 20 }, (_, i) => "eintrag-" + i) };
const lesungen = (key) => DB.allers.filter((a) => a.op === "select" && a.eq.key === key);

describe("(b) une 2e lecture à version inchangée ne retransfère pas la valeur", () => {
  it("clé de 300 octets (sous l'ancien seuil 2 048) : la 2e lecture est conditionnelle et rend 0 octet", async () => {
    DB.rows.set(K, { value: JSON.stringify(WERT), version: 4, updated_at: uhrAm() });
    expect(JSON.stringify(WERT).length).toBeGreaterThan(256);
    expect(JSON.stringify(WERT).length).toBeLessThan(2048);
    expect(await S.sGet(K, null)).toEqual(WERT);
    expect(await S.sGet(K, null)).toEqual(WERT);
    const [erste, zweite] = lesungen(K);
    expect(erste.oktette).toBe(JSON.stringify(WERT).length);
    expect(zweite.neq.version).toBe(4);
    expect(zweite.oktette).toBe(0);
    // la version a bougé : la valeur neuve arrive
    DB.rows.set(K, { value: JSON.stringify({ liste: ["neu"] }), version: 5, updated_at: uhrAm() });
    expect(await S.sGet(K, null)).toEqual({ liste: ["neu"] });
  });

  it("Echtzeit vivante et muette : la copie sert sans AUCUN aller ; un changement annoncé la fait relire", async () => {
    const F = "state:fuelreq";
    DB.rows.set(F, { value: JSON.stringify({ anfragen: [{ id: "a1" }] }), version: 7, updated_at: uhrAm() });
    SB.supabaseSpeicher.subscribe(() => {});
    DB.kanal.status("SUBSCRIBED");
    await new Promise((r) => setTimeout(r, 2));
    expect((await S.sGet(F, null)).anfragen).toHaveLength(1);
    DB.allers.length = 0;
    expect((await S.sGet(F, null)).anfragen).toHaveLength(1);
    expect(await S.sGet(F, null)).toEqual({ anfragen: [{ id: "a1" }] });
    expect(DB.allers).toEqual([]);
    // un autre écrit ; la Echtzeit le dit
    DB.rows.set(F, { value: JSON.stringify({ anfragen: [{ id: "a1" }, { id: "a2" }] }), version: 8, updated_at: uhrAm() });
    DB.kanal.handler({ eventType: "UPDATE", new: { key: F } });
    expect((await S.sGet(F, null)).anfragen).toHaveLength(2);
    expect(DB.allers.length).toBeGreaterThan(0);
  });

  it("canal fermé ou jamais ouvert : la tête, comme avant (jamais la copie seule)", async () => {
    const F = "state:fuelreq";
    DB.rows.set(F, { value: JSON.stringify({ anfragen: [] }), version: 2, updated_at: uhrAm() });
    await S.sGet(F, null);
    DB.allers.length = 0;
    await S.sGet(F, null);
    expect(DB.allers.map((a) => a.sel)).toEqual(["version,updated_at"]);   // la tête seule, 0 octet de valeur
  });
});

describe("(c) l'écriture après une lecture conditionnelle garde le CAS", () => {
  it("sans autre écrivain : CAS sur la version lue ; un écrivain passé entre-temps → collision", async () => {
    DB.rows.set(K, { value: JSON.stringify(WERT), version: 4, updated_at: uhrAm() });
    await S.sGet(K, null); await S.sGet(K, null);   // la 2e : conditionnelle
    await S.sSet(K, { ...WERT, x: 1 });
    const upd = DB.allers.filter((a) => a.op === "update");
    expect(upd).toHaveLength(1);
    expect(upd[0].eq.version).toBe(4);
    expect(DB.rows.get(K).version).toBe(5);
    await S.sGet(K, null);   // conditionnelle (rien n'a bougé depuis notre écriture)
    DB.rows.get(K).version = 6; DB.rows.get(K).value = JSON.stringify({ fremd: true });   // l'autre navigateur
    let fehler = null;
    try { await S.sSet(K, { ...WERT, x: 2 }); } catch (e) { fehler = e; }
    expect(fehler && fehler.kollision).toBe(true);
    expect(JSON.parse(DB.rows.get(K).value)).toEqual({ fremd: true });
    expect(DB.allers.filter((a) => a.op === "upsert")).toEqual([]);
  });
});

describe("Zusatz ① — deux écrivains sans version connue ne s'écrasent plus", () => {
  it("ligne présente : un seul passe, l'autre reçoit la collision ; jamais d'upsert", async () => {
    DB.rows.set(K, { value: JSON.stringify({ n: 0 }), version: 3, updated_at: uhrAm() });
    await SB.supabaseSpeicher.get(K);   // la colonne version est connue
    const sp = SB.supabaseSpeicher;
    const r = await Promise.allSettled([sp.set(K, JSON.stringify({ n: "A" })), sp.set(K, JSON.stringify({ n: "B" }))]);
    const ok = r.filter((x) => x.status === "fulfilled");
    const nein = r.filter((x) => x.status === "rejected");
    expect(ok).toHaveLength(1);
    expect(nein).toHaveLength(1);
    expect(nein[0].reason.kollision).toBe(true);
    expect(DB.rows.get(K).version).toBe(4);
    expect(DB.allers.filter((a) => a.op === "upsert")).toEqual([]);
  });

  it("clé absente : insert ; deux créations simultanées → la seconde est une collision", async () => {
    await SB.supabaseSpeicher.get("state:irgendwas");
    const sp = SB.supabaseSpeicher;
    const N = "state:neu_test";
    const r = await Promise.allSettled([sp.set(N, "\"A\""), sp.set(N, "\"B\"")]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(r.find((x) => x.status === "rejected").reason.kollision).toBe(true);
    expect(DB.rows.get(N).version).toBe(1);
    expect(DB.allers.filter((a) => a.op === "upsert")).toEqual([]);
  });
});

describe("Zusatz ③ — sans session, aucune requête app_state ni RPC", () => {
  const jwt = (p) => "eyJhbGciOiJIUzI1NiJ9." + Buffer.from(JSON.stringify(p)).toString("base64url") + ".sig";
  it("le fetch du client répond 401 localement sans jeton d'utilisateur ; avec jeton, la requête part", async () => {
    const f = DB.optionen && DB.optionen.global && DB.optionen.global.fetch;
    expect(typeof f).toBe("function");
    const echt = vi.fn(async () => new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", echt);
    const anon = new Headers({ Authorization: "Bearer sb_publishable_xyz", apikey: "sb_publishable_xyz" });
    const r1 = await f("https://p.supabase.co/rest/v1/app_state?select=value&key=eq.state%3Aconf", { headers: anon });
    const r2 = await f("https://p.supabase.co/rest/v1/rpc/app_state_eigen_lesen", { method: "POST", headers: anon });
    const r3 = await f("https://p.supabase.co/rest/v1/app_state", { headers: new Headers({ Authorization: "Bearer " + jwt({ role: "anon" }) }) });
    expect([r1.status, r2.status, r3.status]).toEqual([401, 401, 401]);
    expect((await r1.json()).code).toBe("PGRST301");
    expect(echt).not.toHaveBeenCalled();
    // une session : tout part, comme avant ; les autres chemins ne sont pas touchés
    await f("https://p.supabase.co/rest/v1/app_state?select=value", { headers: new Headers({ Authorization: "Bearer " + jwt({ sub: "konto-1", role: "authenticated" }) }) });
    await f("https://p.supabase.co/auth/v1/token?grant_type=refresh_token", { headers: anon });
    await f("https://p.supabase.co/rest/v1/app_config?select=key", { headers: anon });
    expect(echt).toHaveBeenCalledTimes(3);
  });

  it("le 401 local se lit comme une session morte (istSitzungTot), jamais comme un refus de droit", async () => {
    const { istSitzungTot } = await import("../../lib/sitzung-tot.js");
    expect(istSitzungTot({ status: 401, code: "PGRST301" })).toBe(true);
  });
});
