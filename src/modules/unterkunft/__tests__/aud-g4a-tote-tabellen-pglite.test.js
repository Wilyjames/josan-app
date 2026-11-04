// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — AUD-D12-008, banc PGlite.
//  Les tables relationnelles des modules Unterkunft / Fahrgemeinschaft /
//  Projekte / Statistik ne sont alimentées par aucun chemin et divergent du
//  KV (staging : unterkunft_vertraege 0 vs 11, fahrgemeinschaften 3 vs 50…).
//  La migration les NOMME obsolètes (COMMENT) — sans supprimer une ligne et
//  SANS toucher un droit (consigne de la nuit) ; le REVOKE, décidé par le
//  propriétaire (Q7, 04.11), est la migration additive 20261104100000
//  (banc src/__tests__/audit-entscheid-20261104/q7-q14d-tote-tabellen-pglite.test.js).
//  RIEN N'EST RECOPIÉ : le SQL est lu dans supabase/migrations/.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";

const MIG = path.resolve(process.cwd(), "supabase", "migrations",
  "20261104060000_audit_g4a_relationale_kopien_obsolet.sql");
const SQL = fs.readFileSync(MIG, "utf8");

let db;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create table public.unterkunft_vertraege (id text primary key, betrag numeric);
    create table public.fahrgemeinschaften (id text primary key);
    create table public.kosten_zuordnungen (id text primary key);
    create view public.stats_rentabilitaet_baustelle as select 1 as x;
    insert into public.unterkunft_vertraege values ('AUDIT-v1', 98);
    insert into public.fahrgemeinschaften values ('AUDIT-f1');
    grant select, insert, update on public.unterkunft_vertraege to authenticated;
    grant select, insert, update, delete on public.fahrgemeinschaften to authenticated, anon;
    grant select on public.kosten_zuordnungen to authenticated;
    grant select on public.stats_rentabilitaet_baustelle to authenticated;
  `);
}, 120000);
afterAll(async () => { if (db) await db.close(); });

const darf = async (rolle, tabelle, recht = "select") => (await db.query(
  "select has_table_privilege($1, $2, $3) as ok", [rolle, "public." + tabelle, recht])).rows[0].ok;

describe("AUD-D12-008 · les copies mortes, nommées (aucun droit touché)", () => {
  it("le texte : additif — aucun drop, aucun delete, aucun truncate", () => {
    expect(SQL).not.toMatch(/\bdrop\s+(table|view|column)\b/i);
    expect(SQL).not.toMatch(/\bdelete\s+from\b/i);
    expect(SQL).not.toMatch(/\btruncate\b/i);
    expect(SQL).toMatch(/ROLLBACK/);
    expect(SQL, "aucun droit modifié").not.toMatch(/^\s*[^-\s].*\b(revoke|grant)\b/im);
  });

  it("appliquée DEUX fois sans lever ; les tables absentes sont sautées", async () => {
    await db.exec(SQL);
    await db.exec(SQL);
  });

  it("les droits restent ceux d'avant ; les lignes restent", async () => {
    for (const t of ["unterkunft_vertraege", "fahrgemeinschaften", "kosten_zuordnungen", "stats_rentabilitaet_baustelle"])
      expect(await darf("authenticated", t), t).toBe(true);
    expect(await darf("anon", "fahrgemeinschaften")).toBe(true);
    expect(await darf("authenticated", "fahrgemeinschaften", "insert")).toBe(true);
    expect((await db.query("select count(*)::int as n from public.unterkunft_vertraege")).rows[0].n).toBe(1);
    expect((await db.query("select count(*)::int as n from public.fahrgemeinschaften")).rows[0].n).toBe(1);
  });

  it("chaque objet dit qu'il est obsolète et où est la vérité", async () => {
    const c = (await db.query("select obj_description('public.unterkunft_vertraege'::regclass, 'pg_class') as c")).rows[0].c;
    expect(c).toMatch(/^OBSOLET \(AUD-D12-008, 04\.11\.2026\).*Wahrheit: state:unterkunft_vertraege$/);
    const v = (await db.query("select obj_description('public.stats_rentabilitaet_baustelle'::regclass, 'pg_class') as c")).rows[0].c;
    expect(v).toMatch(/^OBSOLET/);
  });
});
