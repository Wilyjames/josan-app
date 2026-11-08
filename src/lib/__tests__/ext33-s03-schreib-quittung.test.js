// ============================================================
//  28.10.2026 · EXT-33 · S03 (Audit 26.10 ; Koordinator #20, point 6) —
//  L'ÉCRITURE ARRIVÉE DONT LA RÉPONSE S'EST PERDUE.
//
//  Le serveur VALIDE l'écriture, puis la réponse se perd (borne, réseau) :
//  `sSet` la garde en file (doctrine `ausstand`, inchangée). Au rejeu, la
//  version lue AVANT ne correspond plus — c'est la NÔTRE qui a avancé la
//  ligne. Sans quittance, le rejeu tombe sur sa propre écriture.
//
//   ① Schalter ALLUMÉ : l'écriture porte `x-schreib-intent` ; au rejeu, la
//     quittance dit « arrivée » → la file se vide, la version du serveur est
//     reprise, AUCUNE seconde écriture, aucune collision ;
//   ② Schalter allumé, quittance « pas arrivée » : le rejeu d'aujourd'hui,
//     avec la MÊME intention ;
//   ③ Schalter ÉTEINT (défaut) : ni en-tête, ni question au serveur — le
//     chemin d'aujourd'hui, à l'identique.
//  Harnais : le VRAI adaptateur supabase.js sur un PostgREST simulé (même
//  forme que sim5-t6s-refus-ist-kein-konflikt).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const KEY = "state:tankbelegzuordnung";
const DB = { rows: new Map(), quittungen: new Map(), antwortVerloren: false, schreibungen: [], kopfe: [], fragen: [] };
const VERLOREN = () => Object.assign(new Error("Failed to fetch"), { name: "TypeError" });

function abfrage() {
  const st = { op: "select", f: {}, p: null, sel: "", h: {} };
  const lauf = async (einzeln) => {
    const key = st.f.key, r = DB.rows.get(key);
    if (st.op === "select") {
      if (!r) return { data: einzeln ? null : [], error: null, status: 200 };
      const z = {}; for (const c of st.sel.split(",")) z[c] = r[c];
      return { data: einzeln ? z : [z], error: null, status: 200 };
    }
    DB.kopfe.push({ ...st.h });
    let ergebnis;
    if (st.op === "update") {
      if (!r || (st.f.version !== undefined && r.version !== st.f.version)) return { data: [], error: null, status: 200 };
      Object.assign(r, st.p); DB.schreibungen.push(r.value);
      ergebnis = { data: [{ version: r.version }], error: null, status: 200 };
    } else if (st.op === "insert") {
      if (r) return { data: null, status: 409, error: { code: "23505", message: "duplicate key value violates unique constraint" } };
      DB.rows.set(st.p.key, { ...st.p }); DB.schreibungen.push(st.p.value);
      ergebnis = { data: [{ version: st.p.version }], error: null, status: 201 };
    } else {
      DB.rows.set(st.p.key, { ...st.p, version: (r ? r.version : 0) + 1 }); DB.schreibungen.push(st.p.value);
      ergebnis = { data: null, error: null, status: 201 };
    }
    // Le trigger serveur : la quittance naît DANS la transaction de l'écriture.
    const intent = st.h["x-schreib-intent"];
    if (intent) DB.quittungen.set(intent, { key: st.op === "update" ? key : st.p.key, version: DB.rows.get(st.op === "update" ? key : st.p.key).version });
    if (DB.antwortVerloren) { DB.antwortVerloren = false; throw VERLOREN(); }   // validé, réponse perdue
    return ergebnis;
  };
  const b = {
    select(sel) { if (st.op === "select") st.sel = sel; return b; },
    update(p) { st.op = "update"; st.p = p; return b; },
    insert(p) { st.op = "insert"; st.p = p; return b; },
    upsert(p) { st.op = "upsert"; st.p = p; st.f.key = p.key; return b; },
    eq(c, v) { st.f[c] = v; return b; },
    setHeader(n, v) { st.h[n] = v; return b; },
    like() { return b; }, order() { return b; }, limit() { return b; }, gte() { return b; }, lte() { return b; },
    maybeSingle() { return lauf(true); },
    then(ok, nein) { if (st.op === "insert") st.f.key = st.p.key; return lauf(false).then(ok, nein); },
  };
  return b;
}

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => abfrage(),
    rpc: async (nom, args) => {
      if (nom !== "schreib_quittung") return { data: null, error: null };
      DB.fragen.push(args.p_intent);
      const q = DB.quittungen.get(args.p_intent);
      return { data: q ? { angekommen: true, ...q } : { angekommen: false }, error: null };
    },
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      // h2-mineurs-reprise (06.11.2026) : une SESSION ouverte. Depuis H2-ter §13.8 · 2, `kontoId() → null`
      // veut dire « personne de connu » et la saisie est garée `konto_unbekannt` (banc h2ter-file-comptes ②).
      // Ce banc mesure autre chose ; il ne mesurait pas un monde sans compte : il écrit au serveur, comme
      // un compte connecté. Données inventées.
      getSession: async () => ({ data: { session: { user: { id: "u-ext33-s03" } } } }),
      refreshSession: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({}),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: () => {},
  }),
}));

