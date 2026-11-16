// ============================================================
//  A.mig · 14.11.2026 — 20261113433160 : job horaire des orphelins A2'.
//  PGlite n'a pas pg_cron : la migration se rejoue (NOTICE) ; on joue ICI la requête du job, lue dans le fichier.
//   ① sous AUS (clé absente) : la requête du job ne rend AUCUNE ligne et n'appelle pas le calcul (aucune marque) ;
//   ② sous « ein » : elle appelle le calcul — l'orphelin de plus d'1 h est marqué, le fichier référencé ne l'est pas ;
//   ③ le job n'ouvre aucun droit : aucune fonction neuve, app_state_datei_waisen_berechnen reste service_role seul.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113433160_waisen_berechnen_stuendlich.sql";
const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const JOB = sql.match(/\$job\$([\s\S]*?)\$job\$/)[1];
let db;

async function schalter(an) {
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'app_state.datei_waise_eng') || excluded.value",
    [JSON.stringify(an ? { "app_state.datei_waise_eng": "ein" } : {})]);
}
const marken = async () => (await db.query("select count(*)::int n from public.app_state_datei_waise")).rows[0].n;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version, updated_at) values ('file:t40-waise', '\"x\"'::jsonb, 1, now() - interval '3 hours'), ('file:t40-lebt', '\"y\"'::jsonb, 1, now() - interval '3 hours') on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at");
  await db.query("insert into public.app_state (key, value, version) values ('state:t40-ref', '{\"datei\": \"t40-lebt\"}'::jsonb, 1) on conflict (key) do update set value = excluded.value");
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => db?.close());

describe("433160 · job horaire des orphelins", () => {
  it("la migration est dans la liste et se rejoue sans pg_cron", async () => {
    expect(migrationsListe().some((f) => f.endsWith(DATEI))).toBe(true);
    await spielen(db, migrationsListe().find((f) => f.endsWith(DATEI)));
  });
  it("① AUS : la requête du job ne fait rien", async () => {
    await schalter(false);
    const vor = await marken();
    expect((await db.query(JOB)).rows).toEqual([]);
    expect(await marken()).toBe(vor);
  });
  it("② ein : la requête du job calcule ; l'orphelin est marqué, le fichier référencé ne l'est pas", async () => {
    await schalter(true);
    const r = (await db.query(JOB)).rows;
    expect(r.length).toBe(1);
    const ids = (await db.query("select * from public.app_state_datei_waise")).rows.map((x) => JSON.stringify(x));
    expect(ids.some((x) => x.includes("t40-waise"))).toBe(true);
    expect(ids.some((x) => x.includes("t40-lebt"))).toBe(false);
    await schalter(false);
  });
  it("③ aucun droit ouvert : le calcul reste service_role seul", async () => {
    const r = (await db.query(`select r, has_function_privilege(r, 'public.app_state_datei_waisen_berechnen()', 'EXECUTE') x
      from unnest(array['anon','authenticated','service_role']) r order by 1`)).rows.map((x) => [x.r, x.x]);
    expect(r).toEqual([["anon", false], ["authenticated", false], ["service_role", true]]);
    expect(sql).not.toMatch(/create\s+(or\s+replace\s+)?function/i);
  });
});
