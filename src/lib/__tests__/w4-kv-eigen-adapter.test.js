// ============================================================
//  W4 · 27.10.2026 — LA PORTE DU MAGASIN DEMANDE LA PART, ET SEULEMENT ELLE.
//
//  Joue le VRAI `src/supabase.js` puis le vrai `storage.js` (seul
//  `createClient` est feint, comme T6-S) : une table `app_state` en mémoire
//  que la RLS cache au Mitarbeiter pour les quatre clés partagées, et les
//  deux RPC de 20261027040100.
//   ① un profil Dispo lit la ligne : aucune RPC, rien ne change ;
//   ② le Mitarbeiter : la ligne cachée → sa part ; l'écriture part en part,
//     avec la version lue — jamais d'UPDATE ni d'INSERT du blob ;
//   ③ version périmée (PT409) → une collision, comme la maison les connaît ;
//   ④ RPC pas encore posée → le repli d'avant ; une clé hors liste ne
//     demande jamais la part ;
//   ⑤ la lecture groupée (getViele) demande la part des clés partagées ;
//   ⑥ la liste du client = les clés de app_state_eigen_spec.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { EIGEN_SCHLUESSEL, eigenSchluessel } from "../kvEigen.js";

const FUEL = "state:fuelreq";
const VOLL = { anfragen: [{ id: "a1", maId: "ma-1" }, { id: "a2", maId: "ma-2" }], konten: {} };
const DB = { rows: new Map(), ma: false, rpc: [], allers: [], ohneRpc: false, konto: "konto-1" };
const versteckt = (key) => DB.ma && eigenSchluessel(key);

function abfrage(tabelle = "app_state") {
  const st = { op: "select", f: {}, p: null, sel: "", in: null };
  const lauf = async (einzeln) => {
    // 28.10.2026 · train-r35 (Komposition Lohn-Perf × r35-perf) : `allers` compte les lectures de la LIGNE
    // (app_state). La lecture de fond de app_config (backendFlag.ladeKonfig : read_from, kv_spiegel) passait
    // par le même double et tombait, selon le chargement des modules, dans la fenêtre de ⑦/⑦b (suite : 2 au
    // lieu de 1). Elle rend toujours zéro ligne, mais ne compte plus comme un aller vers app_state.
    if (tabelle !== "app_state") return { data: einzeln ? null : [], error: null, status: 200 };
    DB.allers.push(st.op);
    if (st.op === "select") {
      if (st.in) {
        const z = st.in.filter((k) => DB.rows.has(k) && !versteckt(k)).map((k) => ({ key: k, ...DB.rows.get(k) }));
        return { data: z, error: null, status: 200 };
      }
      const r = DB.rows.get(st.f.key);
      if (!r || versteckt(st.f.key)) return { data: einzeln ? null : [], error: null, status: 200 };
      return { data: einzeln ? { value: r.value, version: r.version } : [r], error: null, status: 200 };
    }
    if (st.op === "update") {
      const r = DB.rows.get(st.f.key);
      if (!r || versteckt(st.f.key) || r.version !== st.f.version) return { data: [], error: null, status: 200 };
      Object.assign(r, st.p);
      return { data: [{ version: r.version }], error: null, status: 200 };
    }
    return { data: null, status: 403, error: { code: "42501", message: "rls" } };
  };
  const b = {
    select(sel) { if (st.op === "select") st.sel = sel; return b; },
    update(p) { st.op = "update"; st.p = p; return b; },
    insert(p) { st.op = "insert"; st.p = p; return b; },
    upsert(p) { st.op = "upsert"; st.p = p; return b; },
    eq(c, v) { st.f[c] = v; return b; },
    in(c, v) { st.in = v; return b; },
    not() { return b; }, like() { return b; }, order() { return b; }, limit() { return b; }, gt() { return b; }, gte() { return b; }, lte() { return b; },
    abortSignal() { return b; },
    maybeSingle() { return lauf(true); },
    then(ok, nein) { return lauf(false).then(ok, nein); },
  };
  return b;
}

