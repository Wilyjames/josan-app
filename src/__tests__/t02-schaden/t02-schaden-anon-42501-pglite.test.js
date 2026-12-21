// ============================================================
//  T02 · migration fuhrpark_schaden_jedes_fahrzeug — BANC ANON → 42501 (règle migration TRAIN37-COMMUN : REVOKE EXECUTE FROM public, anon, et banc anon → 42501).
//  Chaque fonction de la migration, appelée par le rôle anon, est refusée (42501). Ajouté par M1.ba-13 (reprise du wagon).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const APPELS = [["fuhrpark_schaden_melden", "select public.fuhrpark_schaden_melden(\x27{}\x27::jsonb)"], ["fuhrpark_schaden_genutzt", "select public.fuhrpark_schaden_genutzt(\x27{}\x27::jsonb, \x27x\x27, array[]::text[])"], ["app_state_fuhrpark_schaden_garde", "select public.app_state_fuhrpark_schaden_garde()"]];
let db;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

async function alsAnon(sql) {
  await db.exec("set role anon");
  try { await db.query(sql); return { ok: true, code: null }; }
  catch (e) { return { ok: false, code: e && e.code }; }
  finally { await db.exec("reset role"); }
}

describe("anon n'exécute aucune fonction de la migration", () => {
  it("la migration est bien jouée (les fonctions existent)", async () => {
    for (const [nom] of APPELS) {
      const r = await db.query("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [nom]);
      expect(r.rows[0].n, nom).toBeGreaterThan(0);
    }
  });
  for (const [nom, sql] of APPELS) it(`anon · ${nom} → 42501`, async () => {
    expect(await alsAnon(sql), nom).toEqual({ ok: false, code: "42501" });
  });
});
