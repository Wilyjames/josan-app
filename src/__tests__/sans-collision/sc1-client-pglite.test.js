// ============================================================
//  SANS COLLISION 1 (10.11.2026) — LE NAVIGATEUR DU MITARBEITER DE BOUT EN
//  BOUT : le vrai supabase.js + le vrai storage.js contre une base PGlite
//  jouée en entier (porte PostgREST simulée : w4/_pglite-rest.js). Bert est un
//  vrai compte sous RLS ; « un autre » écrit entre sa lecture et sa saisie.
//   ① interrupteur EIN, la ligne d'un AUTRE a bougé : sSet passe sans erreur
//     (ancienne porte : refus ; rappel : 200), les deux lignes sont là ;
//   ② deux gestes de suite sans relire, un autre écrit entre les deux : passe ;
//   ③ SA ligne a bougé : la collision d'aujourd'hui, rien d'écrasé ;
//   ④ interrupteur AUS : la collision d'aujourd'hui ;
//   ⑤ serveur SANS la porte neuve : la collision d'aujourd'hui, et le chemin
//     sans collision n'appelle que l'ancienne porte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const BERT = "00000000-0000-4000-8000-00000005c101";
const K = "state:ist";
const B = "KW45_0_1_0", C = "KW45_1_1_0";
const z = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
const heute = new Date();
const WERTE = {
  "app:stammdaten": { firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "bert-b", name: "Bert Brandt" }, { id: "carl-c", name: "Carl Cohn" }] },
  "plan:week:KW45": { tag: "KW45", monday: new Date(Date.UTC(heute.getUTCFullYear(), heute.getUTCMonth(), heute.getUTCDate() + 8 - (heute.getUTCDay() || 7))).toISOString(), blocks: [
    { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [], p: [[leer(), z("100", "Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] },
    { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [], p: [[leer(), z("100", "Carl Cohn", "carl-c"), leer(), leer(), leer(), leer(), leer()]] }] },
  "plan:index": ["KW45"],
  [K]: { [B]: { von: "07:00", bis: "16:00", st: "offen" }, [C]: { von: "06:00", bis: "18:00", st: "offen" } },
};

// hors session (service) : dans la file de la porte simulée, claims vidés — sinon le déclencheur jugerait l'écriture comme celle de Bert
const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const voll = async () => JSON.parse((await roh("select value from public.app_state where key = $1", [K]))[0].value);
const version = async () => Number((await roh("select version from public.app_state where key = $1", [K]))[0].version);
/** « Un autre » écrit sa ligne (hors de la session de Bert) : la version de la clé monte. */
const andererSchreibt = async (id, feld) => { const v = await voll(); v[id] = { ...v[id], ...feld }; await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(v), K]); };
const schalter = (karte) => roh("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(karte)]);
const rufe = () => G.protokoll.filter((p) => p.rpc && /^app_state_eigen_schreiben/.test(p.rpc)).map((p) => p.rpc.replace("app_state_eigen_", "") + ":" + p.status);
let S, Z;
async function frisch() {
  await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(WERTE[K]), K]);
  S._resetFuerTests && S._resetFuerTests();
  Z._eigenZeileVergessen();
  const part = await S.sGet(K, null, { frisch: true });
  expect(window.storage.alsTeilGelesen(K), "lue en part").toBe(true);
  expect(Object.keys(part)).toEqual([B]);
  G.protokoll.length = 0;
  return part;
}
const setzen = (wert) => S.sSet(K, wert).then(() => null, (x) => x);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'bert@sc1.test')", [BERT]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'bert@sc1.test', 'mitarbeiter', 'bert-b', 'Bert Brandt')", [BERT]);
  for (const [k, v] of Object.entries(WERTE)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  G.sub = BERT;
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
  Z = await import("../../lib/kvEigenZeile.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
}, 600000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("SC1 · le navigateur du Mitarbeiter, de bout en bout", { timeout: 120000 }, () => {
  it("① EIN : la ligne d'un autre a bougé entre la lecture et la saisie — aucune erreur, les deux lignes sont là", async () => {
    await schalter({ eigen_zeile: "ein" });
    const part = await frisch();
    await andererSchreibt(C, { bis: "17:00" });
    const v = await version();
    expect(await setzen({ ...part, [B]: { ...part[B], von: "07:30" } })).toBeNull();
    expect(rufe()).toEqual(["schreiben:400", "schreiben_zeile:200"]);
    const w = await voll();
    expect(w[B].von).toBe("07:30"); expect(w[C].bis).toBe("17:00");
    expect(await version()).toBe(v + 1);
  });
  it("② EIN : deux gestes de suite sans relire, un autre écrit entre les deux — le second passe aussi", async () => {
    const part = await frisch();
    const eins = { ...part, [B]: { ...part[B], von: "07:10" } };
    expect(await setzen(eins)).toBeNull();
    expect(rufe()).toEqual(["schreiben:200"]);
    await andererSchreibt(C, { bis: "17:30" });
    expect(await setzen({ ...eins, [B]: { ...eins[B], bis: "16:20" } })).toBeNull();
    expect(rufe()).toEqual(["schreiben:200", "schreiben:400", "schreiben_zeile:200"]);
    const w = await voll();
    expect(w[B]).toMatchObject({ von: "07:10", bis: "16:20" }); expect(w[C].bis).toBe("17:30");
  });
  it("③ EIN : SA ligne a bougé (son autre téléphone, la Dispo) — la collision d'aujourd'hui, rien d'écrasé", async () => {
    const part = await frisch();
    await andererSchreibt(B, { bis: "16:45" });
    const e = await setzen({ ...part, [B]: { ...part[B], von: "07:30" } });
    expect(e && e.kollision, String(e && e.message)).toBe(true);
    expect(rufe()).toEqual(["schreiben:400", "schreiben_zeile:400"]);
    expect((await voll())[B]).toEqual({ von: "07:00", bis: "16:45", st: "offen" });
  });
  let ohneTuer;
  it("④ AUS : la ligne d'un autre a bougé — la collision d'aujourd'hui, rien d'écrit", async () => {
    await schalter({});
    const part = await frisch();
    await andererSchreibt(C, { bis: "17:00" });
    const e = await setzen({ ...part, [B]: { ...part[B], von: "07:30" } });
    expect(e && e.kollision, String(e && e.message)).toBe(true);
    ohneTuer = String(e.message);
    expect(rufe()).toEqual(["schreiben:400", "schreiben_zeile:400"]);
    expect((await voll())[B].von).toBe("07:00");
  });
  it("⑤ serveur SANS la porte neuve : la même collision ; sans collision, seule l'ancienne porte est appelée", async () => {
    await schalter({ eigen_zeile: "ein" });
    await roh("alter function public.app_state_eigen_schreiben_zeile(text, text, bigint, text) rename to sc1_weg");   // base du banc seulement : « pas encore migrée »
    try {
      let part = await frisch();
      await andererSchreibt(C, { bis: "17:00" });
      const e = await setzen({ ...part, [B]: { ...part[B], von: "07:30" } });
      expect(e && e.kollision).toBe(true);
      expect(String(e.message)).toBe(ohneTuer);
      expect(rufe()).toEqual(["schreiben:400", "schreiben_zeile:404"]);
      expect((await voll())[B].von).toBe("07:00");
      // la porte manque : la collision suivante ne la redemande pas (10 minutes)
      const e2 = await setzen({ ...part, [B]: { ...part[B], von: "07:31" } });
      expect(e2 && e2.kollision).toBe(true);
      expect(rufe().filter((r) => r.startsWith("schreiben_zeile")).length).toBe(1);
      part = await frisch();
      expect(await setzen({ ...part, [B]: { ...part[B], von: "07:40" } })).toBeNull();
      expect(rufe()).toEqual(["schreiben:200"]);
    } finally {
      await roh("alter function public.sc1_weg(text, text, bigint, text) rename to app_state_eigen_schreiben_zeile");
    }
  });
});
