/* global __dirname */   // 28.10.2026 EXT-31 : no-undef préexistant (venu avec de90d9f75), sans changement de comportement
// ============================================================
//  R3.3 · PERF P3 (27.10.2026) — LE NAVIGATEUR ÉCRIT LE DOCUMENT SEUL.
//  supabase.js réel (setTeil) + storage.js réel (sSet) contre la porte
//  PostgREST jouée dans PGlite, avec toutes les migrations :
//   ① clé lue, version connue : UN appel dokument_setzen, aucune écriture
//     de la clé entière ; le serveur porte le résultat de `setze` ; la
//     version locale suit (deux gestes de suite sans relire) ;
//   ② CAS : quelqu'un a écrit entre-temps → la porte dit « kollision », le
//     client retombe sur l'écriture entière, qui lève la MÊME collision
//     qu'avant (sSeriell rejoue sur l'état frais) ; rien n'est écrasé ;
//   ③ porte absente (migration pas encore jouée) → écriture entière, et la
//     porte n'est plus frappée ensuite ;
//   ④ démo : rien ne part au réseau ; une autre clé : jamais la porte ;
//   ⑤ hors ligne : la saisie entre dans la file avec la valeur ENTIÈRE ;
//     28.10.2026 · EXT-19 (3.5.2, Koordinator #20 11:55Z/12:02Z) : elle repart
//     FICHE PAR FICHE par dokument_setzen, jamais par l'écriture entière —
//     le rejeu entier était le chemin du Vorfall (EXT-18 ⑤) ;
//   ⑥ ablage.js : les 23 écritures de `state:dokumente` passent toutes par
//     `nurDok` — le seul point qui nomme le document à la porte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MASTER = "00000000-0000-4000-8000-0000033e0001";
const KEY = "state:dokumente";
const MIGRATION = "20261029160200_r33_dokument_setzen.sql";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
// 28.10.2026 · EXT-19 (3.5.2) — l'administrateur du banc est le SERVICE : sans claims. La porte REST jouée
// laisse les claims du dernier appel du client ; la Notbremse (trg_19) jugeait alors la remise à 3 fiches
// de `frisch()` comme une écriture du client qui retire dok-9. Même geste qu'avant, sous sa vraie identité.
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const zeile = async () => { const r = await roh("select value, version from public.app_state where key = $1", [KEY]); return { liste: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const setze = (liste, d) => { const i = liste.findIndex((x) => x.id === d.id); if (i < 0) return [...liste, d]; const k = liste.slice(); k[i] = d; return k; };
const tuer = () => G.protokoll.filter((p) => p.rpc === "dokument_setzen");
// la porte REST ne note la clé que pour un insert/upsert : toute écriture de app_state compte ici
const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");

let S, SB;
const frisch = async () => {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify([dok(1), dok(2), dok(3)]), KEY]);
  S._resetFuerTests && S._resetFuerTests();
  return S.sGet(KEY, [], { frisch: true });
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@r33.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@r33.test', 'disposition', 'master')", [MASTER]);
  // ZUG5 (04.11.2026) : S1 E1 (20261103180000 + 180290 EIN, banc s1-rls-fermer « zz:unbekannt » : DROLES) — master
  // n'écrit plus une clé sans ligne de matrice / lacune / Ergänzung. state:anderes est inventée : sa ligne d'Ergänzung.
  await roh("insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values ('state:anderes', 'config.write', 'banc r33') on conflict (muster) do nothing");
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1), ('state:anderes', '[]', 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
  G.sub = MASTER;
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
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("R3.3 P3 · sSet(state:dokumente, …, { dok }) → dokument_setzen", () => {
  it("① un appel à la porte, pas d'écriture entière ; le serveur = setze ; la version suit", async () => {
    const liste = await S.sGet(KEY, []);
    const { v } = await zeile();
    G.protokoll.length = 0;
    const neu = dok(2, { zustand: "gesendet" });
    await S.sSet(KEY, setze(liste, neu), { dok: neu });
    expect(tuer().map((p) => p.status)).toEqual([200]);
    expect(ganz(), JSON.stringify(G.protokoll)).toEqual([]);
    let z = await zeile();
    expect(z.liste).toEqual([dok(1), neu, dok(3)]);
    expect(z.v).toBe(v + 1);
    const neu9 = dok(9);
    await S.sSet(KEY, setze(setze(liste, neu), neu9), { dok: neu9 });
    z = await zeile();
    expect(z.liste.map((d) => d.id)).toEqual(["dok-1", "dok-2", "dok-3", "dok-9"]);
    expect(z.v, "deux gestes de suite sans relire").toBe(v + 2);
    expect(ganz()).toEqual([]);
    expect(await S.sGet(KEY, [])).toEqual(z.liste);
  });

  it("② CAS : l'autre a écrit → kollision de la porte, puis la même collision qu'avant ; rien d'écrasé", async () => {
    const liste = await frisch();
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify([dok(1, { zustand: "abgelehnt" }), dok(2), dok(3)]), KEY]);
    const vorher = await zeile();
    G.protokoll.length = 0;
    const neu = dok(3, { zustand: "unterschrieben" });
    const e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(tuer()).toHaveLength(1);
    expect(await zeile()).toEqual(vorher);
  });

  it("③ porte absente : écriture entière, et la porte n'est plus frappée", async () => {
    await admin("drop function public.dokument_setzen(text, text, bigint)");
    try {
      SB.supabaseSpeicher._dokTeilFuerBank();
      let liste = await frisch();
      G.protokoll.length = 0;
      const a = dok(1, { zustand: "gesendet" });
      await S.sSet(KEY, (liste = setze(liste, a)), { dok: a });
      const b = dok(2, { zustand: "gesendet" });
      await S.sSet(KEY, (liste = setze(liste, b)), { dok: b });
      expect(tuer().map((p) => p.status), "une seule frappe, 404").toEqual([404]);
      expect(ganz().map((p) => p.status)).toEqual([200, 200]);
      expect((await zeile()).liste).toEqual([a, b, dok(3)]);
    } finally {
      await admin(fs.readFileSync(path.join(MIG, MIGRATION), "utf8"));
      SB.supabaseSpeicher._dokTeilFuerBank();
    }
  });

  it("④ démo : rien au réseau ; une autre clé : jamais la porte", async () => {
    S.setDemo(true);
    try {
      G.protokoll.length = 0;
      await S.sSet(KEY, [dok(5)], { dok: dok(5) });
      await ruhe();
      expect(G.protokoll.filter((p) => p.op !== "select")).toEqual([]);
    } finally { S.setDemo(false); }
    await S.sGet("state:anderes", [], { frisch: true });
    G.protokoll.length = 0;
    await S.sSet("state:anderes", [dok(6)], { dok: dok(6) });
    expect(tuer()).toEqual([]);
    expect(ganz()).toHaveLength(1);
    expect(JSON.parse((await roh("select value from public.app_state where key = 'state:anderes'"))[0].value)).toEqual([dok(6)]);
  });

  it("⑤ hors ligne : la file garde la valeur ENTIÈRE et la renvoie fiche par fiche par la porte (EXT-19)", async () => {
    let liste = await frisch();
    const echt = { rpc: SB.supabase.rpc, from: SB.supabase.from };
    const tot = () => { const p = { abortSignal() { return p; }, then(ok, nein) { return Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 }).then(ok, nein); } }; return p; };
    SB.supabase.rpc = () => tot();
    SB.supabase.from = () => new Proxy({}, { get: (_, k) => (k === "then" ? tot().then : () => tot()) });
    const neu = dok(2, { zustand: "zurück erhalten" });
    try {
      await S.sSet(KEY, (liste = setze(liste, neu)), { dok: neu }).catch(() => {});
      expect(S.ausstehendeSchreibungen().map((x) => x.key || x)).toContain(KEY);
    } finally { Object.assign(SB.supabase, echt); }
    G.protokoll.length = 0;
    const res = await S.ausstandSenden();
    expect(res.gesendet, JSON.stringify(res) + JSON.stringify(G.protokoll)).toBe(1);
    // 28.10.2026 · EXT-19 : la fiche changée part par la porte ; aucune écriture entière (zusicherung datée, voir en-tête ⑤)
    expect(tuer().map((p) => p.status), "la file passe par la porte").toEqual([200]);
    expect(ganz(), "aucune écriture entière").toEqual([]);
    expect((await zeile()).liste).toEqual([dok(1), neu, dok(3)]);
  });

  it("⑥ ablage.js : chaque écriture de state:dokumente nomme son document par nurDok", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../lib/dokument/ablage.js"), "utf8");
    const sites = src.split("\n").filter((l) => /sSet\(DOKUMENTE_KEY/.test(l));
    // M3 AUDIT C1 (08.12.2026, réécriture déclarée) : + nachfuehren/c1Nach (le numéro d'un LN Büro né sans lui, posé sur place), même forme — motif : le compte fige les sites déclarés, la règle (nurDok partout) reste vérifiée ligne à ligne ci-dessous
    expect(sites.length).toBe(25);   // R34 · 27.10.2026 : + kontrolleErfassen (la saisie de la Kontrolle), même forme · P75 QCM D4 ③ (14.11.2026, réécriture déclarée) : + ketteArchivieren (la chaîne d un LN archivée avec lui, sous ln:folge_ln), même forme
    // 28.10.2026 · R3.5.5 (EXT-25 Nachtrag2, Koordinator #34 18:50Z) : `nurDok` porte en plus la marque `ohneGeste`
    // (naissance du planFolger, refusée → pas de file) ; le document reste nommé par nurDok, partout.
    for (const l of sites) expect(l, l.trim()).toMatch(/sSet\(DOKUMENTE_KEY, setze\(liste, ([\w.]+)\), nurDok\(\1(, ohneGeste)?\)\);/);
    expect(src).toMatch(/const nurDok = \(dok, ohneGeste = false\) => \(ohneGeste \? \{ dok, ohneGeste: true \} : \{ dok \}\);/);
  });
});
