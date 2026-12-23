// ============================================================
//  SIM5 · T6-S — UN REFUS N'EST PAS UN CONFLIT.
//
//  DÉCISION DE PROPRIETAIRE (23.10, « décide selon ton vorschlag »). Le défaut
//  de production, cause racine du hotfix J-LOHN-BLOCK : le profil `qm` VOIT
//  la paie et ne l'ÉCRIT pas. Son geste (une ligne PSA, avant le volet ③)
//  redéposait `state:lohnsaetze` inchangé ; la policy d'UPDATE filtrait la
//  ligne, l'UPDATE conditionnel touchait ZÉRO ligne sans erreur, et
//  `supabase.js#set` en faisait « Kollision: state:lohnsaetze » — l'écran
//  disait « Daten wurden zwischenzeitlich geändert » alors que personne
//  n'avait rien changé.
//
//  CE BANC JOUE LE VRAI `src/supabase.js` (seul `createClient` est feint) :
//  une table `app_state` en mémoire, servie comme PostgREST la sert — un
//  UPDATE filtré par la RLS rend `data: []` et AUCUNE erreur, un INSERT
//  refusé rend 42501/403 —, puis le vrai `storage.js` par-dessus. Il compte
//  aussi les allers au serveur : la relecture ne coûte qu'au cas « zéro
//  ligne ».
//
//  LES TROIS CAS de la règle (lib/nullZeilenRefus.js) :
//    (a) version relue ≠ attendue → collision, strictement comme avant ;
//    (b) version relue = attendue → refus `verweigert`, avec son motif ;
//    (c) ligne illisible à la relecture → collision, comme avant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { NUR_LESEN_REFUS_TEXT } from "../nullZeilenRefus.js";
import { istRechtRefus } from "../../data/repositories/planung.js";

const LOHN_KEY = "state:lohnsaetze";
const PSA_KEY = "app:stammdaten";
const LOHN_WRITE = new Set(["master", "chefin", "lohn"]);   // lohn.write côté serveur (Q23, Q15)
const SUPA = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");

// ------------------------------------------------------------
//  LE SERVEUR. Une ligne par clef ; `rolle` = le profil de la session.
//  SELECT : tout le monde lit (sauf `leseSperre`, cas c). UPDATE : la policy
//  (USING) ne laisse voir la ligne de paie qu'à qui a `lohn.write`.
// ------------------------------------------------------------
const DB = { rows: new Map(), rolle: "qm", leseSperre: false, allers: [] };
const darfSchreiben = (key) => key !== LOHN_KEY || LOHN_WRITE.has(DB.rolle);
const RLS_INSERT = () => ({ data: null, status: 403,
  error: { code: "42501", message: "new row violates row-level security policy for table \"app_state\"" } });

function abfrage() {
  const st = { op: "select", f: {}, p: null, sel: "" };
  const lauf = async (einzeln) => {
    DB.allers.push(st.op);
    const key = st.f.key, r = DB.rows.get(key);
    if (st.op === "select") {
      if (DB.leseSperre || !r) return { data: einzeln ? null : [], error: null, status: 200 };
      const z = {};
      for (const c of st.sel.split(",")) z[c] = r[c];
      return { data: einzeln ? z : [z], error: null, status: 200 };
    }
    if (st.op === "update") {
      // PostgREST : la RLS FILTRE (USING) — zéro ligne, pas d'erreur.
      const trifft = r && darfSchreiben(key) && (st.f.version === undefined || r.version === st.f.version);
      if (!trifft) return { data: [], error: null, status: 200 };
      Object.assign(r, st.p);
      return { data: [{ version: r.version }], error: null, status: 200 };
    }
    if (st.op === "insert") {
      if (!darfSchreiben(st.p.key)) return RLS_INSERT();
      if (r) return { data: null, status: 409, error: { code: "23505", message: "duplicate key value violates unique constraint" } };
      DB.rows.set(st.p.key, { ...st.p });
      return { data: [{ version: st.p.version }], error: null, status: 201 };
    }
    // upsert inconditionnel
    if (!darfSchreiben(st.p.key)) return RLS_INSERT();
    DB.rows.set(st.p.key, { ...st.p, version: (r ? r.version : 0) + 1 });
    return { data: null, error: null, status: 201 };
  };
  const b = {
    select(sel) { if (st.op === "select") st.sel = sel; return b; },
    update(p) { st.op = "update"; st.p = p; return b; },
    insert(p) { st.op = "insert"; st.p = p; return b; },
    upsert(p) { st.op = "upsert"; st.p = p; st.f.key = p.key; return b; },
    eq(c, v) { st.f[c] = v; return b; },
    like() { return b; }, order() { return b; }, limit() { return b; }, gte() { return b; }, lte() { return b; },
    maybeSingle() { return lauf(true); },
    then(ok, nein) { if (st.op === "insert") st.f.key = st.p.key; return lauf(false).then(ok, nein); },
  };
  return b;
}

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => abfrage(),
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      // h2-mineurs-reprise (06.11.2026) : une SESSION ouverte. Depuis H2-ter §13.8 · 2, `kontoId() → null`
      // veut dire « personne de connu » et la saisie est garée `konto_unbekannt` (banc h2ter-file-comptes ②).
      // Ce banc mesure autre chose ; il ne mesurait pas un monde sans compte : il écrit au serveur, comme
      // un compte connecté. Données inventées.
      getSession: async () => ({ data: { session: { user: { id: "u-sim5-t6s" } } } }),
      refreshSession: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({}),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: () => {},
  }),
}));

