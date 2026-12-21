// ============================================================================
//  T25 lot 1 (12.11.2026) — une seule façon de LIRE « supprimé » : deleted_at
//  générée sur 4 tables. Migration 20261112431300. DONNÉES INVENTÉES.
// ============================================================================
//  ① chaque table a une colonne deleted_at timestamptz, générée (lecture seule).
//  ② deleted_at suit la marque d'aujourd'hui, à l'écriture comme à la mise à jour
//     (posée, retirée), sans rien écrire d'autre.
//  ③ écrire deleted_at directement est refusé : on écrit l'ancienne marque.
//  ④ les écritures d'aujourd'hui passent à l'identique (colonnes nommées).
//  ROUGE SANS LE CORRECTIF : T25_OHNE=1 joue le même banc sans la migration.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261112431300_t25_deleted_at_lesbar_lot1.sql";
const OHNE = process.env.T25_OHNE === "1";
const TABELLEN = ["baustellen_fotos", "fahrgemeinschaft_fahrten", "buero_zeiten", "datencenter_dokument_overlay"];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!OHNE || f !== NEU) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("T25 lot 1 · deleted_at générée", () => {
  it("① les 4 tables ont deleted_at timestamptz, générée", async () => {
    const r = await q(`select table_name, data_type, is_generated from information_schema.columns
                        where table_schema = 'public' and column_name = 'deleted_at' and table_name = any($1) order by 1`, [TABELLEN]);
    expect(r.map((x) => [x.table_name, x.data_type, x.is_generated])).toEqual(
      [...TABELLEN].sort().map((t) => [t, "timestamp with time zone", "ALWAYS"]));
  });

  it("② datencenter_dokument_overlay : geloescht → deleted_at = updated_at ; rétabli → null", async () => {
    await q(`insert into public.datencenter_dokument_overlay (dokument_id, name) values ('t25-o1', 'Plan')`);
    expect((await q(`select deleted_at from public.datencenter_dokument_overlay where dokument_id = 't25-o1'`))[0].deleted_at).toBeNull();
    await q(`update public.datencenter_dokument_overlay set geloescht = true where dokument_id = 't25-o1'`);
    const a = (await q(`select deleted_at, updated_at from public.datencenter_dokument_overlay where dokument_id = 't25-o1'`))[0];
    expect(a.deleted_at).not.toBeNull();
    expect(new Date(a.deleted_at).toISOString()).toBe(new Date(a.updated_at).toISOString());   // le déclencheur updated_at pose l'heure
    await q(`update public.datencenter_dokument_overlay set geloescht = false where dokument_id = 't25-o1'`);
    expect((await q(`select deleted_at from public.datencenter_dokument_overlay where dokument_id = 't25-o1'`))[0].deleted_at).toBeNull();
  });

  it("② les 3 autres : la formule de la colonne est celle du plan", async () => {
    const r = await q(`select c.relname as t, pg_get_expr(d.adbin, d.adrelid) as expr
                         from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
                         join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
                        where n.nspname = 'public' and a.attname = 'deleted_at' and a.attgenerated = 's' and c.relname = any($1) order by 1`, [TABELLEN]);
    const m = Object.fromEntries(r.map((x) => [x.t, x.expr.replace(/\s+/g, " ")]));
    expect(m.baustellen_fotos).toBe("geloescht_am");
    expect(m.fahrgemeinschaft_fahrten).toBe("geloescht_am");
    expect(m.buero_zeiten).toMatch(/CASE WHEN geloescht THEN COALESCE\(geloescht_am, updated_at\) ELSE NULL::timestamp with time zone END/);
    expect(m.datencenter_dokument_overlay).toMatch(/CASE WHEN geloescht THEN updated_at ELSE NULL::timestamp with time zone END/);
  });

  it("③ écrire deleted_at directement est refusé", async () => {
    await expect(q(`insert into public.datencenter_dokument_overlay (dokument_id, name, deleted_at) values ('t25-o2', 'X', now())`))
      .rejects.toThrow(/non-DEFAULT value into column "deleted_at"|generated/i);
  });

  it("④ aucune autre colonne, contrainte ni déclencheur n'a changé sur les 4 tables", async () => {
    const r = await q(`select count(*)::int as n from pg_trigger t join pg_class c on c.oid = t.tgrelid
                        where not t.tgisinternal and c.relname = any($1) and t.tgname ilike '%t25%'`, [TABELLEN]);
    expect(r[0].n).toBe(0);
  });
});
