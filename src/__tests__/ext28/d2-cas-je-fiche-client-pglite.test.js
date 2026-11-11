// ============================================================
//  EXT-28 · D2 ① côté navigateur — supabase.js réel (setTeil) + storage.js
//  réel (sSet) contre la porte PostgREST jouée dans PGlite, toutes les
//  migrations, miroir allumé :
//   ① Standard (sans read_from["dokumente:cas"]) : l'autre a écrit une AUTRE
//     fiche → la même collision qu'aujourd'hui, rien d'écrasé (Gegenprobe alt) ;
//   ② fiche : l'autre a écrit une AUTRE fiche → l'écriture passe (0 collision),
//     UN appel dokument_setzen, puis la clé est RELUE : la liste et la version
//     de l'onglet portent les deux changements ; le geste suivant passe sur
//     la version exacte, sans relire, et n'écrase rien ;
//   ③ fiche : l'autre a écrit la MÊME fiche → collision, rien d'écrasé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MASTER = "00000000-0000-4000-8000-0000000d3101";
const KEY = "state:dokumente";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const zeile = async () => { const r = await roh("select value, version from public.app_state where key = $1", [KEY]); return { liste: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const setze = (liste, d) => { const i = liste.findIndex((x) => x.id === d.id); if (i < 0) return [...liste, d]; const k = liste.slice(); k[i] = d; return k; };
const tuer = () => G.protokoll.filter((p) => p.rpc === "dokument_setzen");
const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");
const gelesen = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op === "select");
const modus = (m) => admin(m == null ? "delete from public.app_config where key = 'read_from'"
  : `insert into public.app_config (key, value) values ('read_from', '{"dokumente:cas":"${m}"}'::jsonb)
     on conflict (key) do update set value = excluded.value`);

let S;
const frisch = async () => {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify([dok(1), dok(2), dok(3)]), KEY]);
  S._resetFuerTests && S._resetFuerTests();
  return S.sGet(KEY, [], { frisch: true });
};
// « l'autre » : une écriture serveur d'UNE fiche (le miroir la date, trg_95)
const fremd = async (d) => {
  const { liste } = await zeile();
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(setze(liste, d)), KEY]);
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@d31.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@d31.test', 'disposition', 'master')", [MASTER]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
  await roh("select public.kv_spiegel_angleichen('dokumente', true)");
  await roh("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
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
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("EXT-28 D2 · CAS je Fiche · navigateur", () => {
  it("① Standard : l'autre a écrit une AUTRE fiche → la collision d'aujourd'hui, rien d'écrasé", async () => {
    await modus(null);
    const liste = await frisch();
    await fremd(dok(1, { zustand: "abgelehnt" }));
    const vorher = await zeile();
    G.protokoll.length = 0;
    const neu = dok(3, { zustand: "unterschrieben" });
    const e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(tuer()).toHaveLength(1);
    expect(await zeile()).toEqual(vorher);
  });

  it("② fiche : AUTRE fiche → 0 collision, un appel, la clé relue ; le geste suivant n'écrase rien", async () => {
    await modus("fiche");
    const liste = await frisch();
    const fremdDok = dok(1, { zustand: "abgelehnt" });
    await fremd(fremdDok);
    const { v } = await zeile();
    G.protokoll.length = 0;
    const neu = dok(3, { zustand: "unterschrieben" });
    await S.sSet(KEY, setze(liste, neu), { dok: neu });
    expect(tuer().map((p) => p.status)).toEqual([200]);
    expect(ganz(), "aucune écriture de la clé entière").toEqual([]);
    expect(gelesen().length, "la clé est relue après le CAS de la fiche").toBeGreaterThan(0);
    let z = await zeile();
    expect(z.v).toBe(v + 1);
    expect(z.liste).toEqual([fremdDok, dok(2), neu]);
    // l'onglet porte la vérité du serveur : valeur ET version
    expect(await S.sGet(KEY, [])).toEqual(z.liste);
    expect(S.gelesenVersion(KEY)).toMatchObject({ da: true, v: z.v });
    // le geste suivant : version exacte, pas de CAS de la fiche, la fiche de l'autre reste
    G.protokoll.length = 0;
    const neu2 = dok(2, { zustand: "gesendet" });
    await S.sSet(KEY, setze(await S.sGet(KEY, []), neu2), { dok: neu2 });
    z = await zeile();
    expect(z.liste).toEqual([fremdDok, neu2, neu]);
    expect(ganz()).toEqual([]);
  });

  it("R② (PRÜFER-4) la relecture après cas: fiche échoue → le geste suivant n'écrit PAS la liste périmée", async () => {
    await modus("fiche");
    const liste = await frisch();
    const fremdDok = dok(1, { zustand: "abgelehnt" });
    await fremd(fremdDok);
    const echtGet = window.storage.get;
    let kaputt = false;
    window.storage.get = async (...a) => { if (kaputt) { kaputt = false; throw new TypeError("Failed to fetch"); } return echtGet.apply(window.storage, a); };
    const echtSet = window.storage.setTeil;
    window.storage.setTeil = async (...a) => { const r = await echtSet.apply(window.storage, a); if (r && r.cas === "fiche") kaputt = true; return r; };
    try {
      const neu = dok(3, { zustand: "unterschrieben" });
      await S.sSet(KEY, setze(liste, neu), { dok: neu });
      expect(kaputt, "la relecture a bien échoué").toBe(false);
      const nachCas = await zeile();
      expect(nachCas.liste).toEqual([fremdDok, dok(2), neu]);
      // le geste suivant, bâti sur la liste PÉRIMÉE de l'onglet (dok-1 sans le changement de l'autre)
      G.protokoll.length = 0;
      const neu2 = dok(2, { zustand: "gesendet" });
      const e = await S.sSet(KEY, setze(setze(liste, neu), neu2), { dok: neu2 }).then(() => null, (x) => x);
      const z = await zeile();
      expect(z.liste.find((d) => d.id === "dok-1"), "la fiche de l'autre n'est jamais écrasée").toEqual(fremdDok);
      expect(ganz(), "aucune écriture de la clé entière").toEqual([]);
      if (e) expect(e.kollision, String(e)).toBe(true);
    } finally {
      window.storage.get = echtGet;
      window.storage.setTeil = echtSet;
    }
  });

  it("③ fiche : la MÊME fiche → collision, rien d'écrasé", async () => {
    await modus("fiche");
    const liste = await frisch();
    await fremd(dok(3, { zustand: "abgelehnt" }));
    const vorher = await zeile();
    const neu = dok(3, { zustand: "unterschrieben" });
    const e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(await zeile()).toEqual(vorher);
    await modus(null);
  });
});