const saeen = (key, wert, version = 1) =>
  DB.rows.set(key, { key, value: JSON.stringify(wert), version, updated_at: "2026-10-23T08:00:00.000Z" });
const PAIE = { loehne: { m1: { std: 18 } }, funktionsZusaetze: { 100: 1 } };

let S;
beforeEach(async () => {
  vi.resetModules();
  DB.rows.clear(); DB.rolle = "qm"; DB.leseSperre = false; DB.allers.length = 0;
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
  await import("../../supabase.js");            // pose window.storage = le VRAI adaptateur
  S = await import("../storage.js");
  S.setDemo(false);
  saeen(LOHN_KEY, PAIE);
  saeen(PSA_KEY, { psa: { "100 SI": { k: ["Helm"] } } });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const echec = (p) => p.then(() => null, (e) => e);

describe("T6-S (b) — la RLS filtre la ligne : c'est un REFUS, pas une collision", () => {
  it("① le défaut de production : qm redépose la paie inchangée → plus de « Kollision: state:lohnsaetze »", async () => {
    const lu = await S.sGet(LOHN_KEY, null);
    const e = await echec(S.sSet(LOHN_KEY, lu));
    expect(e, "le serveur a dit non : l'appelant l'apprend").toBeTruthy();
    expect(e.message, "le message de production").not.toBe("Kollision: " + LOHN_KEY);
    expect(S.istKollision(e), "personne n'a écrit avant lui : pas une collision").toBe(false);
    expect(S.schreibFehlerText(e), "l'écran ne dit plus « zwischenzeitlich geändert »").not.toBe(S.KOLLISION_MELDUNG);
    expect(S.istVerweigert(e), "la maison le classe `verweigert`").toBe(true);
    expect(istRechtRefus(e), "App.jsx le reconnaît comme refus de droit").toBe(true);
    expect(JSON.parse(DB.rows.get(LOHN_KEY).value), "la paie est intacte").toEqual(PAIE);
  });

  it("② le refus porte son motif — lire oui, écrire non — et rien n'est perdu : l'entrée reste au parc, `verweigert`", async () => {
    const lu = await S.sGet(LOHN_KEY, null);
    const e = await echec(S.sSet(LOHN_KEY, { ...lu, loehne: { m1: { std: 25 } } }));
    expect(e.message).toBe(NUR_LESEN_REFUS_TEXT);
    expect(e.code).toBe("42501");
    expect(e.status).toBe(403);
    const file = S.ausstehendeSchreibungen();
    //  24.10.2026 — `wartetAufBestaetigung` était `true` ici. Il vaut désormais
    //  TOUJOURS `false` (`99af3856b`), sur l'ordre que Proprietaire a dit trois fois
    //  (14.10, 16.10, 22.10) : « je ne veux plus voir ces bandes jaunes. tout
    //  doit se faire automatiquement, sans qu'on ne clique sur ok ». CE QUE LA
    //  CLAUSE DIT DANS SON TITRE N'A PAS BOUGÉ et reste mesuré : l'entrée RESTE
    //  au parc, sous `verweigert`, et rien n'est perdu — elle est seulement
    //  récupérable sans qu'on attende un clic.
    expect(file.map((x) => [x.key, x.grund, x.wartetAufBestaetigung])).toEqual([[LOHN_KEY, "verweigert", false]]);
    const r = await S.ausstandVerwerfen(LOHN_KEY, "qm darf die Lohnsätze nicht ändern", "qm");
    expect(r.ok, "« Verwerfen » la résout, comme une collision").toBe(true);
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
  });

  it("③ un seul aller de plus, et seulement au cas « zéro ligne » : le chemin nominal n'en paie aucun", async () => {
    DB.rolle = "lohn";
    const lu = await S.sGet(LOHN_KEY, null);
    DB.allers.length = 0;
    await S.sSet(LOHN_KEY, { ...lu, loehne: { m1: { std: 19 } } });
    expect(DB.allers, "nominal : l'UPDATE seul").toEqual(["update"]);
    DB.rolle = "qm";
    await S.sGet(LOHN_KEY, null);
    DB.allers.length = 0;
    await echec(S.sSet(LOHN_KEY, { x: 1 }));
    expect(DB.allers, "refus : l'UPDATE, puis UNE relecture — et pas dix reprises").toEqual(["update", "select"]);
  });

  it("③bis par un repository (`sSeriell`) : le refus ne déclenche pas les dix reprises de la collision", async () => {
    DB.allers.length = 0;
    const e = await echec(S.sSeriell(LOHN_KEY, async () => {
      const sd = await S.sGet(LOHN_KEY, null);
      await S.sSet(LOHN_KEY, { ...sd, z: 1 });
    }));
    expect(S.istVerweigert(e)).toBe(true);
    expect(DB.allers.filter((a) => a === "update"), "une tentative, pas dix").toHaveLength(1);
  });

  it("④ n°428 et idempotence : le refus ne pose PAS la garde de la collision — la file n'est pas bloquée, l'entrée n'est pas doublée", async () => {
    const lu = await S.sGet(LOHN_KEY, null);
    await echec(S.sSet(LOHN_KEY, { ...lu, a: 1 }));
    DB.allers.length = 0;
    const e2 = await echec(S.sSet(LOHN_KEY, { ...lu, a: 2 }));
    expect(S.istKollision(e2), "pas de « Kollision (veraltet) » locale : la version lue tient toujours").toBe(false);
    expect(DB.allers, "la seconde part au serveur avec la même attente, et se fait refuser de même").toEqual(["update", "select"]);
    const file = S.ausstehendeSchreibungen().filter((x) => x.key === LOHN_KEY);
    expect(file, "une clef, une entrée — la dernière saisie").toHaveLength(1);
    // Les AUTRES clefs passent : le refus ne prend rien en otage.
    const psa = await S.sGet(PSA_KEY, null);
    await S.sSet(PSA_KEY, { psa: { "100 SI": { k: ["Helm", "Weste"] } } });
    expect(JSON.parse(DB.rows.get(PSA_KEY).value).psa["100 SI"].k).toEqual(["Helm", "Weste"]);
    expect(psa).toBeTruthy();
  });

  it("⑤ au REJEU de la file : le refus est classé `verweigert` — il part à la corbeille, il n'est PAS fusionné comme une collision", async () => {
    const lu = await S.sGet(LOHN_KEY, null);
    globalThis.navigator.onLine = false;
    const echte = window.storage.set;
    window.storage.set = async () => { throw new TypeError("Failed to fetch"); };
    await S.sSet(LOHN_KEY, { ...lu, b: 1 });                    // tunnel : la saisie part en file, `netz`
    expect(S.ausstehendeSchreibungen().map((x) => x.grund)).toEqual(["netz"]);
    window.storage.set = echte; globalThis.navigator.onLine = true;
    const r = await S.ausstandSenden();
    //  24.10.2026 · LOT CORBEILLE 1424 — CE QUE MESURAIT `abbruchGrund:
    //  "verweigert"` ÉTAIT L'ÉTAT INTERMÉDIAIRE DU CODE MORT : la l.1421 de
    //  storage.js retenait la saisie un tour, puis le chemin des
    //  `HALTEGRUENDE` (l.1351) la mettait de côté AU TOUR SUIVANT — parce que
    //  le chemin écrit par `99af3856b` pour ce cas (l.1424) ne s'exécutait
    //  pas. Le chemin rétabli, le refus est réglé au MÊME tour : ce qui prouve
    //  le classement n'est plus un motif d'arrêt, c'est le SORT. Un refus va à
    //  la corbeille ; une collision, elle, se fusionne et REPART (clause ⑥ et
    //  urgence-2210 ①②③). Les deux sorts restent distincts — c'est le sujet
    //  même de ce banc.
    expect(r.gesendet, "un refus ne part pas : ce n'est pas une collision qu'on fusionne").toBe(0);
    expect(S.ausstehendeSchreibungen(), "plus rien n'attend un OK (ordre du 22.10)").toHaveLength(0);
    const k = S.verworfeneSchreibungen().filter((x) => x.key === LOHN_KEY);
    expect(k, "à la corbeille, récupérable — le sort d'un REFUS, et une seule entrée").toHaveLength(1);
    expect(String(k[0].grund), "et le motif le dit en clair").toMatch(/abgelehnt|beiseitegelegt/);
  });
});

describe("T6-S (a) et (c) — la collision reste la collision, mot pour mot", () => {
  it("⑥ (a) un tiers a écrit (version relue ≠ attendue) : « Kollision », serverStand, n°428 — inchangés", async () => {
    DB.rolle = "lohn";
    const lu = await S.sGet(LOHN_KEY, null);
    saeen(LOHN_KEY, { ...PAIE, dritter: true }, 2);           // l'autre onglet est passé
    const e = await echec(window.storage.set(LOHN_KEY, JSON.stringify({ ...lu, c: 1 }), { da: true, v: 1 }));
    expect(e.kollision).toBe(true);
    expect(e.message).toBe("Kollision: " + LOHN_KEY);
    expect(e.serverStand && e.serverStand.version).toBe(2);
    expect(S.istVerweigert(e), "une collision n'est pas un refus").toBe(false);
  });

  it("⑦ (c) la ligne est illisible à la relecture : on ne devine pas — collision, comme avant", async () => {
    await S.sGet(LOHN_KEY, null);
    DB.leseSperre = true;
    const e = await echec(window.storage.set(LOHN_KEY, JSON.stringify({ d: 1 }), { da: true, v: 1 }));
    expect(e.kollision).toBe(true);
    expect(e.message).toBe("Kollision: " + LOHN_KEY);
    expect(e.serverStand).toBeUndefined();
  });

  it("⑧ la clef neuve (insert, `da: false`) déjà créée par un autre reste une collision", async () => {
    DB.rolle = "lohn";
    await S.sGet(LOHN_KEY, null);
    const e = await echec(window.storage.set(LOHN_KEY, JSON.stringify({ e: 1 }), { da: false }));
    expect(e.kollision).toBe(true);
  });
});

describe("T6-S — la règle est écrite, et elle parle les cinq langues", () => {
  it("⑨ `supabase.js` : les deux chemins de collision restent, la relecture décide avant de nommer", () => {
    // H2 (06.11.2026, grappe « lecture ») : quatre chemins de collision NOMMÉS ont été ajoutés exprès —
    // lecture tombée (supabase.js:419) et écriture sans version connue (supabase.js:1115-1117, ohneErwartungSchreiben,
    // qui relit la ligne AVANT de nommer). Ils sont énumérés ici : tout AUTRE chemin fait tomber le banc.
    const H2_WEGE = [
      // MA-TELEFON (23.12.2026, a825d49a23c) : ce chemin redemande d'abord au serveur ; si c'est le réseau qui manque, c'est une panne, pas
      // une collision (lib/netzOderWeiter.js, banc ma-telefon-netz-ist-keine-kollision-1223-pglite). Le serveur répond : la marque est
      // remise (la relecture l'avait ôtée), et la même collision est nommée.
      "if (eigenSchluessel(key) && leseGefallen.has(key)) { await netzOderWeiter(() => SUPABASE_SPEICHER.get(key)); leseGefallen.add(key); } if (eigenSchluessel(key) && leseGefallen.has(key)) throw Object.assign(await kollisionsFehler(key), { leseGefallen: true });",
      "if (zeile && erw && erw.da === false) throw await kollisionsFehler(key);",
      "if (!zeile && erwV != null) throw await kollisionsFehler(key);",
      "if (zeile && erwV == null && leseGefallen.has(key)) throw Object.assign(await kollisionsFehler(key), { leseGefallen: true });",
    ];
    for (const w of H2_WEGE) expect(SUPA, "chemin H2 nommé").toContain(w);
    expect((SUPA.match(/throw (?:Object\.assign\()?await kollisionsFehler\(key\)/g) || []).length, "les deux chemins d'avant + les quatre chemins H2 énumérés, aucun autre").toBe(2 + H2_WEGE.length);
    expect(SUPA).toContain("if (nullZeilenIstRefus(stand, kannCas && erwartung)) return nurLesenRefus(k);");
    expect(SUPA).toMatch(/import \{ nullZeilenIstRefus, nurLesenRefus \} from "\.\/lib\/nullZeilenRefus\.js";/);
  });

  });
