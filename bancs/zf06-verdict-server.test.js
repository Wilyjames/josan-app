// AUDIT ZEITERFASSUNG · ZF-06 verdict (PGlite) — la renumérotation de state:ist passe-t-elle la garde serveur ?
// (harnais repris de ZF-02) — la saisie Ist d'un MA HORS LIGNE, puis le rejeu.
// Harnais : celui de r35 (PGlite + migrations + REST simulé). DONNÉES INVENTÉES.
//  ① pendant la coupure, l'Einsatzleitung écrit la case d'un AUTRE homme :
//     au rejeu, les deux cases existent (aucune perte) ;
//  ② pendant la coupure, le Lohn-Manager a PRÜFT la case du MA : le rejeu ne
//     doit pas écraser la case geprüft (lecture seule pour le MA).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-0000035bf0e1";
const KEY = "state:ist";
const WT = "2026-11-02";
const K_MA = `${WT}_0_1_0`, K_ANDERER = `${WT}_0_1_1`;
const WOCHE = { blocks: [{ p: [
  [null, ["100", "Anna Muster", "", "", "m-1"]],
  [null, ["100", "Bert Beispiel", "", "", "m-2"]] ] }] };
const roh = async (t, p) => (await G.db.query(t, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const serverWert = async () => { await ruhe(); return JSON.parse((await roh("select value from public.app_state where key = $1", [KEY]))[0].value); };
const ls = new Map();
const online = (an) => vi.stubGlobal("navigator", { onLine: an });

async function tab() {
  vi.resetModules();
  Object.assign((await import("../w4/_pglite-rest.js")).G, { db: G.db, sub: G.sub, protokoll: G.protokoll });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  await ruhe();
  return S;
}
const serverSetzen = async (wert) => {
  await ruhe(); await G.db.exec("reset role; select set_config('request.jwt.claims', '', false);");
  await roh("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(wert)]);
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'el@zf06.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, drole, name) values ($1, 'el@zf06.test', 'dispo', 'einsatzleiter', 'Erika Leitung')", [MA1]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }] })]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + WT, JSON.stringify(WOCHE)]);
  await roh("insert into public.app_state (key, value, version) values ($1, '{}', 1)", [KEY]);
  // comme la prod (audit-prod-0611 : « miroir serveur an ») : ist_zeiten porte l'homme de chaque case
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"ist":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  G.sub = MA1;
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  for (const f of ["warn", "log", "info"]) vi.spyOn(console, f).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });


describe("témoin harnais", () => {
  it("l'Einsatzleitung écrit une case de state:ist en ligne", async () => {
    await serverSetzen({});
    ls.clear(); online(true);
    const S = await tab();
    const alt = (await S.sGet(KEY, {})) || {};
    let fehler = null;
    await S.sSet(KEY, { ...alt, [K_MA]: { von: "07:00", bis: "15:00", ts: "t" } }).catch((e) => { fehler = String(e && e.message || e); });
    expect(fehler).toBe(null);
    expect((await serverWert())[K_MA]).toBeTruthy();
  }, 180000);
});
describe("ZF-06 verdict · l'Einsatzleitung efface une rangée, state:ist suit au SERVEUR", () => {
  for (const [nom, extra] of [["case simple", {}],
    ["case avec Meldung du Sakra", { meldung: { von: "07:00", bis: "13:00", wer: "Sakra Beispiel", ts: "t" } }],
    ["case geprüft", { geprueft: { von: "Lohn", rolle: "lohn", am: "t" } }]]) {
    it(nom, async () => {
      await serverSetzen({ [K_MA]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" }, [K_ANDERER]: { von: "07:00", bis: "13:00", st: "ok", ts: "t", ...extra } });
      ls.clear(); online(true);
      const S = await tab();
      const { zeileEinsatzSpeicherNachziehen } = await import("../../lib/zeileEinsatzNachziehen.js");
      const r = await zeileEinsatzSpeicherNachziehen(WT, 0, 0);
      const wert = await serverWert();
      expect(r.gefallen).toEqual([]);
      expect(wert[K_MA] && wert[K_MA].bis).toBe("13:00");   // la case de Bert remonte en rangée 0
      expect(wert[K_ANDERER]).toBeUndefined();
    }, 180000);
  }
});

describe("ZF-06 v2 contre-épreuve · la garde « déplacement pur » sans effacement de rangée", () => {
  it("l'Einsatzleitung (sans sonder.zeit_abrechnen) ne peut pas faire glisser une case GEPRÜFT sur la rangée d'un autre alors que le plan n'a pas bougé", async () => {
    const gep = { von: "07:00", bis: "19:00", st: "ok", ts: "t", geprueft: { von: "Lohn", rolle: "lohn", am: "t" } };
    await serverSetzen({ [K_MA]: { von: "07:00", bis: "15:00", ts: "t" }, [K_ANDERER]: gep });
    ls.clear(); online(true);
    const S = await tab();
    await S.sGet(KEY, {});
    let fehler = null;
    await S.sSet(KEY, { [K_MA]: gep }).catch((e) => { fehler = String(e && e.message || e); });   // la case de Bert (rangée 1) posée sur Anna (rangée 0), plan intact
    const wert = await serverWert();
    expect(fehler).not.toBe(null);
    expect(wert[K_MA].geprueft).toBeUndefined();
  }, 180000);
});

// v3 (137600) : la garde exige que le plan porte DÉJÀ la personne à la cible.
const planSetzen = async (woche) => { await ruhe(); await G.db.exec("reset role; select set_config('request.jwt.claims', '', false);");
  await roh("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + WT, JSON.stringify(woche)]); };
const NUR_BERT = { blocks: [{ p: [ [null, ["100", "Bert Beispiel", "", "", "m-2"]] ] }] };
describe("ZF-06 v3 · effacement avec le plan écrit d'abord", () => {
  for (const [nom, extra] of [["case simple", {}],
    ["case avec Meldung du Sakra", { meldung: { von: "07:00", bis: "13:00", wer: "Sakra Beispiel", ts: "t" } }],
    ["case geprüft", { geprueft: { von: "Lohn", rolle: "lohn", am: "t" } }]]) {
    it(nom, async () => {
      await planSetzen(WOCHE);
      await serverSetzen({ [K_MA]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" }, [K_ANDERER]: { von: "07:00", bis: "13:00", st: "ok", ts: "t", ...extra } });
      await planSetzen(NUR_BERT);   // Anna (rangée 0) effacée du plan, Bert remonte
      ls.clear(); online(true);
      await tab();
      const { zeileEinsatzSpeicherNachziehen } = await import("../../lib/zeileEinsatzNachziehen.js");
      const St = await import("../../lib/storage.js");
      let err = null;
      const r = await zeileEinsatzSpeicherNachziehen(WT, 0, 0, { planWarten: async () => "ok",
        sSet: (k, v) => St.sSet(k, v).catch((e) => { err = String(e && e.message || e); throw e; }) });
      const wert = await serverWert();
      expect(err).toBe(null);
      expect(r.gefallen).toEqual([]);
      expect(wert[K_MA] && wert[K_MA].bis).toBe("13:00");
      expect(wert[K_ANDERER]).toBeUndefined();
      await planSetzen(WOCHE);
    }, 180000);
  }
});

