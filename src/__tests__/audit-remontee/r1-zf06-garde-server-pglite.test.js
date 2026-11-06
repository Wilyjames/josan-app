// Repris de C.aud-zeit (coord/audit-zeiterfassung 808c762b0, bancs/zf06-verdict-server.test.js) par B.r1, 06.11.2026.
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

// B.r1 · la garde (20261107137500) ne laisse passer QUE le déplacement pur.
describe("R1 · garde : déplacement pur oui, copie ou retouche non", () => {
  const MELD = { von: "07:00", bis: "13:00", st: "ok", ts: "t", meldung: { von: "07:00", bis: "13:00", wer: "Sakra Beispiel", ts: "t" } };
  const schreiben = async (wert) => {
    ls.clear(); online(true);
    const S = await tab();
    await S.sGet(KEY, {});
    let fehler = null;
    await S.sSet(KEY, wert).catch((e) => { fehler = String((e && e.message) || e); });
    return fehler;
  };
  it("COPIE refusée : la case avec Meldung est posée sur la rangée du dessus SANS quitter la sienne", async () => {
    await serverSetzen({ [K_MA]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" }, [K_ANDERER]: MELD });
    expect(await schreiben({ [K_MA]: MELD, [K_ANDERER]: MELD })).not.toBe(null);
    expect((await serverWert())[K_MA].bis).toBe("19:00");
  }, 180000);
  it("RETOUCHE refusée : la case remonte mais sa Meldung change", async () => {
    await serverSetzen({ [K_MA]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" }, [K_ANDERER]: MELD });
    const retouche = { ...MELD, meldung: { ...MELD.meldung, bis: "14:00" } };
    expect(await schreiben({ [K_MA]: retouche })).not.toBe(null);
    expect((await serverWert())[K_ANDERER]).toEqual(MELD);
  }, 180000);
  it("RANGÉE DU DESSUS refusée : une case ne DESCEND pas sur la rangée d'en dessous (pas un motif de réindexation)", async () => {
    await serverSetzen({ [K_MA]: MELD, [K_ANDERER]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" } });
    expect(await schreiben({ [K_ANDERER]: MELD })).not.toBe(null);
  }, 180000);
  it("DUPLICATION d'un Kasten : la case avec Meldung du Kasten 0 avance en Kasten 1 → passe", async () => {
    const K_B1 = `${WT}_1_1_0`;
    await serverSetzen({ [K_MA]: MELD });
    expect(await schreiben({ [K_B1]: MELD })).toBe(null);
    expect((await serverWert())[K_B1]).toEqual(MELD);
  }, 180000);
});

