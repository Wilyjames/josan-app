// EXPLORATION (wird ersetzt)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const ALS = new AsyncLocalStorage();
const GERAET_A = "00000000-0000-4000-8000-0000d4a00001";
const GERAET_B = "00000000-0000-4000-8000-0000d4a00002";
const TAG = "2026-11-30";
let G, A, B;
const adapter = {};
const lsMaps = { A: new Map(), B: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];

async function geraetLaden(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const P = await import("../../data/repositories/planung.js");
    const DF = await import("../../lib/duplikationFrisch.js");
    const DS = await import("../../lib/duplikationSchreiben.js");
    const BC = await import("../../lib/baustelleCascade.js");
    const SID = await import("../../lib/schichtId.js");
    const SP = await import("../../lib/schichtSpuren.js");
    const V = await import("../../lib/verlauf.js");
    return { name, S, P, DF, DS, BC, SID, SP, V };
  });
}

beforeAll(async () => {
  await import("../w4/_pglite-rest.js").then((m) => { globalThis.__k4Rest = globalThis.__k4Rest || m; });
  G = globalThis.__k4Rest.G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, n] of [[GERAET_A, "a"], [GERAET_B, "b"]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `dispo-${n}@k4.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `dispo-${n}@k4.test`]);
  }
  await G.db.query(`update public.app_config set value = jsonb_set(value, '{planung}', '"tables"') where key = 'read_from'`);
  Object.defineProperty(G, "sub", { configurable: true, get: () => (ALS.getStore() === "B" ? GERAET_B : GERAET_A), set: () => {} });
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
  A = await geraetLaden("A");
  B = await geraetLaden("B");
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

const im = (D, fn) => ALS.run(D.name, fn);
const kasten = (t, n) => ({ addr: "", rechnr: "", titles: Array(7).fill(t),
  days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `k4-${n}-${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })),
  pers: [] });
const roh = async (t, p) => { await G.db.exec("reset role"); return (await G.db.query(t, p)).rows; };

describe("explore", () => {
  it("setup + gleichzeitiges dupB (IST)", async () => {
    const { emptyBlock } = await import("../../lib/woche.js");
    const W0 = { tag: TAG, monday: "2026-11-30T00:00:00.000Z", blocks: ["Alpha", "Beta", "Gamma", "Delta"].map((t, n) => ({ ...emptyBlock(), ...kasten(t, n) })) };
    await im(A, () => A.P.planungRepository.writeWeek(TAG, W0));
    const sa = await im(A, () => A.P.planungRepository.readWeek(TAG));
    const sb = await im(B, () => B.P.planungRepository.readWeek(TAG));
    console.info = () => {};
    process.stdout.write("A sieht " + JSON.stringify(sa.blocks.map((b) => b.titles[0])) + "\n");
    process.stdout.write("B sieht " + JSON.stringify(sb.blocks.map((b) => b.titles[0])) + "\n");
    const dup = (D, week, bi) => im(D, async () => {
      if (!await D.DF.wocheNochFrisch(week)) return "abgesagt-1";
      await new Promise((r) => setTimeout(r, 50));
      if (!await D.DF.wocheNochFrisch(week)) return "abgesagt-2";
      const w = JSON.parse(JSON.stringify(week));
      w.blocks.splice(bi + 1, 0, D.SID.blockMitNeuenSids(D.SP.ausDerZeile(JSON.parse(JSON.stringify(week.blocks[bi])))));
      await new Promise((r) => setTimeout(r, 400));
      const r = await D.P.planungRepository.writeWeekZusammengefuehrt(TAG, w).then((x) => x, (e) => e);
      return r instanceof Error ? "fehler: " + r.message : "gespeichert " + JSON.stringify(r.woche.blocks.map((b) => b.titles[0]));
    });
    const [ra, rb] = await Promise.all([dup(A, sa, 1), dup(B, sb, 1)]);
    process.stdout.write("A: " + ra + "\nB: " + rb + "\n");
    const end = await roh("select public.plan_woche_lesen($1) as w", [TAG]).catch((e) => e);
    process.stdout.write("server " + JSON.stringify(end) .slice(0, 200) + "\n");
    const fin = await im(A, () => A.P.planungRepository.readWeek(TAG, { basis: false }));
    process.stdout.write("final " + JSON.stringify(fin.blocks.map((b) => b.titles[0])) + "\n");
    expect(1).toBe(1);
  }, 120000);
});
