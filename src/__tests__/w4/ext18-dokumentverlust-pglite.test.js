// ============================================================
//  EXT-18 · 28.10.2026 — ROOT-CAUSE DOKUMENTVERLUST (Prod : state:dokumente
//  578 → 451, 127 lignes de `ausgangsdokumente` effacées par le miroir).
//  supabase.js réel + storage.js réel contre la porte PostgREST jouée dans
//  PGlite, toutes les migrations. Le geste est celui de
//  `dokumentAblage.nachfuehren` / `versionAnlegen` (ablage.js) :
//  `sSet(DOKUMENTE_KEY, setze(await lies(), neu), nurDok(neu))`.
//
//  LE CHEMIN (Datei:Zeile sur 2168e92e2 ; supabase.js +11 sur 7b6f59890) :
//   ① storage.js:741  `MEM[key]=val` — la mémoire de l'onglet garde la liste
//      de SA dernière écriture ; une lecture réussie ne la met pas à jour.
//   ② storage.js:433/437  lecture tombée (réseau, borne de 30 s sur une clé
//      de 3,4 Mo) → `sGet` rend MEM (vieux) et GARE la version lue (fraîche,
//      storage.js:253 `zuletztBekannt`). Valeur VIEILLE + version FRAÎCHE.
//   ③ storage.js:754  la version garée revient ; supabase.js:803
//      `dokument_setzen` pose la fiche seule dans la liste DU SERVEUR (aucune
//      perte ici) …
//   ④ … mais supabase.js:894-901 (P5a) range dans le tampon de lecture la liste
//      DE L'ONGLET sous la version neuve du serveur (« dont la relecture
//      normalisée est celle du serveur » : faux ici). Le tampon est EMPOISONNÉ :
//      chaque relecture (`version=neq.<v>`, supabase.js:879) rend 0 ligne et
//      ressert la vieille liste, tant que personne d'autre n'écrit.
//   ⑤ la première écriture de la clé ENTIÈRE avec la bonne version — ici le
//      rejeu de la file (storage.js:1403, `window.storage.set` sans `teil`)
//      après un échec passager de la porte ; ou le repli setTeil→set
//      (supabase.js:809) — passe le CAS et écrit la vieille liste. Le
//      miroir (kvs_dokumente) efface les lignes absentes.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const ADMIN = "00000000-0000-4000-8000-0000e1180001";
const KEY = "state:dokumente";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const docs = (von, bis) => Array.from({ length: bis - von }, (_, j) => dok(von + j));
const setze = (liste, d) => { const i = liste.findIndex((x) => x.id === d.id); if (i < 0) return [...liste, d]; const k = liste.slice(); k[i] = d; return k; };
const zeile = async () => { const r = await admin("select value, version from public.app_state where key = $1", [KEY]); return { n: JSON.parse(r[0].value).length, v: Number(r[0].version) }; };
const spiegelZeilen = async () => Number((await admin("select count(*)::int as n from public.ausgangsdokumente", []))[0].n);
// le geste de `nachfuehren` : relire, poser UNE fiche, l'écrire seule
const versionAnlegen = async (S, neu) => { const liste = await S.sGet(KEY, []); await S.sSet(KEY, setze(liste, neu), { dok: neu }); return liste.length; };

let S, SB;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'admin@ext18.test')", [ADMIN]);
  await roh("insert into public.profiles (id, email, role, drole, rolle) values ($1, 'admin@ext18.test', 'disposition', 'administrator', 'administrator')", [ADMIN]);
  await roh("insert into public.app_state (key, value, version) values ($1, '[]', 1)", [KEY]);
  await roh("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await roh("select public.kv_spiegel_angleichen('dokumente', true)");
  G.sub = ADMIN;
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
  vi.spyOn(console, "error").mockImplementation(() => {});
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

// Une requête qui tombe comme un réseau coupé (même branche que la borne de 30 s).
const tot = () => { const p = { abortSignal() { return p; }, eq() { return p; }, neq() { return p; }, select() { return p; }, maybeSingle() { return p; },
  then(ok, nein) { return Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 }).then(ok, nein); } }; return p; };

describe("EXT-18 · 578 → 451 : liste de l'onglet périmée, écrite entière sous la bonne version", () => {
  it("le serveur porte 578 documents ; l'onglet écrit une liste de 451 ; le miroir efface 127 lignes", async () => {
    // (a) Plus tôt dans la session, l'onglet a écrit le catalogue (449 fiches) : MEM = 449.
    await S.sGet(KEY, []);
    await S.sSet(KEY, docs(0, 449));
    // (b) Les autres postes travaillent : le serveur passe à 577 fiches.
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(docs(0, 577)), KEY]);
    // (c) L'onglet relit — lecture réussie : version fraîche, tampon P5a = 577 ; MEM reste 449.
    expect((await S.sGet(KEY, [])).length).toBe(577);
    // (d) Une lecture tombe (réseau / borne de 30 s sur 3,4 Mo) pendant un `nachfuehren`.
    const echtFrom = SB.supabase.from;
    SB.supabase.from = (t) => (t === "app_state" ? tot() : echtFrom.call(SB.supabase, t));
    let gelesen;
    try { gelesen = await S.sGet(KEY, []); } finally { SB.supabase.from = echtFrom; }
    expect(gelesen.length, "repli hors ligne : la mémoire de l'onglet").toBe(449);
    const neu1 = dok(9001);
    await S.sSet(KEY, setze(gelesen, neu1), { dok: neu1 });
    // dokument_setzen a posé la fiche dans la liste DU SERVEUR : rien de perdu ici.
    expect((await zeile()).n).toBe(578);
    const spiegelVorher = await spiegelZeilen();
    // (e) Version suivante : la relecture rend 0 ligne (tampon) — l'onglet voit 450.
    const echtRpc = SB.supabase.rpc;
    let einmal = true;
    SB.supabase.rpc = function (name, args) {
      if (name === "dokument_setzen" && einmal) { einmal = false; return tot(); }   // échec passager de la porte
      return echtRpc.call(SB.supabase, name, args);
    };
    let gesehen;
    try { gesehen = await versionAnlegen(S, dok(9002)); } catch { /* mise en file */ } finally { SB.supabase.rpc = echtRpc; }
    // (f) La file rejoue la clé ENTIÈRE avec la version lue : le CAS passe.
    await S.ausstandSenden();
    const nach = await zeile();
    const spiegelNach = await spiegelZeilen();
    // ROUGE sur 2168e92e2 : la vieille liste a écrasé le catalogue.
    // 28.10.2026 · EXT-19 (3.5.2) — ZUSICHERUNG ANGEPASST : `spiegelWeg: -1`, pas 0. Le miroir GAGNE la
    // fiche dok-9002 que la file vient de poser (579 lignes pour 579 fiches) ; « 0 » ne pouvait tenir
    // pour aucune correction qui garde la fiche. Ce qui compte reste : aucune ligne effacée, le miroir
    // = le serveur.
    expect({ gesehen, server: nach.n, spiegelWeg: spiegelVorher - spiegelNach, spiegel: spiegelNach },
      "l'onglet ne doit jamais écrire une liste plus courte que celle du serveur").toEqual({ gesehen: 578, server: 579, spiegelWeg: -1, spiegel: 579 });
  });
});
