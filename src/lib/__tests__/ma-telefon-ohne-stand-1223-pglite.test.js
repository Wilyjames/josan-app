// ============================================================
//  MA-TELEFON · 23.12.2026 — SAISIE SANS RÉSEAU SUR UN DOSSIER JAMAIS LU PAR CE TÉLÉPHONE.
//  Vu sur l'app montée : « Ich bin vor Ort » sans réseau, puis « keine Berechtigung » pour toujours (403 : le serveur
//  y voyait le retrait des autres lignes). Sur state:antraege, ses propres demandes auraient été retirées.
//  ① l'ancien check-in reste, le neuf arrive ; ② la demande d'Urlaub déjà au serveur reste, la Krankmeldung arrive ;
//  ③ une entrée restée coincée (teil_verweigert) avant ce correctif part au geste « Erneut versuchen » ; ④ la règle pure.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../__tests__/bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { G } from "../../__tests__/w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../../__tests__/w4/_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-0000035b0001";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../../__tests__/_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const serverWert = async (k) => { await ruhe(); return JSON.parse((await roh("select value from public.app_state where key = $1", [k]))[0].value); };
const ls = new Map();
const online = (an) => vi.stubGlobal("navigator", { onLine: an });

// Ein « Tab » : frische Module, dasselbe localStorage (das überlebt den Reload).
async function tab() {
  vi.resetModules();
  // die frischen Module bekommen ein frisches Harnais : dieselbe DB, dasselbe Konto.
  Object.assign((await import("../../__tests__/w4/_pglite-rest.js")).G, { db: G.db, sub: G.sub, protokoll: G.protokoll });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  const S = await import("../storage.js");
  S.setDemo(false);
  await ruhe();
  return S;
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'ma1@matel.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@matel.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, { id: "m-3", name: "Carla Clever" }] })]);
  G.sub = MA1;
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });


const legen = async (key, wert) => {
  await ruhe(); await G.db.exec("reset role");
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(wert)]);
};
/** Démarrage SANS réseau : rien n'a été lu, la personne saisit ; puis réseau, nouvelle session, renvoi de la file. */
async function ohneLesenSchreiben(key, wert) {
  online(false);
  const S1 = await tab();
  const tot = async () => { throw new TypeError("Failed to fetch"); };
  Object.assign(window.storage, { set: tot, get: tot, getViele: tot });
  await S1.sSet(key, wert).catch(() => {});
  expect(JSON.parse(localStorage.getItem("ausstand:schreiben"))[key]).toBeTruthy();
  online(true);
  const S2 = await tab();
  await S2.ausstandBeimStart();
  return S2;
}
const ci = (id, ma, minuten) => ({ id, zuweisungRef: "21.12-27.12.26:0:2:" + ma, mitarbeiterId: ma, am: "2026-12-23T06:00:00.000Z", startIso: "2026-12-23T06:00:00.000Z", baustelle: "Musterstadt", minuten, stufe: "puenktlich" });
const antrag = (id, ma, typ) => ({ id, typ, mitarbeiterId: ma, maId: ma, name: "Anna Muster", von: "2027-02-01", bis: "2027-02-02", status: "eingereicht" });

describe("Saisie sans réseau sur un dossier jamais lu", () => {
  it("① check-in : le neuf arrive, l'ancien et celui du collègue restent", async () => {
    ls.clear(); await legen("state:sonstige_antraege", { antraege: [], checkins: [ci("c-alt", "m-1", 0), ci("c-fremd", "m-2", 3)] });
    const S2 = await ohneLesenSchreiben("state:sonstige_antraege", { antraege: [], checkins: [ci("c-neu", "m-1", 2)] });
    expect(S2.teilAbgelehnteSchreibungen()).toEqual([]);
    expect(S2.ausstehendeSchreibungen()).toEqual([]);
    expect((await serverWert("state:sonstige_antraege")).checkins.map((c) => c.id).sort()).toEqual(["c-alt", "c-fremd", "c-neu"]);
  }, 120000);

  it("② Krankmeldung : l'Urlaub déjà demandé n'est pas retiré", async () => {
    ls.clear(); await legen("state:antraege", [antrag("a-urlaub", "m-1", "urlaub"), antrag("a-fremd", "m-2", "urlaub")]);
    const S2 = await ohneLesenSchreiben("state:antraege", [antrag("a-krank", "m-1", "krank")]);
    expect(S2.ausstehendeSchreibungen()).toEqual([]);
    expect((await serverWert("state:antraege")).map((a) => a.id).sort()).toEqual(["a-fremd", "a-krank", "a-urlaub"]);
  }, 120000);

  it("③ déjà coincée avant ce correctif : « Erneut versuchen » l'envoie", async () => {
    ls.clear(); await legen("state:sonstige_antraege", { antraege: [], checkins: [ci("c-alt", "m-1", 0), ci("c-fremd", "m-2", 3), ci("c-neu", "m-1", 2)] });
    ls.set("ausstand:schreiben", JSON.stringify({ "state:sonstige_antraege": { json: JSON.stringify({ antraege: [], checkins: [ci("c-spaet", "m-1", 2)] }), ts: Date.now(), grund: "teil_verweigert", konto: MA1, teilAm: Date.now(), teilVersuche: 1, teilFehler: { art: "recht", code: "42501", status: 403 }, rf: null } }));
    const S = await tab(); await S.teilErneutSenden();
    expect((await serverWert("state:sonstige_antraege")).checkins.map((c) => c.id).sort()).toEqual(["c-alt", "c-fremd", "c-neu", "c-spaet"]);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
  }, 120000);

  it("④ la règle : rien n'est retiré, une liste sans numéro ne se tranche pas", async () => {
    const { ohneStandVereinigen: v } = await import("../storage.js");
    expect(v({ a: [], regeln: null, l: [{ id: 2 }] }, { a: [{ id: 9 }], regeln: { x: 1 }, l: [{ id: 1 }], z: 5 }).wert).toEqual({ a: [{ id: 9 }], regeln: { x: 1 }, l: [{ id: 1 }, { id: 2 }], z: 5 });
    expect(v({ w: { b: { st: "ja" } } }, { w: { a: { st: "ja" }, b: { st: "offen", ts: 1 } } }).wert).toEqual({ w: { a: { st: "ja" }, b: { st: "ja", ts: 1 } } });
    expect(v({ l: ["x"] }, { l: ["y"] })).toBe(null);
    const er = []; v({ s: 1 }, { s: 2 }, er); expect(er).toEqual(["s"]);
  });
});
