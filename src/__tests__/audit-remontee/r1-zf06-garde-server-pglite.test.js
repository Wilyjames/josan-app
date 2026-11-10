// Repris de C.aud-zeit (coord/audit-zeiterfassung 808c762b0 puis ee75a093a, bancs/zf06-verdict-server.test.js) par B.r1, 06.11.2026.
// v3 (garde 20261107137600) : un déplacement n'est reconnu que si l'homme de la case source est celui que le plan
// porte MAINTENANT à la cible. Le vrai effacement écrit donc le plan AVANT la réindexation (comme l'App, qui attend
// l'écriture de la semaine), et le miroir kv_spiegel.ist est allumé : il pose l'homme de chaque case dans ist_zeiten.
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
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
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
const planSetzen = async (woche) => {
  await ruhe(); await G.db.exec("reset role; select set_config('request.jwt.claims', '', false);");
  await roh("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + WT, JSON.stringify(woche)]);
};
const NACH_LOESCHUNG = { blocks: [{ p: [[null, ["100", "Bert Beispiel", "", "", "m-2"]]] }] };   // pers.splice(0, 1)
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
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"ist":"an"}'::jsonb)
     on conflict (key) do update set value = excluded.value`);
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
      await planSetzen(WOCHE);
      await serverSetzen({ [K_MA]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" }, [K_ANDERER]: { von: "07:00", bis: "13:00", st: "ok", ts: "t", ...extra } });
      await planSetzen(NACH_LOESCHUNG);   // v3 : le plan d'abord (l'App attend l'écriture de la semaine)
      ls.clear(); online(true);
      const S = await tab();
      const { zeileEinsatzSpeicherNachziehen } = await import("../../lib/zeileEinsatzNachziehen.js");
      const r = await zeileEinsatzSpeicherNachziehen(WT, 0, 0, { planWarten: async () => {} });
      const wert = await serverWert();
      expect(r.gefallen).toEqual([]);
      expect(wert[K_MA] && wert[K_MA].bis).toBe("13:00");   // la case de Bert remonte en rangée 0
      expect(wert[K_ANDERER]).toBeUndefined();
    }, 180000);
  }
});

// B.r1 · la garde (20261107137500 + v3 20261107137600) ne laisse passer QUE le déplacement pur de SON homme.
describe("R1 · garde : déplacement pur de son homme oui ; copie, retouche, descente, mauvais homme non", () => {
  const MELD = { von: "07:00", bis: "13:00", st: "ok", ts: "t", meldung: { von: "07:00", bis: "13:00", wer: "Sakra Beispiel", ts: "t" } };
  const GEP = { von: "07:00", bis: "19:00", st: "ok", ts: "t", geprueft: { von: "Lohn", rolle: "lohn", am: "t" } };
  const schreiben = async (wert) => {
    ls.clear(); online(true);
    const S = await tab();
    await S.sGet(KEY, {});
    let fehler = null;
    await S.sSet(KEY, wert).catch((e) => { fehler = String((e && e.message) || e); });
    return fehler;
  };
  const anfang = async (ist, nachher = NACH_LOESCHUNG) => { await planSetzen(WOCHE); await serverSetzen(ist); await planSetzen(nachher); };
  it("ZF-06-g (C.aud-zeit ee75a093a) · PLAN INTACT : la case geprüft de Bert ne se pose pas sur Anna", async () => {
    await planSetzen(WOCHE);
    await serverSetzen({ [K_MA]: { von: "07:00", bis: "15:00", ts: "t" }, [K_ANDERER]: GEP });
    const fehler = await schreiben({ [K_MA]: GEP });
    expect(fehler).not.toBe(null);
    expect((await serverWert())[K_MA].geprueft).toBeUndefined();
  }, 180000);
  it("COPIE refusée : la case avec Meldung est posée sur la rangée du dessus SANS quitter la sienne", async () => {
    await anfang({ [K_MA]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" }, [K_ANDERER]: MELD });
    expect(await schreiben({ [K_MA]: MELD, [K_ANDERER]: MELD })).not.toBe(null);
    expect((await serverWert())[K_MA].bis).toBe("19:00");
  }, 180000);
  it("RETOUCHE refusée : la case remonte mais sa Meldung change", async () => {
    await anfang({ [K_MA]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" }, [K_ANDERER]: MELD });
    const retouche = { ...MELD, meldung: { ...MELD.meldung, bis: "14:00" } };
    expect(await schreiben({ [K_MA]: retouche })).not.toBe(null);
    expect((await serverWert())[K_ANDERER]).toEqual(MELD);
  }, 180000);
  it("DESCENTE refusée : une case ne descend pas sur la rangée d'en dessous", async () => {
    await planSetzen(WOCHE);
    await serverSetzen({ [K_MA]: MELD, [K_ANDERER]: { von: "07:00", bis: "19:00", st: "ok", ts: "t" } });
    expect(await schreiben({ [K_ANDERER]: MELD })).not.toBe(null);
  }, 180000);
  const K_B1 = `${WT}_1_1_0`;
  const KAESTEN = (a, b) => ({ blocks: [{ p: [[null, ["100", a, "", "", a === "Anna Muster" ? "m-1" : "m-2"]]] },
    { p: [[null, ["100", b, "", "", b === "Anna Muster" ? "m-1" : "m-2"]]] }] });
  it("DUPLICATION : la case avec Meldung d'Anna suit son Kasten (0 → 1), le plan porte Anna en Kasten 1 → passe", async () => {
    await anfang({ [K_MA]: MELD }, KAESTEN("Bert Beispiel", "Anna Muster"));
    expect(await schreiben({ [K_B1]: MELD })).toBe(null);
    expect((await serverWert())[K_B1]).toEqual(MELD);
  }, 180000);
  it("MAUVAIS HOMME entre Kästen : la case d'Anna posée en Kasten 1 où le plan porte Bert → refusée", async () => {
    await anfang({ [K_MA]: MELD }, KAESTEN("Anna Muster", "Bert Beispiel"));
    expect(await schreiben({ [K_B1]: MELD })).not.toBe(null);
    expect((await serverWert())[K_B1]).toBeUndefined();
  }, 180000);
});
