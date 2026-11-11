// ============================================================
//  K1-BAU-SIGNATUR · 31.10.2026 (Inhaber : Unterschrift funktioniert nicht
//  immer, sinngemäß ; Diagnose #43 6549525164 ; Koordinator 22:06Z) —
//  DIE UNTERSCHRIFT DES MA-KONTOS KOMMT AM SERVER AN, ODER DAS GERÄT SAGT ES.
//
//  AUFBAU wie die K4-Bank (k4/signatur-speichern-pglite.test.js) : PGlite mit
//  ALLEN Migrationen, supabase.js + storage.js + ablage.js ECHT.
//  ① Kennung   : die maId des Geräts (unterschriftKennung.js) = `app_state_ma_akte()`
//                des Servers — Berta (Profil-Id in den Stammdaten), Dora (Profil-Id
//                NICHT in den Stammdaten : der Server nimmt die rohe Id).
//  ② Fall ④    : Dora unterschreibt mit der Geräte-Kennung → am Server, kein Refus.
//  ③ Nachsenden: Dora, Schreibung hing in der Warteschlange, alte Namens-Kennung →
//                nach dem Nachsenden fehlt sie am Server → die Liste der nicht
//                übernommenen Unterschriften nennt sie (nichts verschwindet still).
//  ④ Nachsenden: Dora mit der Geräte-Kennung → am Server, die Liste bleibt leer.
//  ⑤ ohne Akte : Emil (keine mitarbeiter_id, E-Mail nicht in den Stammdaten ; R60 B1 : NUR
//                ohne Profil-Id — Dora mit roher Id ist zugeordnet, ②) —
//                das Gerät erkennt « ohne Akte », der Refus sagt « Dein Konto ist
//                keinem Mitarbeiter-Datensatz zugeordnet », der Strich bleibt (kein
//                « gespeichert »), nichts wartet.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