function rpcLauf(name, args) { return rpcAntwort(name, args); }
function rpc(name, args) {
  DB.rpc.push([name, args]);
  const lauf = () => rpcAntwort(name, args);
  const p = { abortSignal() { return p; }, then(ok, nein) { return lauf().then(ok, nein); } };
  return p;
}
async function rpcAntwort(name, args) {
  {
    if (DB.ohneRpc) return { data: null, status: 404, error: { code: "PGRST202", message: "not found" } };
    if (name === "app_state_eigen_lesen") {
      const r = DB.rows.get(args.p_key);
      if (!r) return { data: null, error: null, status: 200 };
      const v = JSON.parse(r.value);
      const teil = { ...v, anfragen: (v.anfragen || []).filter((a) => a.maId === "ma-1") };
      return { data: { value: JSON.stringify(teil), version: r.version }, error: null, status: 200 };
    }
    // 28.10.2026 · R3.5.5 EXT-27 H4 : le serveur a la porte groupée (20261030350000) — elle rend, clé par clé,
    // exactement app_state_eigen_lesen ; le double la compose donc à partir de la même réponse.
    if (name === "app_state_eigen_viele_lesen") {
      const aus = {};
      for (const k of args.p_keys) { const { data } = await rpcLauf("app_state_eigen_lesen", { p_key: k }); aus[k] = data; }
      return { data: aus, error: null, status: 200 };
    }
    if (name === "app_state_eigen_schreiben") {
      const r = DB.rows.get(args.p_key);
      if (args.p_version != null && r.version !== args.p_version)
        return { data: null, status: 409, error: { code: "PT409", message: "Kollision" } };
      const neu = JSON.parse(args.p_wert);
      const alt = JSON.parse(r.value);
      const fremd = alt.anfragen.filter((a) => a.maId !== "ma-1");
      r.value = JSON.stringify({ ...alt, anfragen: [...neu.anfragen, ...fremd] });
      r.version += 1;
      return { data: { version: r.version }, error: null, status: 200 };
    }
    return { data: null, status: 404, error: { code: "PGRST202", message: "not found" } };
  }
}

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (t) => abfrage(t),
    rpc: (n, a) => rpc(n, a),
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      getSession: async () => ({ data: { session: DB.konto ? { user: { id: DB.konto } } : null } }),   // R3.5 : le jeton de la session (DB.konto)
      refreshSession: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({}),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: () => {},
  }),
}));

// R3.5 · 28.10.2026 (perf login) : state:fuelreq passe d'abord par la porte des tables (IMMER_UEBER_TUER,
// kvTabellenLesen.js) ; ce monde n'a PAS la porte (404) : une tentative au plus, puis le chemin app_state
// qu'on juge ici. La route par la porte, part comprise, est jugée par r31-ma-kraftstoff-alltag-pglite (SQL réel).
const ohneTuer = (l) => l.filter(([n]) => !String(n).startsWith("kv_tabellen_lesen"));
const tuerVersuche = () => DB.rpc.length - ohneTuer(DB.rpc).length;

