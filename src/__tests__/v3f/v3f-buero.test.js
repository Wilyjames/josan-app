// ============================================================
//  V3.f (16.11.2026, DIAG) — essai de geste des 3 clés Büro de la vague paie V3,
//  sous la carte read_from ENTIÈRE (règle R9), AVANT (après V2) puis APRES (après V3) :
//    · buero:alter_monat_sperre        (serveur)          — 20261113432280
//    · lohn:buero_ueberlappung_server  (serveur + client) — 20261113432990, lohnSchalter1114.js
//    · buero:monat_uebernehmen_sammel  (client seul)      — buero.js eintragenVieleRoh
//  Serveur : PGlite (basisAufbauen), session REST du compte « lohn », SAVEPOINT
//  autour de chaque appel qui peut échouer, puis relecture « rien d'écrit ».
//  Client : buero.js sur un magasin en mémoire (mise en place de p30), carte
//  posée par clientKarte. Les attentes sont les valeurs MESURÉES.
//  DONNÉES INVENTÉES (ma-v3f-*, m1) ; aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { DA, KARTEN, karteSetzen, clientKarte } from "./_karte.js";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const MONAT_ZU = "2026-10";          // Büro-Monat clos (inventé)
const MONAT_FREI = "2026-09";        // paie libérée pour ma-v3f-frei (inventée)
const z = (id, von, bis, extra = {}) => ({ id, maId: "ma-v3f-1", datum: "2026-11-10", von, bis, stunden: 2, ...extra });
const BASIS = [z("b1", "08:00", "12:00", { stunden: 4 })];

// ------------------------------------------------------------ serveur
let db;
let ZEILE_ZU, ZEILE_FREI, ZEILE_OFFEN;

async function dienstZeile(ref, datum) {
  await db.exec("select set_config('josan.intern', 'on', false)");
  try {
    const r = await db.query("insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden, kategorie) values ($1, $2, 8, 'arbeit') returning id", [ref, datum]);
    return r.rows[0].id;
  } finally { await db.exec("select set_config('josan.intern', '', false)"); }
}

/** Un geste du compte `wer` dans une transaction TOUJOURS annulée ; SAVEPOINT autour de l'appel ;
 *  rend { code, msg, nachher } — nachher = la relecture (service) APRÈS le geste, dans la même transaction. */
async function geste(wer, sql, params, lesen) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    await db.exec("savepoint s");
    let code = "ok", msg = "";
    try {
      const r = await db.query(sql, params);
      if (/^\s*update/i.test(sql) && r.affectedRows === 0) code = "0rows";
    } catch (e) { code = e.code || "?"; msg = String(e.message || e); await db.exec("rollback to savepoint s"); }
    await db.exec("reset role");
    const nachher = lesen ? await lesen() : null;
    return { code, msg, nachher };
  } finally { await db.exec("rollback"); }
}

const zeileStand = (id) => async () => (await db.query("select datum::text d, mitarbeiter_ref r, stunden::float s from public.buero_zeiten where id = $1", [id])).rows[0];
const zaehleRef = (ref) => async () => (await db.query("select count(*)::int n from public.buero_zeiten where mitarbeiter_ref = $1", [ref])).rows[0].n;
const bueroStand = async () => JSON.parse((await db.query("select value::text v from public.app_state where key = 'state:buero'")).rows[0].v);
const UPD_BUERO = "update public.app_state set value = $1 where key = 'state:buero'";
const RPC = "select public.kv_zeilen_setzen('state:buero', $1::jsonb) r";
const rpcNeu = (e) => [JSON.stringify([{ teil: "", id: e.id, neu: JSON.stringify(e) }])];

