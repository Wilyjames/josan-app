// ============================================================
//  SRV2-SCHNELL (23.12.2026) — 20261223635000 : la migration manquante de « Meine Signale » (Unterkunft storniert, Restkosten).
//  Monde de toutes les migrations, droits de PRODUCTION. ① le SQL est celui de compte 3, sans un mot changé ; ② lire et saisir :
//  exactement les profils qui ont ansicht.unterkunft / schreiben.unterkunft ; ③ clé éteinte 55000, table fermée, anon dehors ;
//  ④ la vraie lecture de l'app comprend la réponse ; ⑤ rejouable, inverse exact, et il s'arrête s'il y a une saisie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";
import { REST_RPC, restIndex } from "../../modules/v2/propagation/unterkunftStorno1220.js";
import { stornoRestLesen } from "../../modules/v2/anschluss/unterkunftStornoTor1220.js";

const NAME = "20261223635000_unterkunft_storno_rest_1223", KEY = "concept:v2_unterkunft_storno_1220";
const lies = (...p) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");
const MIG = lies("supabase", "migrations", NAME + ".sql"), INV = lies("supabase", "rollback", NAME + "_inverse.sql");
let db; let vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const stand = async () => JSON.stringify([await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"), await q("select relname, relacl::text a from pg_class where relnamespace = 'public'::regnamespace order by 1")]);
const schalter = (w) => q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [KEY, w]);
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    try { return (await q(sql, p))[0].r; } catch (e) { return e.code; }
  } finally { await db.exec("rollback"); }
}
const LESEN = `select public.${REST_RPC}() r`, SETZEN = "select public.v2_unterkunft_storno_rest_setzen('v-1', 9000) r";
beforeAll(async () => { db = await weltAufbauen({ ohne: [NAME + ".sql"] }); vorher = await stand(); }, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261223635000 · Restkosten einer stornierten Unterkunft", () => {
  it("① ROUGE avant : la fonction manque ; le SQL est celui de compte 3", async () => {
    expect(await als("unterkunft", LESEN)).toBe("42883");
    const b = lies("docs", "plan-1217", "compte3", "besoins", "concept_v2_unterkunft_storno_1220.sql"); expect(MIG.endsWith(b.slice(b.indexOf("create table if not exists")))).toBe(true);
    await db.exec(MIG); await db.exec(MIG);
  });
  it("② lire et saisir : seulement avec le droit d'aujourd'hui", async () => {
    await schalter("an"); let da = 0, nein = 0;
    for (const k of [...DROLES, "ma"]) for (const [sql, recht] of [[LESEN, "ansicht.unterkunft"], [SETZEN, "schreiben.unterkunft"]]) {
      const darf = await als(k, "select public.hat_recht($1) r", [recht]), r = await als(k, sql);
      if (darf) { da++; expect(typeof r, `${k} ${recht}`).toBe("object"); } else { nein++; expect(r, `${k} ${recht}`).toBe("42501"); }
    }
    expect(da).toBeGreaterThan(5); expect(nein).toBeGreaterThan(5);
    for (const k of ["unterkunft", "verwaltung"]) expect(await als(k, LESEN)).toEqual([]);   // les deux profils qui l'appellent
  });
  it("③ clé éteinte 55000 ; table fermée ; anon dehors", async () => {
    expect(await als("chefin", "select count(*) r from public.v2_unterkunft_storno_rest")).toBe("42501");
    for (const s of [LESEN, SETZEN]) expect(await als("anon", s)).toBe("42501");
    await schalter("aus"); for (const s of [LESEN, SETZEN]) expect(await als("chefin", s)).toBe("55000"); await schalter("an");
  });
  it("④ la lecture de l'app comprend la réponse", async () => {
    await q("insert into public.v2_unterkunft_storno_rest (vertrag_id, betrag_cent, erfasst_am) values ('v-1', 9000, '2026-12-19')");
    const data = await als("verwaltung", LESEN), rest = await stornoRestLesen({ client: () => ({ rpc: async (n) => (n === REST_RPC ? { data: JSON.parse(JSON.stringify(data)), error: null } : { data: null, error: {} }) }) });
    expect(restIndex(rest).get("v-1")).toEqual({ cent: 9000, am: "2026-12-19" });
  });
  it("⑤ l'inverse s'arrête s'il y a une saisie ; sinon il rend l'état d'avant", async () => {
    await expect(db.exec(INV)).rejects.toThrow(/saisie/); expect(await als("verwaltung", LESEN)).toHaveLength(1);
    await q("delete from public.v2_unterkunft_storno_rest"); await db.exec(INV); await db.exec(INV); expect(await stand()).toBe(vorher);
  });
});
