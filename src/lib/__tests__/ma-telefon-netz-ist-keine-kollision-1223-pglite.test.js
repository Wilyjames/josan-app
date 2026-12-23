// MA-TELEFON 23.12.2026 — sans réseau, un message n'est pas une collision (src/supabase.js, netzOderWeiter). DONNÉES INVENTÉES.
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
const NACHRICHT = (id, maId, text) => ({ id, maId, from: "ma", text });

describe("Message sans réseau, dernière lecture tombée", () => {
  it("attend comme « netz », sans erreur, puis arrive ; ceux des collègues restent", async () => {
    ls.clear(); online(true); await legen("state:msgs", [NACHRICHT("x1", "m-1", "Hallo"), NACHRICHT("x2", "m-2", "Fremd")]);
    const S = await tab();
    const alt = await S.sGet("state:msgs", []); expect(alt.map((m) => m.id)).toEqual(["x1"]);
    const rpc = (await import("../../supabase.js")).supabase;
    const rpcAlt = rpc.rpc, fromAlt = rpc.from; const tot = () => { const p = Promise.resolve({ data: null, error: { message: "TypeError: Failed to fetch", code: "" }, status: 0 }); const k = new Proxy(p, { get: (z, n) => (n === "then" || n === "catch" || n === "finally" ? z[n].bind(z) : () => k) }); return k; };
    rpc.rpc = tot; rpc.from = tot;
    await S.sGet("state:msgs", []);                              // la relecture est en route quand le tunnel commence : elle tombe
    online(false);
    await S.sSet("state:msgs", [...alt, NACHRICHT("x9", "m-1", "Aus dem Tunnel")]);   // avant : « Kollision », jetée à l'écran
    expect(S.ausstehendeSchreibungen().map((x) => [x.key, x.grund])).toEqual([["state:msgs", "netz"]]);
    rpc.rpc = rpcAlt; rpc.from = fromAlt; online(true);
    await S.ausstandSenden();
    expect((await serverWert("state:msgs")).map((m) => m.id).sort()).toEqual(["x1", "x2", "x9"]);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
  }, 120000);
});