async function messenServer() {
  const m = {};
  // ① buero:alter_monat_sperre (table buero_zeiten, compte lohn)
  m.k1_insertOffen = await geste("lohn", "insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden, kategorie) values ('ma-v3f-neu', '2026-11-09', 8, 'arbeit')", [], zaehleRef("ma-v3f-neu"));
  m.k1_stundenOffen = await geste("lohn", "update public.buero_zeiten set stunden = 7 where id = $1", [ZEILE_OFFEN], zeileStand(ZEILE_OFFEN));
  m.k1_insertZu = await geste("lohn", "insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden, kategorie) values ('ma-v3f-zu', '2026-10-15', 8, 'arbeit')", [], zaehleRef("ma-v3f-zu"));
  m.k1_rausAusZu = await geste("lohn", "update public.buero_zeiten set datum = '2026-11-03' where id = $1", [ZEILE_ZU], zeileStand(ZEILE_ZU));
  m.k1_freiAndererMa = await geste("lohn", "update public.buero_zeiten set mitarbeiter_ref = 'ma-v3f-autre' where id = $1", [ZEILE_FREI], zeileStand(ZEILE_FREI));
  // ② lohn:buero_ueberlappung_server (app_state state:buero, compte lohn) — blob ET porte kv_zeilen_setzen
  m.k2_blobOhne = await geste("lohn", UPD_BUERO, [JSON.stringify([...BASIS, z("b2", "12:00", "14:00")])], bueroStand);
  m.k2_blobUeber = await geste("lohn", UPD_BUERO, [JSON.stringify([...BASIS, z("b2", "11:00", "14:00")])], bueroStand);
  m.k2_rpcOhne = await geste("lohn", RPC, rpcNeu(z("b3", "13:00", "15:00")), bueroStand);
  m.k2_rpcUeber = await geste("lohn", RPC, rpcNeu(z("b3", "09:00", "10:00")), bueroStand);
  return m;
}

