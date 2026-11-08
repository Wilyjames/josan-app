// ============================================================
//  03.11.2026 · LOT H — LA CLÉ ABSENTE NE SE RELIT PAS À CHAQUE PASSE,
//  ET N'EST JAMAIS CRUE ABSENTE APRÈS QU'UN AUTRE L'A CRÉÉE.
//
//  Prod 03.11 : 26 % des GET app_state visaient une clé inexistante
//  (368/1 396 après 18:48 UTC : state:lnklaerung, monatsabschluss,
//  unterkunft_*, app:demoglobal…). Joue le VRAI `src/supabase.js` et le vrai
//  `lib/storage.js` ; seul `createClient` est feint (table app_state en
//  mémoire qui compte ses allers, canal temps réel app_state_signal) — le
//  montage est celui de perf-0311/lesen-und-schreiben.test.js.
//   ① AVANT (hôte sans attestation) : 10 lectures d'une clé absente = 10
//     allers ; APRÈS (canal vivant, muet) : 1 aller ;
//   ② un AUTRE compte crée la clé : le signal arrive → la lecture suivante la
//     voit ; canal fermé, ou rouvert depuis → chaque lecture repart ;
//   ③ la borne : passé ABWESEND_MS, la clé repart même muette ;
//   ④ ma propre écriture, un changement de compte : jamais l'absence retenue ;
//   ⑤ hors de la ligne app_state (part du Mitarbeiter, lignes kv_zeilen) :
//     l'hôte n'atteste jamais ; ⑥ la lecture groupée (sGetViele) ne redemande
//     pas les absentes attestées, et redemande celle qu'un signal a nommée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import process from "node:process";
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
    const a = { op: st.op, sel: st.sel, eq: { ...st.eq }, neq: { ...st.neq }, like: st.like, in: st.in ? [...st.in] : null };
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

const ABS = "state:lnklaerung_lot_h";   // une clé ordinaire (hors porte, hors part, hors lignes), absente
const gets = (key) => DB.allers.filter((a) => a.op === "select" && (a.eq.key === key || (a.in && a.in.includes(key)))).length;
async function kanalAuf() {
  await import("../../lib/liesZeile.js"); await import("../../data/backendFlag.js");
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 1));
  SB.supabaseSpeicher.subscribe(() => {});
  DB.kanal.status("SUBSCRIBED");
  await new Promise((r) => setTimeout(r, 3));
}
const signal = (key, eventType = "INSERT") => DB.kanal.handler({ eventType, new: { key } });

describe("LOT H ① avant / après", () => {
  it("AVANT (hôte sans attestation) : 10 lectures = 10 allers ; APRÈS : 1 aller, toujours le repli", async () => {
    await kanalAuf();
    const att = SB.supabaseSpeicher.abwesendStillSeit;
    expect(typeof att).toBe("function");
    SB.supabaseSpeicher.abwesendStillSeit = undefined;
    for (let i = 0; i < 10; i++) expect(await S.sGet(ABS, [])).toEqual([]);
    const vorher = gets(ABS);
    SB.supabaseSpeicher.abwesendStillSeit = att;
    const B = ABS + "_b";   // une autre clé absente : celle d'avant est déjà retenue
    for (let i = 0; i < 10; i++) expect(await S.sGet(B, [])).toEqual([]);
    const nachher = gets(B);
    process.stdout.write(`[lot-h] absente x10 : avant ${vorher} allers, après ${nachher}\n`);
    expect(vorher).toBe(10);
    expect(nachher).toBe(1);
    const a = await S.sGet(ABS, []); a.push(1);   // le repli est une copie par appelant
    expect(await S.sGet(ABS, [])).toEqual([]);
  });
});

