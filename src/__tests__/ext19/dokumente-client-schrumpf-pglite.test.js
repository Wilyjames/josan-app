// ============================================================
//  EXT-19 · 28.10.2026 — HOTFIX 3.5.2 · LE CLIENT FACE À LA NOTBREMSE.
//  supabase.js réel + storage.js réel contre la porte PostgREST jouée dans
//  PGlite, toutes les migrations (trg_19 + dokumente_entfernen).
//  Koordinator #20 12:02Z, client (a)–(c) :
//   ① refus `dokumente_schrumpfen_verboten` : la saisie sort de la file, rien
//     n'est réécrit, les lecteurs sont prévenus (neu laden) ; l'écriture
//     suivante sans relecture est refusée comme collision (n°428) ;
//   ② la geste `sEntfernen` retire exactement les ids nommés ; la version
//     suit (une écriture par la porte passe juste après) ;
//   ③ (b) lecture tombée : la liste de l'onglet (MEM) n'emporte pas la version
//     garée vers une écriture ENTIÈRE (refusée comme collision, rien au
//     réseau) ; dokument_setzen (une fiche) reste permis ;
//   ④ Wiederherstellung / Werksreset (`ersetzenMitLoeschGeste`) : la liste
//     plus courte passe par la geste, le serveur porte exactement la liste ;
//   ⑤ la cascade « Baustelle löschen » (`mitLoeschGeste`) : retire ses ids,
//     applique ses changements à la liste relue, garde les fiches nées
//     entre-temps.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const ADMIN = "00000000-0000-4000-8000-0000e1190001";
const KEY = "state:dokumente";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
/** Le service (sans claims) : la Notbremse ne le juge pas. */
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const docs = (von, bis) => Array.from({ length: bis - von }, (_, j) => dok(von + j));
const zeile = async () => { const r = await admin("select value, version from public.app_state where key = $1", [KEY]); return { liste: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const serverSetzen = (liste) => admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(liste), KEY]);
const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");
const tot = () => { const p = { abortSignal() { return p; }, eq() { return p; }, neq() { return p; }, select() { return p; }, maybeSingle() { return p; },
  then(ok, nein) { return Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 }).then(ok, nein); } }; return p; };