let S;
beforeEach(async () => {
  vi.resetModules();
  DB.rows.clear(); DB.ma = false; DB.rpc.length = 0; DB.allers.length = 0; DB.ohneRpc = false; DB.konto = "konto-1";
  const ls = new Map();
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
  S = await import("../storage.js");
  S.setDemo(false);
  DB.rows.set(FUEL, { value: JSON.stringify(VOLL), version: 3, updated_at: "2026-10-27T08:00:00.000Z" });
  DB.rows.set("state:abschluss", { value: JSON.stringify({ inventar: [] }), version: 1, updated_at: "2026-10-27T08:00:00.000Z" });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("W4 — la part du Mitarbeiter par la porte du magasin", () => {
  it("① Dispo : la ligne, sans RPC ; l'écriture reste l'UPDATE à version", async () => {
    const v = await S.sGet(FUEL, null);
    expect(v).toEqual(VOLL);
    await S.sSet(FUEL, { ...v, konten: { x: 1 } });
    expect(ohneTuer(DB.rpc)).toEqual([]);
    expect(tuerVersuche()).toBeLessThanOrEqual(1);
    expect(DB.rows.get(FUEL).version).toBe(4);
  });

  it("② Mitarbeiter : sa part, puis l'écriture en part avec la version lue", async () => {
    DB.ma = true;
    const v = await S.sGet(FUEL, null);
    expect(v.anfragen.map((a) => a.id)).toEqual(["a1"]);
    DB.allers.length = 0;
    await S.sSet(FUEL, { ...v, anfragen: [...v.anfragen, { id: "a9", maId: "ma-1" }] });
    const schreiben = DB.rpc.filter(([n]) => n === "app_state_eigen_schreiben");
    expect(schreiben).toHaveLength(1);
    expect(schreiben[0][1].p_version).toBe(3);
    expect(DB.allers.filter((a) => a !== "select")).toEqual([]);
    expect(JSON.parse(DB.rows.get(FUEL).value).anfragen.map((a) => a.id)).toEqual(["a1", "a9", "a2"]);
  });

  it("③ version périmée : une collision", async () => {
    DB.ma = true;
    const v = await S.sGet(FUEL, null);
    DB.rows.get(FUEL).version = 7;
    const e = await S.sSet(FUEL, { ...v, x: 1 }).then(() => null, (x) => x);
    expect(e && S.istKollision(e)).toBe(true);
  });

  it("④ RPC absente : le repli d'avant ; une clé hors liste ne demande jamais la part", async () => {
    DB.ma = true; DB.ohneRpc = true;
    expect(await S.sGet(FUEL, { leer: true })).toEqual({ leer: true });
    DB.ohneRpc = false; DB.rpc.length = 0;
    DB.rows.delete("state:abschluss");
    expect(await S.sGet("state:abschluss", null)).toBeNull();
    expect(DB.rpc).toEqual([]);
  });

  it("⑤ la lecture groupée demande la part des clés partagées", async () => {
    DB.ma = true;
    const o = await S.sGetViele([FUEL, "state:abschluss"], null);   // r35 : state:material a désormais une part   // t24 : ni qualis (B1) ni hinweise (KV-DROITS) — state:abschluss, sans part
    expect(o[FUEL].anfragen.map((a) => a.id)).toEqual(["a1"]);
    expect(o["state:abschluss"]).toEqual({ inventar: [] });
    // 28.10.2026 · R3.5.5 EXT-27 H4 — Zusicherung angepasst : die gruppierte Lesung fragt die Part weiter GENAU
    // EINMAL, jetzt über die Bündel-Tür (je Schlüssel die Antwort von app_state_eigen_lesen) ; Ergebnis oben unverändert.
    expect(ohneTuer(DB.rpc).map(([n, a]) => [n, a.p_keys || a.p_key])).toEqual([["app_state_eigen_viele_lesen", [FUEL]]]);   // train-r35 28.10.2026 : r35-perf (la porte groupée, hors compte) × lohn-perf (state:qualis), les deux gardés
    expect(tuerVersuche()).toBeLessThanOrEqual(1);
  });

  it("⑦ R3.5 : une clé déjà lue en part va droit à sa part — un aller-retour, pas deux", async () => {
    DB.ma = true;
    await S.sGet(FUEL, null);
    DB.allers.length = 0; DB.rpc.length = 0;
    const v = await S.sGet(FUEL, null);
    expect(v.anfragen.map((a) => a.id)).toEqual(["a1"]);
    expect(DB.allers).toEqual([]);   // la ligne cachée n'est plus redemandée
    expect(DB.rpc.map(([n, a]) => [n, a.p_key])).toEqual([["app_state_eigen_lesen", FUEL]]);
    // la part disparaît (droits rendus) : le chemin d'avant, la ligne
    DB.ma = false; DB.ohneRpc = true; DB.allers.length = 0;
    expect((await S.sGet(FUEL, null)).anfragen.map((a) => a.id)).toEqual(["a1", "a2"]);
    expect(DB.allers).toEqual(["select"]);
  });

  it("⑦b R3.5 (EXT-14) : un autre compte sans événement d'auth n'hérite pas de la part", async () => {
    DB.ma = true;
    await S.sGet(FUEL, null);                  // konto-1 lit en part
    DB.konto = "konto-2"; DB.ma = false;       // le jeton change, onAuthStateChange muet
    DB.allers.length = 0; DB.rpc.length = 0;
    expect((await S.sGet(FUEL, null)).anfragen.map((a) => a.id)).toEqual(["a1", "a2"]);
    expect(DB.allers).toEqual(["select"]);    // la ligne, pas de raccourci
    DB.konto = null; DB.ma = true; DB.allers.length = 0; DB.rpc.length = 0;
    await S.sGet(FUEL, null);                  // sans session : jamais de raccourci
    expect(DB.allers).toEqual(["select"]);
  });

  it("⑥ la liste du client = les clés de app_state_eigen_spec ; demo: suit son nom réel", () => {
    // 27.10.2026 — quatre migrations sèment la liste (+ 20261113433000, L-D7 v2 : lohnfreigabe ; + 20261113432590, UK-01 : unterkunft_probleme ; + 20261031138200, QCM C3 b : buerokonfig, bueroabschluss ; + 20261103160000 : tankbelegzuordnung ; + 20261106120000 DROITS-FUITES B1 : ist, conf, conf2, verf, wa, qualis, durchfuehrung ; + 20261108100000 KV-DROITS : unterkunft, hinweise ; + 20261108100300 KV-DROITS A10 : chatindex, fileindex, notifstatus, nichtkonformitaeten, dokumentregister, dokumentregister_zeiger) (040100 : les parts, 040400 : sans montants, 040750 : stammdaten, 040770 : Anträge, dispoprofiles, 040820 : Personalakte).
    const keys = readdirSync(new URL("../../../supabase/migrations/", import.meta.url))
      .filter((f) => ["20261027040100", "20261027040400", "20261027040750", "20261027040770", "20261027040820", "20261029180600", "20261029180700", "20261031138200", "20261103160000", "20261106120000", "20261107115200", "20261107192600", "20261108100000", "20261108100300", "20261113433000", "20261113432590"].some((v) => f.startsWith(v)))
      .flatMap((mig) => {
        const sql = readFileSync(new URL("../../../supabase/migrations/" + mig, import.meta.url), "utf8");
        const teil = sql.slice(sql.indexOf("insert into public.app_state_eigen_spec"));
        return [...teil.matchAll(/^\s*\('((?:state|app|plan):[a-z0-9_:]+\*?)', '\{/gm)].map((m) => m[1]);
      });
    keys.push("state:anschlaege", "state:anschlag_lesungen");   // train 25 (A.t24) : + 20261107115200 dans la liste (doku-mineurs D-3 sème state:dokumentationen à app_state_eigen_spec, l.33-34)   // notation-brett 07.11 : 20261107132600 (eigen_spec par projektor, hors liste ci-dessus)
    expect([...keys].sort()).toEqual([...EIGEN_SCHLUESSEL].sort());
    expect(eigenSchluessel("demo:state:notation")).toBe(true);
    expect(eigenSchluessel("state:abschluss")).toBe(false);   // neutre : ni qualis (droits-fuites B1), ni hinweise (KV-DROITS), ni lnklaerung (ln-l123) — une clé sans part
    expect(eigenSchluessel("plan:week:KW44")).toBe(true);   // r35 : « plan:week:* », la famille
  });
});