describe("LOT H ② un autre compte crée la clé", () => {
  it("le signal arrive → la lecture suivante voit la valeur (aucune fausse absence)", async () => {
    await kanalAuf();
    expect(await S.sGet(ABS, null)).toBe(null);
    expect(await S.sGet(ABS, null)).toBe(null);
    expect(gets(ABS)).toBe(1);
    DB.rows.set(ABS, { value: JSON.stringify({ von: "konto-2" }), version: 1, updated_at: uhrAm() });   // l'autre compte écrit
    signal(ABS);                                                                                        // la base pose le signal
    expect(await S.sGet(ABS, null)).toEqual({ von: "konto-2" });
    expect(gets(ABS)).toBe(2);
  });
  it("un signal d'une AUTRE clé ne libère pas celle-ci", async () => {
    await kanalAuf();
    await S.sGet(ABS, null);
    signal("state:autre");
    await S.sGet(ABS, null);
    expect(gets(ABS)).toBe(1);
  });
  it("canal fermé : chaque lecture repart, la création se voit tout de suite", async () => {
    await kanalAuf();
    DB.kanal.status("CLOSED");
    await S.sGet(ABS, null); await S.sGet(ABS, null);
    expect(gets(ABS)).toBe(2);
    DB.rows.set(ABS, { value: "[1]", version: 1, updated_at: uhrAm() });
    expect(await S.sGet(ABS, null)).toEqual([1]);
  });
  it("canal rouvert APRÈS la lecture (signal perdu pendant la coupure) : l'absence d'avant ne compte plus", async () => {
    await kanalAuf();
    await S.sGet(ABS, null);
    DB.kanal.status("CLOSED"); await new Promise((r) => setTimeout(r, 3));
    DB.rows.set(ABS, { value: "[2]", version: 1, updated_at: uhrAm() });
    DB.kanal.status("SUBSCRIBED"); await new Promise((r) => setTimeout(r, 3));
    expect(await S.sGet(ABS, null)).toEqual([2]);
  });
});

describe("LOT H ③ la borne", () => {
  it("passé ABWESEND_MS, la clé repart même si la Echtzeit est muette", async () => {
    await kanalAuf();
    const { ABWESEND_MS } = S._abwesendFuerBank();
    expect(ABWESEND_MS).toBeLessThanOrEqual(120000);
    await S.sGet(ABS, null);
    await S.sGet(ABS, null);
    expect(gets(ABS)).toBe(1);
    const t0 = Date.now();
    vi.spyOn(Date, "now").mockImplementation(() => t0 + ABWESEND_MS + 1);
    await S.sGet(ABS, null);
    expect(gets(ABS)).toBe(2);
  });
});

describe("LOT H ④ écriture, compte", () => {
  it("ma propre écriture : la lecture suivante rend ma valeur, jamais l'absence", async () => {
    await kanalAuf();
    await S.sGet(ABS, null);
    await S.sSet(ABS, { moi: 1 });
    expect(await S.sGet(ABS, null)).toEqual({ moi: 1 });
  });
  it("changement de compte : l'absence de l'autre compte est oubliée", async () => {
    await kanalAuf();
    await S.sGet(ABS, null);
    S.kontoWerteVergessen();
    await S.sGet(ABS, null);
    expect(gets(ABS)).toBe(2);
  });
});

describe("LOT H ⑤ hors de la ligne app_state : jamais retenue", () => {
  for (const key of ["state:ln", "plan:week:2026-W45", "chat:konv:lot_h"]) {
    it(key, async () => {
      await kanalAuf();
      const allers = () => gets(key) + DB.rpc.filter((x) => JSON.stringify(x.args || {}).includes(key)).length;
      await S.sGet(key, null); const eins = allers();
      await S.sGet(key, null);
      expect(eins).toBeGreaterThan(0);
      expect(allers()).toBe(2 * eins);   // la 2e lecture repart, comme avant
      expect(SB.supabaseSpeicher.abwesendStillSeit(key, Date.now() - 1)).toBe(false);
    });
  }
});

describe("LOT H ⑥ lecture groupée", () => {
  it("les absentes attestées ne repartent pas ; celle qu'un signal nomme repart et se voit", async () => {
    await kanalAuf();
    const keys = ["foto:lot_h_1", "foto:lot_h_2", "foto:lot_h_3"];
    DB.rows.set("foto:lot_h_3", { value: '"bild"', version: 1, updated_at: uhrAm() });
    const r1 = await S.sGetViele(keys, null);
    expect(r1).toEqual({ "foto:lot_h_1": null, "foto:lot_h_2": null, "foto:lot_h_3": "bild" });
    DB.allers.length = 0;
    const r2 = await S.sGetViele(keys, null);
    expect(r2).toEqual(r1);
    expect(gets("foto:lot_h_1") + gets("foto:lot_h_2")).toBe(0);
    DB.rows.set("foto:lot_h_2", { value: '"neu"', version: 1, updated_at: uhrAm() });
    signal("foto:lot_h_2");
    const r3 = await S.sGetViele(keys, null);
    expect(r3["foto:lot_h_2"]).toBe("neu");
    expect(gets("foto:lot_h_1")).toBe(0);
  });
});
