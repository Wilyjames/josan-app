// Repris de C.aud-zeit (coord/audit-zeiterfassung 0cb38f22f, bancs/zf02-ist-offline-nachsenden.test.js) par B.r1, 06.11.2026.
// DÉCISION B.r1 (06.11.2026, base prod train 23 dcccbfb32) : le défaut ZF-02 (« rejeu 42501 → Papierkorb sans
// fusion ») n'existe plus sur cette base. Le rejeu tombe sur une COLLISION de version, et H2 (train 23) GARE
// la clé positionnelle state:ist pour une décision explicite (`geparkt.ursache = "positionell"`) : rien n'est
// perdu, rien ne va à la corbeille, la case de l'autre homme survit. Fusionner AUTOMATIQUEMENT une clé
// positionnelle est ce que H2 (et R6 : chaque enregistrement Ist est un atome) refusent à dessein — une
// rangée réindexée entre la coupure et le rejeu se fondrait sur le mauvais homme. ① mesure donc cette doctrine.
// AUDIT ZEITERFASSUNG · ZF-02 — la saisie Ist d'un MA HORS LIGNE, puis le rejeu.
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

const MA1 = "00000000-0000-4000-8000-0000035bf001";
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
  await roh("insert into auth.users (id, email) values ($1, 'ma1@zf02.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@zf02.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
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

async function maOffline(dazwischen, mitMeldung = true) {
  ls.clear(); online(true);
  const S1 = await tab();
  const gesehen = (await S1.sGet(KEY, {})) || {};
  online(false);
  window.storage.set = async () => { throw new TypeError("Failed to fetch"); };
  await S1.sSet(KEY, { ...gesehen, [K_MA]: { von: "06:00", bis: "14:30", ts: "2026-11-03T15:00:00Z", ...(mitMeldung ? { meldung: { von: "06:00", bis: "14:30", wer: "Anna Muster", ts: "2026-11-03T15:00:00Z" } } : {}) } }).catch(() => {});
  await dazwischen();
  online(true);
  const S2 = await tab();
  const r = await S2.ausstandBeimStart().catch((e) => ({ fehler: String(e) }));
  return { S2, r };
}

describe("ZF-02 · Ist hors ligne d'un MA, puis rejeu", () => {
  it("⓪ témoin : le MA EN LIGNE écrit sa case", async () => {
    await serverSetzen({});
    ls.clear(); online(true);
    const S1 = await tab();
    const gesehen = (await S1.sGet(KEY, {})) || {};
    let fehler = null;
    await S1.sSet(KEY, { ...gesehen, [K_MA]: { von: "06:00", bis: "14:30", ts: "2026-11-03T15:00:00Z" } }).catch((e) => { fehler = String(e && e.message || e); });
    const wert = await serverWert();
    expect(fehler).toBe(null);
    expect(wert[K_MA] && wert[K_MA].von).toBe("06:00");
  }, 180000);

  it("① une case écrite par l'Einsatzleitung pendant la coupure survit au rejeu", async () => {
    await serverSetzen({});
    const { r, S2: S2x } = await maOffline(() => serverSetzen({ [K_ANDERER]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-11-03T16:00:00Z" } }));
    const wert = await serverWert();
    expect(S2x.papierkorbListen()[KEY] || []).toEqual([]);   // avant le train 23 : la saisie du MA partait au Papierkorb, « keine Berechtigung »
    expect(wert[K_ANDERER] && wert[K_ANDERER].von).toBe("07:00");
    // DEUX CHEMINS, chacun mesuré strictement — B.r1, 07.11.2026 (train 24, k3/deploy-t24d caa4fb306) :
    //  · droits-fuites B1 (d304cf10e, « sept clés en part MA ») : state:ist est une PART du MA ; son rejeu
    //    écrit SA case par la porte `app_state_eigen_schreiben` (relue après la collision) — la case du MA
    //    arrive, celle de l'EL reste, rien en file, rien à la corbeille : l'issue que ZF-02 demandait ;
    //  · sans cette porte (prod train 23) : H2 gare la clé positionnelle (« positionell ») pour une décision
    //    explicite, et rien n'est fusionné automatiquement.
    const file = S2x.ausstehendeSchreibungen().filter((x) => x.key === KEY);
    const parEigen = (G.protokoll || []).some((x) => x.rpc === "app_state_eigen_schreiben" && x.key === KEY && x.status === 200);
    if (parEigen) {
      expect(file, "part du MA : plus rien en file").toHaveLength(0);
      expect(wert[K_MA] && wert[K_MA].von, "la case du MA est arrivée, par SA porte").toBe("06:00");
      expect(wert[K_MA].meldung && wert[K_MA].meldung.wer).toBe("Anna Muster");
    } else {
      expect(file).toHaveLength(1);
      expect(file[0].geparkt && file[0].geparkt.ursache).toBe("positionell");
      expect(file[0].wartetAufBestaetigung).toBe(true);
      expect(wert[K_MA], "aucune fusion automatique d'une clé positionnelle").toBeUndefined();
    }
  }, 180000);

  it("② une case geprüft pendant la coupure n'est pas écrasée par le rejeu du MA", async () => {
    await serverSetzen({});
    const gep = { von: "06:00", bis: "13:00", st: "ok", ts: "2026-11-03T17:00:00Z", geprueft: { von: "Lohn", rolle: "lohn", am: "2026-11-03T17:00:00Z" } };
    const { r } = await maOffline(() => serverSetzen({ [K_MA]: gep }));
    const wert = await serverWert();
    console.info("ZF02-2", JSON.stringify(r), JSON.stringify(wert));
    expect(wert[K_MA].bis).toBe("13:00");
    expect(wert[K_MA].geprueft).toBeTruthy();
  }, 180000);
});
