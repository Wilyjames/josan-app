import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { openSync, writeSync, closeSync, readFileSync, unlinkSync } from "node:fs"; import process from "node:process"; import os from "node:os";   // train-r351 28.10.2026 · Lint : process importé (no-undef, l.36–37)
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261030250000_r352_dokumente_notbremse.sql";
const GESTE = "20261030250100_ext19_dokumente_loesch_geste.sql";
const KOLLISION = "20261030250200_ext19_dokumente_entfernen_kollision.sql";   // 3.5.1 : la collision rendue, pas levée
const OHNE_KOLLISION = process.env.EXT19_OHNE_KOLLISION === "1";   // banc rouge sans 250200
const OHNE = process.env.EXT19_OHNE === "1";
const KEY = "state:dokumente";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e19${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };

const fiche = (i, gross = false) => ({ id: "d" + i, vorlage: "lnw", vorlageVersion: "1", zustand: "gesendet", version: 1,
  akte: "AKTE-2026-" + String(i).padStart(4, "0"), baustelle: "BS-" + (i % 7),
  felder: { a: { wert: gross ? "x".repeat(4000) : "x", schicht: "plan" } },
  tabellen: gross ? { t: Array.from({ length: 30 }, (_, j) => ({ j, v: "y".repeat(80) })) } : {},
  umlauf: [{ id: "u" + i, art: "geoeffnet", von: "Egon Muster" }], unterschriften: [], entscheidungen: [], verlauf: [] });
const liste = (n, gross = false) => Array.from({ length: n }, (_, i) => fiche(i, gross));

async function version() { return Number((await q("select version from public.app_state where key = $1", [KEY]))[0].version); }
/** L'écriture REST du client (src/supabase.js `set`) : la clé entière, compare-and-swap. */
async function patchAls(rolle, wert, key = KEY) {
  const v = Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
  return als(rolle, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const setzenAls = async (rolle, dok) => als(rolle, async () => (await q("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(dok), await version()]))[0].r);
const entfernenAls = async (rolle, ids, v = null) => als(rolle, async () => (await q("select public.dokumente_entfernen($1, $2, $3) r", [KEY, ids, v == null ? await version() : v]))[0].r);
const ids = async () => (await lesen(db, KEY)).value.map((d) => d.id);
const spiegel = () => q("select id, kv_version from public.ausgangsdokumente order by id");
/** Dans une transaction annulée : l'écriture passe-t-elle ? (sonde de droit) */
async function kannSchreiben(rolle, wert) {
  await db.exec("begin");
  try { return (await fehler(patchAls(rolle, wert))) === null; } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION, GESTE, KOLLISION] } : OHNE_KOLLISION ? { ohne: [KOLLISION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext19@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext19@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}')
                  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"dokumente":"an"}'`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

// SONDE K4-BANK-FLAKE v2 (nicht committen ausser als WIP-Beleg): Wanduhr + Faden-CPU, Nutzlast AUSSERHALB des Fensters,
// optional Dateischloss (SONDE_SCHLOSS=1) um die Messschleife. Schaetzer: Median der Paardifferenzen, Differenz der Minima.
const median = (l) => { const t = [...l].sort((a, b) => a - b); return t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2; };
const faden = () => { const u = process.threadCpuUsage(); return (u.user + u.system) / 1000; };
const SCHLOSS = os.tmpdir() + "/josan-zeitbank.lock";
async function schloss() {
  const t0 = performance.now();
  for (;;) {
    try { const fd = openSync(SCHLOSS, "wx"); writeSync(fd, String(process.pid)); closeSync(fd); return performance.now() - t0; } catch (e) {
      if (e.code !== "EEXIST") throw e;
      let pid = 0; try { pid = Number(readFileSync(SCHLOSS, "utf8")); } catch { continue; }
      let lebt = true; try { process.kill(pid, 0); } catch (k) { lebt = k.code !== "ESRCH"; }
      if (pid && !lebt) { try { unlinkSync(SCHLOSS); } catch { /* weg */ } continue; }
      await new Promise((r) => setTimeout(r, 100));
    }
  }
}
const frei = () => { try { if (Number(readFileSync(SCHLOSS, "utf8")) === process.pid) unlinkSync(SCHLOSS); } catch { /* weg */ } };
describe("sonde ④ v2", () => {
  it("roh", async () => {
    await db.query("update public.app_config set value = value - 'dokumente' where key = 'kv_spiegel'");
    const L = liste(1200, true);
    const roh = { setzen: [], patch: [] };
    const vorbereiten = {
      setzen: (k) => JSON.stringify({ ...L[(k * 37) % 1200], zustand: "z" + k }),
      patch: (k) => JSON.stringify(L.map((d, i) => (i === (k * 37) % 1200 ? { ...d, zustand: "z" + k } : d))),
    };
    const wege = {
      setzen: (j) => als("administrator", async () => (await q("select public.dokument_setzen($1, $2, $3) r", [KEY, j, await version()]))[0].r),
      patch: async (j) => { const v = await version(); return als("administrator", async () => {
        const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [KEY, j, v]);
        if (!r.length) throw new Error("0 Zeilen"); return r; }); },
    };
    const messen = async (an, name, k) => {
      await db.exec(`alter table public.app_state ${an ? "enable" : "disable"} trigger trg_19_app_state_dokumente_notbremse`);
      await setzen(db, KEY, L);
      const j = vorbereiten[name](k);
      const w0 = performance.now(), f0 = faden();
      const r = await fehler(wege[name](j));
      const m = { wand: performance.now() - w0, faden: faden() - f0 };
      expect(r, JSON.stringify(r)).toBeNull();
      return m;
    };
    const warte = process.env.SONDE_SCHLOSS === "1" ? await schloss() : 0;
    const t0 = performance.now();
    try {
      for (const name of Object.keys(wege)) { await messen(true, name, 0); await messen(false, name, 0); }
      for (let k = 1; k <= 17; k++) for (const name of Object.keys(wege)) {
        let aus, an;
        if (k % 2) { aus = await messen(false, name, k); an = await messen(true, name, k); }
        else { an = await messen(true, name, k); aus = await messen(false, name, k); }
        roh[name].push({ aus, an });
      }
    } finally { frei(); }
    const dauer = performance.now() - t0;
    const r1 = (x) => Math.round(x * 10) / 10;
    const aus = { warte: Math.round(warte), dauer: Math.round(dauer) };
    for (const n of ["setzen", "patch"]) {
      const d = (f) => roh[n].map((p) => p.an[f] - p.aus[f]);
      const mn = (s, f) => Math.min(...roh[n].map((p) => p[s][f]));
      aus[n] = { medD: r1(median(d("wand"))), minD: r1(mn("an", "wand") - mn("aus", "wand")),
        fMedD: r1(median(d("faden"))), fMinD: r1(mn("an", "faden") - mn("aus", "faden")),
        ausMin: r1(mn("aus", "wand")), ausMed: r1(median(roh[n].map((p) => p.aus.wand))),
        dehnung: r1(median(roh[n].flatMap((p) => [p.aus.wand / p.aus.faden, p.an.wand / p.an.faden]))) };
    }
    process.stderr.write(`SONDE ${JSON.stringify(aus)}\n`);
  }, 900000);
});