let S, SB, R, LG;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'admin@ext19.test')", [ADMIN]);
  await roh("insert into public.profiles (id, email, role, drole, rolle) values ($1, 'admin@ext19.test', 'disposition', 'administrator', 'administrator')", [ADMIN]);
  await roh("insert into public.app_state (key, value, version) values ($1, '[]', 1)", [KEY]);
  G.sub = ADMIN;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  R = await import("../../lib/schrumpfRefus.js");
  LG = await import("../../lib/dokument/loeschGeste.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("EXT-19 · le client face à la Notbremse", () => {
  it("① refus : rien n'est réécrit, la file est vide pour la clé, les lecteurs sont prévenus ; l'écriture suivante sans relecture est une collision", async () => {
    await serverSetzen(docs(0, 5));
    expect(await S.sGet(KEY, [])).toHaveLength(5);
    const gemeldet = [];
    const weg = R.aufSchrumpfRefus((k) => gemeldet.push(k));
    try {
      G.protokoll.length = 0;
      const e = await S.sSet(KEY, docs(0, 3)).then(() => null, (x) => x);
      expect(e && R.istSchrumpfRefus(e), String(e && e.message)).toBe(true);
      expect(e.schrumpf).toBe(true);
      expect(gemeldet).toEqual([KEY]);
      expect(S.ausstehendeSchreibungen().map((x) => x.key || x)).not.toContain(KEY);
      await S.ausstandSenden();
      expect(ganz().length, "une seule tentative, aucun rejeu").toBe(1);
      expect((await zeile()).liste).toHaveLength(5);
      const e2 = await S.sSet(KEY, [...docs(0, 5), dok(6)]).then(() => null, (x) => x);
      expect(e2 && e2.kollision, "n°428 : relire d'abord").toBe(true);
      expect((await zeile()).liste).toHaveLength(5);
      // relu : la liste du serveur, l'écriture rouvre
      expect(await S.sGet(KEY, [])).toHaveLength(5);
      await S.sSet(KEY, [...docs(0, 5), dok(6)]);
      expect((await zeile()).liste).toHaveLength(6);
    } finally { weg(); }
  });

  it("② sEntfernen retire exactement les ids nommés ; la porte passe juste après", async () => {
    await serverSetzen(docs(0, 8));
    await S.sGet(KEY, []);   // la lecture d'avant le retrait (elle pose la base lue), son résultat ne sert pas
    const r = await S.sEntfernen(KEY, ["dok-2", "dok-5", "gibt-es-nicht"]);
    expect(r).toMatchObject({ ok: true });
    expect((await zeile()).liste.map((d) => d.id)).toEqual(docs(0, 8).map((d) => d.id).filter((i) => i !== "dok-2" && i !== "dok-5"));
    const liste = await S.sGet(KEY, []);
    const neu = dok(3, { zustand: "gesendet" });
    await S.sSet(KEY, liste.map((d) => (d.id === neu.id ? neu : d)), { dok: neu });
    expect((await zeile()).liste.find((d) => d.id === "dok-3").zustand).toBe("gesendet");
  });

  it("③ lecture tombée : MEM n'emporte pas la version garée vers une écriture entière ; une fiche par la porte reste permise", async () => {
    await serverSetzen(docs(0, 4));
    await S.sGet(KEY, []);
    await S.sSet(KEY, docs(0, 4).concat(dok(10)));   // MEM = 5 fiches, écrite par l'onglet
    await serverSetzen([...docs(0, 4), dok(10), dok(11), dok(12)]);   // les autres postes : 7
    expect(await S.sGet(KEY, [])).toHaveLength(7);
    const echtFrom = SB.supabase.from;
    SB.supabase.from = (t) => (t === "app_state" ? tot() : echtFrom.call(SB.supabase, t));
    let gelesen;
    try { gelesen = await S.sGet(KEY, []); } finally { SB.supabase.from = echtFrom; }
    expect(gelesen, "repli hors ligne : la mémoire de l'onglet").toHaveLength(5);
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, [...gelesen, dok(13)]).then(() => null, (x) => x);
    expect(e && e.kollision, "écriture entière sur MEM : collision, pas d'envoi").toBe(true);
    expect(ganz()).toEqual([]);
    expect((await zeile()).liste).toHaveLength(7);
    // la porte (une fiche) : permise, le serveur la pose dans SA liste
    expect(await S.sGet(KEY, [])).toHaveLength(7);
    const n = dok(14);
    await S.sSet(KEY, [...(await S.sGet(KEY, [])), n], { dok: n });
    expect((await zeile()).liste).toHaveLength(8);
  });

  it("④ Wiederherstellung : la liste plus courte passe par la geste ; le serveur porte exactement la liste", async () => {
    await serverSetzen(docs(0, 6));
    await S.sGet(KEY, []);
    const ziel = [dok(1, { zustand: "wiederhergestellt" }), dok(4)];
    await LG.ersetzenMitLoeschGeste(KEY, ziel);
    expect((await zeile()).liste).toEqual(ziel);
  });

  it("⑤ cascade : retire ses ids, applique ses changements sur la liste relue, garde les fiches nées entre-temps", async () => {
    const alt = docs(0, 4);
    const neu = [dok(0), dok(1, { zustand: "archiviert" }), dok(3)];   // dok-2 retiré, dok-1 archivé
    const f = LG.mitLoeschGeste(alt, neu);
    expect(typeof f).toBe("function");
    expect(f[LG.LOESCH_IDS]).toEqual(["dok-2"]);
    expect(f(alt)).toEqual(neu);
    await serverSetzen([...alt, dok(20)]);   // née entre-temps
    await S.sGet(KEY, []);
    await LG.loeschGesteSchreiben(KEY, f);
    expect((await zeile()).liste).toEqual([dok(0), dok(1, { zustand: "archiviert" }), dok(3), dok(20)]);
    expect(LG.mitLoeschGeste(alt, [...alt, dok(9)])).toEqual([...alt, dok(9)]);   // rien de retiré : la valeur telle quelle
  });
});
