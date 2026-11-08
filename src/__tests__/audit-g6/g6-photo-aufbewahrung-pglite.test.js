// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-031 — la photo A des tables a une durée de
//  conservation (supabase/nur-staging/20261104030800_be_schluss_photo_aufbewahrung.sql).
//   ① photo récente : rien n'est supprimé ;
//   ② photo de plus de 6 mois : les copies tombent, le registre est vide, le
//     schéma vide existe encore (photo_nehmen peut reprendre), une ligne de
//     journal sans donnée personnelle ; ③ le job cron mensuel existe.
//  Registre : les DDL de supabase/nur-staging/20260924150000 (kopf, tabellen),
//  lus dans le fichier. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const NUR_STAGING = path.join(process.cwd(), "supabase", "nur-staging");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const photo = fs.readFileSync(path.join(NUR_STAGING, "20260924150000_be_schluss_photo_der_tabellen.sql"), "utf8");
  const ddl = photo.slice(photo.indexOf("create schema if not exists be_schluss_photo;"), photo.indexOf("alter table be_schluss_photo.kopf enable"));
  await db.exec(ddl.replace(/drop function if exists [^;]*;/g, ""));
  await db.exec(fs.readFileSync(path.join(NUR_STAGING, "20261104030800_be_schluss_photo_aufbewahrung.sql"), "utf8"));
  await q(`create table be_schluss_photo_kopie.mitarbeiter as select 'Probe Kopie'::text name`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const kopf = (am) => q(`insert into be_schluss_photo.kopf (id, genommen_am, status, tabellen, zeilen, empreinte)
  values (gen_random_uuid(), $1, 'genommen', 1, 1, 'x') on conflict (einzige) do update set genommen_am = excluded.genommen_am`, [am]);

describe("AUD-BACK-G6-031 · Aufbewahrung der Photo", () => {
  it("① récente : rien", async () => {
    await kopf(new Date().toISOString());
    expect((await q(`select be_schluss_photo.aufbewahrung_purgen() r`))[0].r.geloescht).toBe(0);
    expect((await q(`select count(*)::int n from pg_tables where schemaname = 'be_schluss_photo_kopie'`))[0].n).toBe(1);
  });
  it("② plus de 6 mois : copies et registre vidés, schéma vide présent, journal", async () => {
    await kopf("2026-03-01T00:00:00Z");
    expect((await q(`select be_schluss_photo.aufbewahrung_purgen() r`))[0].r.geloescht).toBe(1);
    expect((await q(`select count(*)::int n from pg_tables where schemaname = 'be_schluss_photo_kopie'`))[0].n).toBe(0);
    expect((await q(`select count(*)::int n from pg_namespace where nspname = 'be_schluss_photo_kopie'`))[0].n).toBe(1);
    expect((await q(`select count(*)::int n from be_schluss_photo.kopf`))[0].n).toBe(0);
    const j = await q(`select payload from public.event_log where typ = 'sicherheit.photo_abgelaufen'`);
    expect(j).toHaveLength(1);
    expect(JSON.stringify(j)).not.toMatch(/Probe Kopie/);
  });
  it("③ le job mensuel", async () => {
    expect((await q(`select schedule from cron.job where jobname = 'g6-photo-aufbewahrung'`))[0].schedule).toBe("41 3 3 * *");
  });
});
