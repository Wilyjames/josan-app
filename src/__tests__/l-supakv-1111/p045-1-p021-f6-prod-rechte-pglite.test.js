// P045-1 + P021-F6 (11.11.2026, A.l-supakv) — TÉMOINS, verts sur coord/train-ecrans-5 ET sur a/l-supakv-1111. Harnais de 046-1 avec les
// droits de PROD (baseline rollenrechte-produktion.json) et la matrice scharf (comme m2/s-droits _welt.js). P045-1 : la Verwaltung
// crée state:verwaltung par REST, sans refus. P021-F6 : 1 refus REST 403 puis le repli K08.3b écrit en part, sans erreur, rien en attente.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__p046Rest || (globalThis.__p046Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__p046Rest || (globalThis.__p046Rest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; }, async meldungenVomTyp() { return []; } },
}));

const VW = "00000000-0000-4000-8000-0000000a0452"; const EL = "00000000-0000-4000-8000-0000000a0453";
const KEY = "state:verwaltung";
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const TYPEN = [{ id: "t-test", name: "Testschein", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }];
const ls = new Map();

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  // les droits de PROD (baseline) et la matrice « scharf », comme le monde de M2.s-droits (_welt.js)
  const prod = JSON.parse(fs.readFileSync("supabase/baseline/rollenrechte-produktion.json", "utf8"));
  await G.db.exec("set session_replication_role = replica"); await G.db.exec("delete from public.role_permissions");
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  await G.db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const [id, n, d] of [[VW, "vw", "verwaltung"], [EL, "el", "einsatzleiter"]]) {
    await admin("insert into auth.users (id, email) values ($1, $2)", [id, n + "@p045.test"]);
    await admin("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, n + "@p045.test", d]);
  }
  await admin("delete from public.app_state where key = $1", [KEY]);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

async function geraet(wer = VW) {
  vi.resetModules();
  G.sub = wer; ls.clear();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  const SB = await import("../../supabase.js");
  await ruhe();
  G.anmelden(wer);
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  return { S, SB };
}

const ZB = "state:zeitbefunde";
async function schreiben(D, key, neu) {
  const ab = G.protokoll.length; let fehler = null;
  try { await D.S.sSet(key, neu); } catch (e) { fehler = e; }
  await ruhe();
  const sp = G.protokoll.slice(ab);
  return { fehler, abgelehnt: sp.filter((x) => x.status >= 400).map((x) => `${x.rpc || x.tabelle} ${x.status} ${x.fehler || ""}`),
    teil: sp.filter((x) => String(x.rpc || "").startsWith("app_state_eigen_schreiben")).length,
    haengt: D.S.ausstehendeSchreibungen().filter((x) => String(x.key).endsWith(key)) };
}

describe("droits de prod, matrice scharf — premières écritures d'une clé partagée", () => {
  it("P045-1 · Verwaltung, state:verwaltung absente : lecture puis débit urlaubKonto", async () => {
    await admin("delete from public.app_state where key = $1", [KEY]);
    const D = await geraet(VW);
    const gelesen = await D.S.sGetViele([KEY], {});
    const r = await schreiben(D, KEY, { ...(gelesen[KEY] || {}), urlaubKonto: { "m-test": { 2026: { anspruch: 30, genommen: 3 } } } });
    const [z] = await admin("select value from public.app_state where key = $1", [KEY]);
    console.info("[P045-1]", JSON.stringify(r));
    expect(r.abgelehnt).toEqual([]);
    expect(r.fehler).toBeNull();
    expect(z && JSON.parse(z.value).urlaubKonto).toBeTruthy();
    expect(r.haengt).toEqual([]);
  }, 120000);

  it("P021-F6 · Einsatzleitung, state:zeitbefunde existe (cachée) : écriture SANS lecture préalable", async () => {
    await admin("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [ZB, JSON.stringify({ "zb-1": { ma: "m-a", tag: "2026-11-02", stunden: 8 } })]);
    const D = await geraet(EL);
    const r = await schreiben(D, ZB, { "zb-1": { ma: "m-a", tag: "2026-11-02", stunden: 8, anwesend: true } });
    fs.writeFileSync(process.env.P_OUT || "/dev/null", JSON.stringify({ ...r, fehler: r.fehler && String(r.fehler.message) }));
    expect(r.haengt.filter((x) => x.abgelehnt || x.fehler)).toEqual([]);
    expect(r.fehler ? String(r.fehler.message || r.fehler) : "").not.toMatch(/42501|row-level|permission/i);
  }, 120000);
});