// EIN Exemplar der Tür für alle Geräte (vi.resetModules lädt sonst eine leere nach)
vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k1SigKRest || (globalThis.__k1SigKRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__k1SigKRest || (globalThis.__k1SigKRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
await import("jspdf");

const EIN = process.env.K1SIG_EIN === "1";
const KVS = process.env.K1SIG_KVS || "";
const RF = { ...(EIN ? { "schreib_zeile.dokumente": "ein" } : {}), ...(KVS ? { "kvs:dokumente": KVS } : {}) };
const BERTA_U = "00000000-0000-4000-8000-0000516e0001";
const LNB_U = "00000000-0000-4000-8000-0000516e0002";
const DORA_U = "00000000-0000-4000-8000-0000516e0003";
const EMIL_U = "00000000-0000-4000-8000-0000516e0004";
const KEY = "state:dokumente";
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const DORA_ALT = { name: "Dora Muster", maId: "ma-dora", drole: "mitarbeiter" };   // die Namens-Kennung von heute
const EMIL_ALT = { name: "Emil Muster", maId: "ma-emil", drole: "mitarbeiter" };
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const e = (o) => ({ id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name, funktion: o.funktion || "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null });
const EINS = () => [e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }), e({ datum: "2026-10-05", name: "Dora Muster", funktion: "150 SA" }), e({ datum: "2026-10-05", name: "Emil Muster", funktion: "150 SA" })];
const serverDok = async (id) => JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value).find((d) => d.id === id);
const dokuQueue = (S) => S.ausstehendeSchreibungen().filter((x) => x && String(x.key).endsWith(KEY));

const lsMaps = new Map();
/** Ein Gerät = ein Konto, ein Modulgraph, ein localStorage. */
async function geraet(sub, akteur) {
  vi.resetModules();
  G.sub = sub;
  if (!lsMaps.has(sub)) lsMaps.set(sub, new Map());
  const ls = lsMaps.get(sub);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  await ruhe();   // die Sitzung meldet sich (onAuthStateChange)
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur(akteur);
  const A = await import("../../lib/dokument/ablage.js");
  const K = await import("../../lib/dokument/kundenmodus.js");
  const U = await import("../../lib/dokument/unterschrift.js");
  const GB = await import("../../lib/dokument/gabarite.js");
  const SB = await import("../../supabase.js");
  const KN = await import("../../lib/dokument/unterschriftKennung.js");
  const NP = await import("../../lib/dokument/unterschriftNachpruefen.js");
  const FL = await import("../../data/backendFlag.js");
  FL._readFromFuerBank(Object.keys(RF).length ? RF : null);
  { const echt0 = SB.supabase.rpc; SB.supabase.rpc = function (n, a) { if (/dokument/.test(n)) globalThis.__alle = (globalThis.__alle || []).concat(n); return echt0.call(SB.supabase, n, a); }; }
  return { S, A, K, U, GB, SB, KN, NP };
}

let gabarit, dok;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@sig.test'), ($2, 'lnb@sig.test'), ($3, 'dora@sig.test'), ($4, 'emil@sig.test')", [BERTA_U, LNB_U, DORA_U, EMIL_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@sig.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  // ④ : die Fiche liegt am Server unter einer ANDEREN Kennung als auf dem Gerät (Staging : 5 MA-Konten so)
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'dora@sig.test', 'mitarbeiter', 'mitarbeiter', 'alt-dora')", [DORA_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'lnb@sig.test', 'disposition', 'lnb')", [LNB_U]);
  // ⑤ : Konto ohne Akte (Prod 22:06Z : 4 von 85 MA-Profilen so) — keine mitarbeiter_id, E-Mail nicht in den Stammdaten
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'emil@sig.test', 'mitarbeiter', 'mitarbeiter')", [EMIL_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@sig.test" }, { id: "ma-dora", name: "Dora Muster", email: "" }, { id: "ma-emil", name: "Emil Muster", email: "" }] })]);
  const O = await import("../../lib/dokument/objekt.js");
  const KU = await import("../../lib/kunden.js");
  const LNW = await import("../../lib/lnw.js");
  const r = LNW.lnwEntwurf({ kunde: KU.normKunde({ name: "DB InfraGO AG", lnwTyp: KU.LNW_INFRAGO }),
    periode: LNW.lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0], einsaetze: EINS(), kopf: { baustelle: "Musterstadt", anr: "A-SIG-1" } });
  gabarit = r.gabarit;
  dok = (id) => ({ ...O.neuesDokument({ id, ...r.entwurf, jetzt: "2026-10-05T06:00:00.000Z" }), zustand: "gesendet" });
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7)", [KEY, JSON.stringify(["lnw-dora", "lnw-dora-alt", "lnw-dora-neu", "lnw-emil"].map(dok))]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await admin("select public.kv_spiegel_angleichen('dokumente', true)");
  if (Object.keys(RF).length) await admin("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(RF)]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

afterAll(() => { process.stderr.write(`[K1SIG-BAU] EIN=${EIN} KVS=${KVS} alle=${JSON.stringify(globalThis.__alle || [])}\n`); });

const STD = [{ id: "ma-berta", name: "Berta Muster", email: "berta@sig.test" }, { id: "ma-dora", name: "Dora Muster", email: "" }, { id: "ma-emil", name: "Emil Muster", email: "" }];
const KONTO = { berta: { mitarbeiter_id: "ma-berta", email: "berta@sig.test" }, dora: { mitarbeiter_id: "alt-dora", email: "dora@sig.test" }, emil: { mitarbeiter_id: null, email: "emil@sig.test" } };
/** `app_state_ma_akte()` so, wie der Server sie für dieses Konto rechnet. */
const serverAkte = async (sub) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  const r = (await G.db.query("select ma_id from public.app_state_ma_akte()")).rows[0];
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return r ? r.ma_id : null;
};
/** Nach dem Nachsenden : warten, bis die Nachprüfung gelaufen ist (Merkzettel leer), höchstens 3 Takte. */
const nachgeprueft = async (D) => { for (let i = 0; i < 60 && D.NP.gemerkteNachpruefungen().length; i++) await new Promise((r) => setTimeout(r, 250)); };
/** Die Schreibung von state:dokumente scheitert am Netz, solange `aus` gilt. */
function netz(D) {
  const st = globalThis.window.storage; const echt = {};
  for (const m of ["set", "setTeil", "dokSetzen", "setMitEntfernen"]) if (typeof st[m] === "function") echt[m] = st[m];
  let aus = false;
  for (const m of Object.keys(echt)) st[m] = function (...a) { if (aus && String(a[0]).endsWith(KEY)) return Promise.reject(new TypeError("Failed to fetch")); return echt[m].apply(this, a); };
  // EIN (`schreib_zeile.dokumente`) : die Zeilen-Tür geht über supabase.rpc — auch sie fällt aus
  const rpc = D.SB.supabase.rpc;
  D.SB.supabase.rpc = function (n, a) { if (aus && n === "dokumente_zeilen_setzen") return Promise.reject(new TypeError("Failed to fetch")); return rpc.call(this, n, a); };
  return { an() { aus = false; }, ab() { aus = true; } };
}

