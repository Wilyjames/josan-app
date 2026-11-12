// ============================================================
//  G1 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : « Lohn/Büro
//  importe le Rechnungsausgang chaque mois ».  Migration : 20261109110500.
//
//  ① le profil Lohn lit et remplace state:rechnreg (le geste de l'import) ;
//  ② il n'y gagne pas les Finanzen : ni ansicht.finanzen, ni state:finanzen ;
//  ③ le MA ne remplace toujours pas le registre.
//  Mutant : sans la migration (G1_OHNE=1) → ① ROUGE. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261109110500_g1_lohn_importiert_rechnungsausgang.sql";
const OHNE = process.env.G1_OHNE === "1";
const KEY = "state:rechnreg";
const REG = (n) => ({ stand: "2026-11-09T08:00:00.000Z", rows: Array.from({ length: n }, (_, i) => ({ nr: "AUDIT-" + (i + 1), anr: "A-" + i, eingNetto: 100 * (i + 1) })) });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn, extra = {}) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], role: "authenticated", ...extra })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
async function ersetzen(wer, wert, extra) {
  const v = Number((await q("select version from public.app_state where key = $1", [KEY]))[0].version);
  return als(wer, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [KEY, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  }, extra);
}

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  await setzen(db, KEY, REG(2));
  await setzen(db, "state:finanzen", { AUDIT: 1 });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G1 · le profil Lohn importe le Rechnungsausgang", () => {
  it("① Lohn lit le registre et le remplace", async () => {
    const l = await als("lohn", () => q("select key from public.app_state where key = $1", [KEY]));
    expect(l, "Lohn ne lit pas state:rechnreg").toHaveLength(1);
    expect(await fehler(ersetzen("lohn", REG(3)))).toBeNull();
    expect((await lesen(db, KEY)).value.rows).toHaveLength(3);
  });
  it("② sans les Finanzen : ni ansicht.finanzen, ni state:finanzen", async () => {
    const r = await als("lohn", () => q("select public.authorize('ansicht.finanzen') a, public.authorize('rechnung.register.import') b"));
    expect(r[0].a).toBe(false);
    expect(r[0].b).toBe(!OHNE);
    expect(await fehler(als("lohn", () => q("update public.app_state set value = value where key = 'state:finanzen' returning key")
      .then((x) => { if (!x.length) { const e = new Error("0 Zeilen"); e.code = "0ROWS"; throw e; } })))).not.toBeNull();
  });
  it("③ le MA ne remplace pas le registre", async () => {
    expect(await fehler(ersetzen("anna", REG(1), { user_role: "mitarbeiter" }))).not.toBeNull();
    expect((await lesen(db, KEY)).value.rows.length).toBeGreaterThan(1);
  });
});