const S = {};
describe.skipIf(!DA)("V3.f Büro · serveur (PGlite), carte read_from ENTIÈRE", () => {
  beforeAll(async () => {
    db = await basisAufbauen();
    await db.query("insert into public.buero_monatsabschluss (monat, status, schnappschuss) values ($1, 'geschlossen', '{\"erfunden\": true}'::jsonb)", [MONAT_ZU]);
    await db.query("insert into public.lohn_freigaben (monat, mitarbeiter_ref, status) values ($1, 'ma-v3f-frei', 'freigegeben')", [MONAT_FREI]);
    ZEILE_ZU = await dienstZeile("ma-v3f-1", "2026-10-06");
    ZEILE_FREI = await dienstZeile("ma-v3f-frei", "2026-09-10");
    ZEILE_OFFEN = await dienstZeile("ma-v3f-1", "2026-11-04");
    await db.query("insert into public.app_state (key, value) values ('state:buero', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(BASIS)]);
    await karteSetzen(db, KARTEN.AVANT); S.avant = await messenServer();
    await karteSetzen(db, KARTEN.APRES); S.apres = await messenServer();
    S.karteApres = (await db.query("select value v from public.app_config where key = 'read_from'")).rows[0].v;
  }, 600000);
  afterAll(async () => { if (db) await db.close(); });

  it("la carte posée est la carte APRES entière, avec les 2 clés serveur à « an »", () => {
    expect(S.karteApres).toEqual(KARTEN.APRES);
    expect(KARTEN.APRES["buero:alter_monat_sperre"]).toBe("an");
    expect(KARTEN.APRES["lohn:buero_ueberlappung_server"]).toBe("an");
    expect(KARTEN.AVANT["buero:alter_monat_sperre"]).toBeUndefined();
    expect(KARTEN.AVANT["lohn:buero_ueberlappung_server"]).toBeUndefined();
  });

  it("① alter_monat_sperre · APRES : la saisie d'un mois ouvert passe", () => {
    expect(S.apres.k1_insertOffen).toMatchObject({ code: "ok", nachher: 1 });
    expect(S.apres.k1_stundenOffen).toMatchObject({ code: "ok", nachher: { d: "2026-11-04", s: 7 } });
  });
  it("① alter_monat_sperre · APRES : mois clos (insert, sortie vers un mois ouvert), salaire libéré (autre salarié) → 23514, rien d'écrit", () => {
    expect(S.apres.k1_insertZu).toMatchObject({ code: "23514", nachher: 0 });
    expect(S.apres.k1_insertZu.msg).toMatch(/Büro-Monat 2026-10 ist geschlossen/);
    expect(S.apres.k1_rausAusZu).toMatchObject({ code: "23514", nachher: { d: "2026-10-06", r: "ma-v3f-1" } });
    expect(S.apres.k1_rausAusZu.msg).toMatch(/Büro-Monat 2026-10 ist geschlossen/);
    expect(S.apres.k1_freiAndererMa).toMatchObject({ code: "23514", nachher: { d: "2026-09-10", r: "ma-v3f-frei" } });
    expect(S.apres.k1_freiAndererMa.msg).toMatch(/Lohn ist freigegeben \(2026-09\)/);
  });
  it("① alter_monat_sperre · AVANT vs APRES : seules la sortie du mois clos et le changement de salarié libéré basculent ok → 23514", () => {
    const v = (m) => ({ insertOffen: m.k1_insertOffen.code, stundenOffen: m.k1_stundenOffen.code, insertZu: m.k1_insertZu.code, rausAusZu: m.k1_rausAusZu.code, freiAndererMa: m.k1_freiAndererMa.code });
    expect(v(S.avant)).toEqual({ insertOffen: "ok", stundenOffen: "ok", insertZu: "23514", rausAusZu: "ok", freiAndererMa: "ok" });
    expect(v(S.apres)).toEqual({ insertOffen: "ok", stundenOffen: "ok", insertZu: "23514", rausAusZu: "23514", freiAndererMa: "23514" });
    expect(S.avant.k1_rausAusZu.nachher.d, "AVANT : la ligne SORT du mois clos").toBe("2026-11-03");
  });

  it("② ueberlappung_server · APRES : une saisie sans chevauchement passe (blob et porte kv_zeilen_setzen)", () => {
    expect(S.apres.k2_blobOhne.code).toBe("ok");
    expect(S.apres.k2_blobOhne.nachher.map((e) => e.id)).toEqual(["b1", "b2"]);
    expect(S.apres.k2_rpcOhne.code).toBe("ok");
    expect(S.apres.k2_rpcOhne.nachher.map((e) => e.id)).toEqual(["b1", "b3"]);
  });
  it("② ueberlappung_server · APRES : une saisie qui chevauche → P0001 « buero_ueberlappung », rien d'écrit", () => {
    for (const k of ["k2_blobUeber", "k2_rpcUeber"]) {
      expect(S.apres[k].code, k).toBe("P0001");
      expect(S.apres[k].msg, k).toMatch(/buero_ueberlappung: 2026-11-10/);
      expect(S.apres[k].nachher, k).toEqual(BASIS);
    }
  });
  it("② ueberlappung_server · AVANT vs APRES : seuls les chevauchements basculent ok → P0001", () => {
    const v = (m) => Object.fromEntries(["k2_blobOhne", "k2_blobUeber", "k2_rpcOhne", "k2_rpcUeber"].map((k) => [k, m[k].code]));
    expect(v(S.avant)).toEqual({ k2_blobOhne: "ok", k2_blobUeber: "ok", k2_rpcOhne: "ok", k2_rpcUeber: "ok" });
    expect(v(S.apres)).toEqual({ k2_blobOhne: "ok", k2_blobUeber: "P0001", k2_rpcOhne: "ok", k2_rpcUeber: "P0001" });
  });
});

// ------------------------------------------------------------ client (mise en place de p30, SANS mock de schalterAn)
const DB = new Map();
const SETS = [];
function speicher() {
  return {
    async get(key) { const r = DB.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) { SETS.push(key); const r = DB.get(key); const v = (r ? r.version : 0) + 1; DB.set(key, { value, version: v }); return { version: v }; },
    async delete(key) { DB.delete(key); return {}; },
    async list() { return { keys: [...DB.keys()] }; },
  };
}
let B, K;
/** Monde neuf (modules frais) + la carte ENTIÈRE posée par clientKarte du MÊME graphe de modules que buero.js. */
async function laden(karte, { abschluss = {} } = {}) {
  vi.resetModules();
  DB.clear(); SETS.length = 0;
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { storage: speicher(), addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  K = await import("./_karte.js");
  K.clientKarte(karte);
  const St = await import("../../lib/storage.js");
  St.setDemo(false);
  B = await import("../../modules/lohn/buero.js");
  DB.set(B.BUERO_ABSCHLUSS_KEY, { value: JSON.stringify(abschluss), version: 1 });
  DB.set("state:lohnfreigabe", { value: "{}", version: 1 });
}
const buero = () => JSON.parse((DB.get("state:buero") || { value: "[]" }).value);
const tage = (monat, n) => Array.from({ length: n }, (_, i) => ({ maId: "m1", datum: `${monat}-${String(i + 2).padStart(2, "0")}`,
  von: "08:00", bis: "12:00", stunden: null, notiz: "", quelle: "nach_vertrag", clientRequestId: `v3f-${monat}-${i + 2}` }));
async function wurf(p) { try { return { ok: await p }; } catch (e) { return { fehler: String(e.message || e) }; } }

/** Les gestes client sous une carte : rend la MESURE. */
async function messenClient(karte) {
  const m = {};
  // ② la porte du chevauchement, par eintragen (une ligne, puis une qui chevauche)
  await laden(karte);
  m.k2_an = (await import("../../lib/lohnSchalter1114.js")).bueroUeberlappungAn();
  m.k2_erste = await wurf(B.bueroRepository.eintragen({ maId: "m1", datum: "2026-11-10", von: "08:00", bis: "12:00", akteur: "Lohnbuero", clientRequestId: "v3f-a" }));
  m.k2_ueber = await wurf(B.bueroRepository.eintragen({ maId: "m1", datum: "2026-11-10", von: "11:00", bis: "14:00", akteur: "Lohnbuero", clientRequestId: "v3f-b" }));
  m.k2_daneben = await wurf(B.bueroRepository.eintragen({ maId: "m1", datum: "2026-11-10", von: "12:00", bis: "14:00", akteur: "Lohnbuero", clientRequestId: "v3f-c" }));
  m.k2_zeilen = buero().map((e) => `${e.von}-${e.bis}`);
  // ③ Monat übernehmen : un mois ouvert, 5 jours
  await laden(karte);
  m.k3_an = (await import("../../data/backendFlag.js")).schalterAn(B.BUERO_SAMMEL_SCHALTER);
  m.k3_offen = await wurf(B.bueroRepository.eintragen({ sammel: tage("2026-11", 5), akteur: "Lohnbuero" }));
  m.k3_offenSets = SETS.filter((k) => k === "state:buero").length;
  m.k3_offenZeilen = buero().length;
  // ③ un vieux mois clos (state:bueroabschluss) : tout refusé, rien d'écrit
  await laden(karte, { abschluss: { "2026-09": { status: "geschlossen" } } });
  m.k3_zu = await wurf(B.bueroRepository.eintragen({ sammel: tage("2026-09", 3), akteur: "Lohnbuero" }));
  m.k3_zuGeschrieben = DB.has("state:buero");
  // ③ + ② : une journée du lot chevauche une autre du lot
  await laden(karte);
  const lot = [...tage("2026-11", 2), { maId: "m1", datum: "2026-11-02", von: "10:00", bis: "13:00", quelle: "manuell", clientRequestId: "v3f-ueber" }];
  m.k3_ueber = await wurf(B.bueroRepository.eintragen({ sammel: lot, akteur: "Lohnbuero" }));
  m.k3_ueberZeilen = buero().length;
  return m;
}

const C = {};
describe.skipIf(!DA)("V3.f Büro · client (buero.js), carte read_from ENTIÈRE", () => {
  beforeAll(async () => {
    try { C.avant = await messenClient(KARTEN.AVANT); C.apres = await messenClient(KARTEN.APRES); }
    finally { if (K) K.clientKarte(null); clientKarte(null); vi.unstubAllGlobals(); vi.restoreAllMocks(); }
  }, 120000);
  afterAll(() => { clientKarte(null); vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("② client · APRES : la porte lit la clé « an » ; la saisie normale et le bord à bord passent ; le chevauchement est refusé, rien d'écrit", () => {
    expect(C.apres.k2_an).toBe(true);
    expect(C.apres.k2_erste.ok).toMatchObject({ von: "08:00", bis: "12:00", stunden: 4 });
    expect(C.apres.k2_ueber.fehler).toMatch(/11:00–14:00 überschneidet sich mit 08:00–12:00 am selben Tag — nicht gebucht/);
    expect(C.apres.k2_daneben.ok).toMatchObject({ von: "12:00", bis: "14:00" });
    expect(C.apres.k2_zeilen).toEqual(["08:00-12:00", "12:00-14:00"]);
  });
  it("② client · AVANT vs APRES : AVANT le chevauchement s'écrit (3 lignes), APRES il est refusé (2 lignes)", () => {
    expect(C.avant.k2_an).toBe(false);
    expect(C.avant.k2_ueber.ok).toMatchObject({ von: "11:00", bis: "14:00" });
    expect(C.avant.k2_zeilen).toEqual(["08:00-12:00", "11:00-14:00", "12:00-14:00"]);
  });

  it("③ sammel · APRES : la reprise d'un mois ouvert part en UN seul envoi de state:buero", () => {
    expect(C.apres.k3_an).toBe(true);
    expect(C.apres.k3_offen.ok.fehler).toEqual([]);
    expect(C.apres.k3_offen.ok.geschrieben).toHaveLength(5);
    expect(C.apres.k3_offenSets).toBe(1);
    expect(C.apres.k3_offenZeilen).toBe(5);
  });
  it("③ sammel · APRES : un vieux mois clos → chaque jour refusé « geschlossen », rien d'écrit", () => {
    expect(C.apres.k3_zu.ok.geschrieben).toEqual([]);
    expect(C.apres.k3_zu.ok.fehler).toHaveLength(3);
    for (const f of C.apres.k3_zu.ok.fehler) expect(f.message).toMatch(/geschlossen/);
    expect(C.apres.k3_zuGeschrieben).toBe(false);
  });
  it("③ + ② · APRES : dans le lot, seule la journée qui chevauche est refusée", () => {
    expect(C.apres.k3_ueber.ok.geschrieben.map((e) => e.clientRequestId)).toEqual(["v3f-2026-11-2", "v3f-2026-11-3"]);
    expect(C.apres.k3_ueber.ok.fehler).toEqual([{ datum: "2026-11-02", message: expect.stringMatching(/überschneidet sich/) }]);
    expect(C.apres.k3_ueberZeilen).toBe(2);
  });
  it("③ sammel · AVANT vs APRES : AVANT `sammel` est ignoré — la porte d'avant jette « Pflicht », rien d'écrit", () => {
    expect(C.avant.k3_an).toBe(false);
    for (const k of ["k3_offen", "k3_zu", "k3_ueber"]) expect(C.avant[k].fehler, k).toMatch(/Mitarbeiter und Datum sind Pflicht/);
    expect(C.avant.k3_offenZeilen).toBe(0);
    expect(C.avant.k3_offenSets).toBe(0);
    expect(C.avant.k3_zuGeschrieben).toBe(false);
    expect(C.avant.k3_ueberZeilen).toBe(0);
  });
});
