// ============================================================
//  AUDIT 04.11.2026 · LOT A2 perf · AUD-D04-G2-002 (vérification) — un clic
//  « Baustelle » (App.jsx › addB : `mut(w => w.blocks.push(emptyBlock()))` →
//  updateWeek → wocheAendern → schreibFile → writeWeekZusammengefuehrt) avec
//  planung = tables et read_from["schreib_zeile.plan_week"] = "ein" (allumé
//  sur staging et prod, migration 20261103170000) fait UNE écriture de la
//  semaine : plan_woche_schreiben_zeile — ni plan_woche_schreiben, ni copie
//  KV du navigateur (kvKopie / PATCH app_state plan:week:*). Interrupteur
//  coupé : la mesure d'avant (plan_woche_schreiben + PATCH app_state), pour
//  mémoire. Harness : celui de umzug/d9-plan-week-pglite (PGlite, toutes les
//  migrations, PostgREST nachgebildet). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const ALS = new AsyncLocalStorage();
const GERAET_A = "00000000-0000-4000-8000-0000d9a00001";
const GERAET_B = "00000000-0000-4000-8000-0000d9a00002";
const KONTO_MA = "00000000-0000-4000-8000-0000d9a000a1";   // Mitarbeiter : plan:week:* en part
const KONTO_EL = "00000000-0000-4000-8000-0000d9a000a2";   // Einsatzleiter ohne lohn.betraege_lesen : Büro/Monatsabschluss en part
let G, A, B;
const adapter = {};
const lsMaps = { A: new Map(), B: new Map(), M: new Map(), E: new Map(), M2: new Map(), E2: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
const klon = (x) => JSON.parse(JSON.stringify(x));
const EIN = { planung: "tables", "schreib_zeile.plan_week": "ein" };
const AUS = { planung: "tables" };

async function geraetLaden(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const P = await import("../../data/repositories/planung.js");
    const W = await import("../../lib/woche.js");
    const M = await import("../../lib/planMerge.js");
    const ST = await import("../../lib/planStand.js");
    return { name, S, BF, P, W, M, ST };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);
async function karte(k) {
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(k)]);
  for (const D of [A]) { D.BF._readFromFuerBank(k); D.P._d9PlanFuerBank(); }
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, n] of [[GERAET_A, "a"], [GERAET_B, "b"]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `planer-${n}@d9.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `planer-${n}@d9.test`]);
  }
  await G.db.query(`insert into public.mitarbeiter (name, source_key) values ('Teil Probe', 'd9-ma') on conflict do nothing`).catch(() => {});
  for (const [id, mail, role, drole, extra] of [[KONTO_MA, "ma@d9teil.test", "mitarbeiter", null, "d9-ma"], [KONTO_EL, "el@d9teil.test", "disposition", "einsatzleiter", null]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, mail]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, 'Teil Probe')`, [id, mail, role, drole, extra]);
  }
  const SUBS = { A: GERAET_A, B: GERAET_B, M: KONTO_MA, E: KONTO_EL, M2: KONTO_MA, E2: KONTO_EL };
  Object.defineProperty(G, "sub", { configurable: true, get: () => SUBS[ALS.getStore()] || GERAET_A, set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', '{"planung":"tables"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  A = await geraetLaden("A");
  G.latenz = 30;
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });


const SCHREIB_RPC = new Set(["plan_woche_schreiben", "plan_woche_schreiben_zeile"]);
async function kastenKlick(tag) {
  const { wocheAendern } = await import("../../lib/wocheEntwurf.js");
  return im(A, async () => {
    const w = await A.P.planungRepository.readWeek(tag);
    G.protokoll.length = 0;
    const neu = wocheAendern(w, (x) => x.blocks.push(A.W.emptyBlock()));   // App.jsx › addB, mot pour mot
    const r = await A.P.planungRepository.writeWeekZusammengefuehrt(tag, neu);   // App.jsx › schreibFile.schreiben
    return { r, rpc: G.protokoll.filter((p) => p.rpc && SCHREIB_RPC.has(p.rpc)).map((p) => p.rpc + ":" + p.status),
      kv: G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select" && p.key === "plan:week:" + tag).map((p) => p.op + ":" + p.status) };
  });
}
async function wocheAnlegen(tag) {
  const blocks = [0, 1].map((n) => ({ ...A.W.emptyBlock(), titles: Array(7).fill("AUDIT-A2-B" + n),
    days: Array.from({ length: 7 }, (_, i) => ({ ...A.W.emptyBlock().days[i], uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `a2-${tag}-${n}-${i}` })) }));
  await im(A, () => A.P.planungRepository.writeWeek(tag, { tag, monday: tag + "T00:00:00.000Z", blocks }));
}

describe("AUD-D04-G2-002 · un Kasten ajouté = une seule écriture de la semaine", { timeout: 300000 }, () => {
  it("interrupteur allumé : plan_woche_schreiben_zeile seul, aucune copie KV du navigateur", async () => {
    await karte(EIN);
    const tag = "2026-11-16";
    await wocheAnlegen(tag);
    const { r, rpc, kv } = await kastenKlick(tag);
    process.stdout.write("\n[AUD-D04-G2-002] EIN " + JSON.stringify({ rpc, kv }));
    expect(r && r.gespeichert !== false).toBe(true);
    expect(rpc, "une seule écriture, par la porte de la ligne").toEqual(["plan_woche_schreiben_zeile:200"]);
    expect(kv, "aucun PATCH app_state plan:week du navigateur").toEqual([]);
    const kopie = (await G.db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0];
    expect(A.W.unpackWeek(JSON.parse(kopie.value)).blocks.length, "la copie (écrite par le serveur) porte le Kasten neuf").toBe(3);
  });
  it("pour mémoire, interrupteur coupé : les deux voies du constat (rpc + copie KV)", async () => {
    await karte(AUS);
    const tag = "2026-11-23";
    await wocheAnlegen(tag);
    const { rpc, kv } = await kastenKlick(tag);
    process.stdout.write("\n[AUD-D04-G2-002] AUS " + JSON.stringify({ rpc, kv }));
    expect(rpc).toEqual(["plan_woche_schreiben:200"]);
    expect(kv.length).toBeGreaterThan(0);
  });
});