describe("K1-BAU-SIGNATUR · die Unterschrift des MA-Kontos landet am Server, oder das Gerät sagt es", () => {
  it("① Kennung : die maId des Geräts ist die des Servers (Profil-Id, E-Mail, rohe Id, dann Name)", async () => {
    const D = await geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" });
    const geraetIds = {
      berta: D.KN.unterschriftMaId({ konto: KONTO.berta, mitarbeiter: STD, nameId: "ma-berta" }),
      dora: D.KN.unterschriftMaId({ konto: KONTO.dora, mitarbeiter: STD, nameId: "ma-dora" }),
    };
    const server = { berta: await serverAkte(BERTA_U), dora: await serverAkte(DORA_U) };
    process.stderr.write(`[K1SIG-BAU] ① geraet=${JSON.stringify(geraetIds)} server=${JSON.stringify(server)}\n`);
    expect(geraetIds).toEqual(server);
    // ohne Profil (Demo, geliehene Ansicht) : der Name wie heute
    expect(D.KN.unterschriftMaId({ konto: null, mitarbeiter: STD, nameId: "ma-dora" })).toBe("ma-dora");
  }, 120000);

  it("② Fall ④ : Dora (Profil-Id ≠ Stammdaten-Id) unterschreibt mit der Geräte-Kennung → am Server, kein Refus, nichts wartet", async () => {
    const D = await geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" });
    await D.S.sGet(KEY, []);
    const person = D.KN.unterschriftPerson(DORA_ALT, { konto: KONTO.dora, mitarbeiter: STD });
    const r = await D.A.dokumentAblage.unterschreiben("lnw-dora", gabarit, { zone: "sakra", bild: STRICH, person, einsaetze: EINS() });
    const s = await serverDok("lnw-dora");
    process.stderr.write(`[K1SIG-BAU] ② maId=${person.maId} refus=${JSON.stringify(r.refus || null)} amServer=${s.unterschriften.length}\n`);
    expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    expect(s.unterschriften.map((u) => ({ zone: u.zone, maId: u.maId }))).toEqual([{ zone: "sakra", maId: "alt-dora" }]);
    // R60 B1 : Profil-Id gesetzt (nicht in den Stammdaten) = zugeordnet — kein Streifen « ohne Akte », kein falscher Grund
    expect(D.KN.kontoOhneAkte({ konto: KONTO.dora, mitarbeiter: STD }), "Dora ist am Server zugeordnet (rohe Id)").toBe(false);
    expect(person.ohneAkte).toBeUndefined();
    expect(dokuQueue(D.S)).toEqual([]);
  }, 120000);

  it("③ Nachsenden : hing die Schreibung in der Warteschlange und entfernt der Server die Unterschrift → das Gerät nennt sie danach", async () => {
    const D = await geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" });
    await D.S.sGet(KEY, []);
    const n = netz(D); n.ab();
    const r = await D.A.dokumentAblage.unterschreiben("lnw-dora-alt", gabarit, { zone: "sakra", bild: STRICH, person: DORA_ALT, einsaetze: EINS() });
    expect(r.refus, "offline : kein Refus, die Schreibung wartet").toBeUndefined();
    expect(dokuQueue(D.S).length, "die Schreibung wartet").toBe(1);
    expect(D.NP.gemerkteNachpruefungen().map((x) => x.id)).toEqual(["lnw-dora-alt"]);
    n.an();
    await D.S.ausstandSenden(); await ruhe(); await nachgeprueft(D);
    const s = await serverDok("lnw-dora-alt");
    const nein = D.NP.nichtUebernommeneNachgesendet();
    process.stderr.write(`[K1SIG-BAU] ③ amServer=${s.unterschriften.length} queue=${dokuQueue(D.S).length} nichtUebernommen=${JSON.stringify(nein.map((x) => [x.id, x.u.zone]))}\n`);
    expect(dokuQueue(D.S)).toEqual([]);
    expect(s.unterschriften.length, "die MA-Wache hat die Namens-Kennung still entfernt").toBe(0);
    expect(nein.map((x) => ({ id: x.id, zone: x.u.zone, name: x.u.name }))).toEqual([{ id: "lnw-dora-alt", zone: "sakra", name: "Dora Muster" }]);
    expect(D.NP.NACHGESENDET_NICHT_UEBERNOMMEN_TEXT).toMatch(/nicht übernommen.*erneut senden/);
    D.NP.nichtUebernommenAusblenden();
    expect(D.NP.nichtUebernommeneNachgesendet()).toEqual([]);
  }, 120000);

  it("④ Nachsenden mit der Geräte-Kennung : am Server, die Liste bleibt leer", async () => {
    const D = await geraet(DORA_U, { name: "Dora Muster", drole: "mitarbeiter" });
    await D.S.sGet(KEY, []);
    const person = D.KN.unterschriftPerson(DORA_ALT, { konto: KONTO.dora, mitarbeiter: STD });
    const n = netz(D); n.ab();
    const r = await D.A.dokumentAblage.unterschreiben("lnw-dora-neu", gabarit, { zone: "sakra", bild: STRICH, person, einsaetze: EINS() });
    expect(r.refus).toBeUndefined();
    n.an();
    await D.S.ausstandSenden(); await ruhe(); await nachgeprueft(D);
    const s = await serverDok("lnw-dora-neu");
    process.stderr.write(`[K1SIG-BAU] ④ amServer=${s.unterschriften.length} nichtUebernommen=${D.NP.nichtUebernommeneNachgesendet().length} gemerkt=${D.NP.gemerkteNachpruefungen().length}\n`);
    expect(s.unterschriften.map((u) => u.zone)).toEqual(["sakra"]);
    expect(D.NP.nichtUebernommeneNachgesendet()).toEqual([]);
    expect(D.NP.gemerkteNachpruefungen()).toEqual([]);
    expect(dokuQueue(D.S)).toEqual([]);
  }, 120000);

  it("⑤ Konto ohne Akte : erkannt, der Refus sagt es (Büro informieren), nichts « gespeichert », nichts wartet", async () => {
    const E = await geraet(EMIL_U, { name: "Emil Muster", drole: "mitarbeiter" });
    await E.S.sGet(KEY, []);
    expect(await serverAkte(EMIL_U), "der Server findet keine Akte").toBeNull();
    expect(E.KN.kontoOhneAkte({ konto: KONTO.emil, mitarbeiter: STD })).toBe(true);
    expect(E.KN.kontoOhneAkte({ konto: KONTO.berta, mitarbeiter: STD })).toBe(false);
    expect(E.KN.kontoOhneAkte({ konto: KONTO.emil, mitarbeiter: null }), "Stammdaten nicht geladen : nichts behauptet").toBe(false);
    const person = E.KN.unterschriftPerson(EMIL_ALT, { konto: KONTO.emil, mitarbeiter: STD });
    expect(person.ohneAkte).toBe(true);
    const r = await E.A.dokumentAblage.unterschreiben("lnw-emil", gabarit, { zone: "sakra", bild: STRICH, person, einsaetze: EINS() });
    const s = await serverDok("lnw-emil");
    process.stderr.write(`[K1SIG-BAU] ⑤ refus=${JSON.stringify(r.refus && { code: r.refus.code, ohneAkte: r.refus.ohneAkte })} amServer=${s.unterschriften.length}\n`);
    expect(s.unterschriften.length).toBe(0);
    expect(r.refus && r.refus.code).toBe("unterschrift_nicht_uebernommen");
    expect(r.refus.text).toMatch(/Dein Konto ist keinem Mitarbeiter-Datensatz zugeordnet\. Bitte Büro informieren\./);
    expect(r.refus.gespeichert).toBe(false);
    expect(dokuQueue(E.S)).toEqual([]);
  }, 120000);
});