let S, ls;
async function laden(schalter) {
  vi.resetModules();
  DB.rows.clear(); DB.quittungen.clear(); DB.antwortVerloren = false;
  DB.schreibungen.length = 0; DB.kopfe.length = 0; DB.fragen.length = 0;
  ls = new Map();
  if (schalter) ls.set("v2:schreib_quittung", "1");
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
  DB.rows.set(KEY, { key: KEY, value: JSON.stringify({ B1: "F0" }), version: 4, updated_at: "2026-10-28T08:00:00.000Z" });
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** Lue (v4), écrite ; le serveur valide (v5) et la réponse se perd. */
async function ecritureSansReponse() {
  await S.sGet(KEY, null);
  DB.antwortVerloren = true;
  await S.sSet(KEY, { B1: "F1" });
  expect(DB.rows.get(KEY).version, "le serveur a validé").toBe(5);
  const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
  expect(e && e.grund, "la réponse perdue : la saisie attend en file (doctrine inchangée)").toBe("netz");
}

describe("EXT-33 · S03 — l'écriture arrivée ne se rejoue pas contre elle-même", () => {
  it("① Schalter allumé : quittance « arrivée » → file vide, aucune seconde écriture, aucune collision", async () => {
    await laden(true);
    await ecritureSansReponse();
    const intent = DB.kopfe[0]["x-schreib-intent"];
    expect(intent, "l'écriture a porté son intention").toMatch(/^[0-9a-f-]{36}$/);
    const n = DB.schreibungen.length;
    const r = await S.ausstandSenden();
    expect(DB.fragen, "la question au serveur, avec CETTE intention").toEqual([intent]);
    expect(DB.schreibungen.length - n, "aucune seconde écriture").toBe(0);
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY), "la file est vide").toBeFalsy();
    expect(r.gesendet).toBe(1);
    expect(r.abbruchGrund ?? null, "aucune collision annoncée").toBe(null);
    expect(JSON.parse(DB.rows.get(KEY).value)).toEqual({ B1: "F1" });
    // La version du serveur est reprise : la saisie suivante passe du premier coup.
    await S.sSet(KEY, { B1: "F2" });
    expect(DB.rows.get(KEY).version).toBe(6);
    expect(JSON.parse(DB.rows.get(KEY).value)).toEqual({ B1: "F2" });
  });

  it("② Schalter allumé, quittance « pas arrivée » : le rejeu d'aujourd'hui, même intention", async () => {
    await laden(true);
    await S.sGet(KEY, null);
    DB.antwortVerloren = true;
    // Le serveur N'a PAS validé cette fois : on retire ce qu'il aurait fait.
    const vorher = { ...DB.rows.get(KEY) };
    await S.sSet(KEY, { B1: "F1" });
    const intent = DB.kopfe[0]["x-schreib-intent"];
    DB.rows.set(KEY, vorher); DB.quittungen.clear(); DB.schreibungen.length = 0;
    await S.ausstandSenden();
    expect(DB.fragen).toEqual([intent]);
    expect(DB.schreibungen, "le rejeu est parti").toHaveLength(1);
    expect(DB.kopfe.at(-1)["x-schreib-intent"], "avec la MÊME intention").toBe(intent);
    expect(JSON.parse(DB.rows.get(KEY).value)).toEqual({ B1: "F1" });
  });

  it("③ Schalter éteint (défaut) : ni en-tête, ni question — le chemin d'aujourd'hui", async () => {
    await laden(false);
    await ecritureSansReponse();
    await S.ausstandSenden();
    expect(DB.kopfe.every((h) => !("x-schreib-intent" in h)), "aucun en-tête").toBe(true);
    expect(DB.fragen, "aucune question au serveur").toEqual([]);
    const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
    expect(!e || !("intent" in e), "aucune intention dans la file").toBe(true);
  });
});

describe("EXT-33 · S03 — l'intention ne passe JAMAIS à une autre saisie", () => {
  it("④ deux saisies de suite sur la clé : chacune part avec SA propre intention", async () => {
    await laden(true);
    await S.sGet(KEY, null);
    await Promise.all([S.sSet(KEY, { B1: "F1" }), S.sSet(KEY, { B1: "F2" })]);
    const intents = DB.kopfe.map((h) => h["x-schreib-intent"]).filter(Boolean);
    expect(new Set(intents).size, "deux écritures, deux intentions distinctes").toBe(intents.length);
    for (const [intent, q] of DB.quittungen) {
      const i = DB.kopfe.findIndex((h) => h["x-schreib-intent"] === intent);
      expect(JSON.parse(DB.schreibungen[i]), "la quittance nomme la saisie qui l'a portée").toEqual(i === 0 ? { B1: "F1" } : { B1: "F2" });
      expect(q.key).toBe(KEY);
    }
  });
});
