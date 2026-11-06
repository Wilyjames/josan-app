// ============================================================
//  HYGIÈNE BASE · « AUSSI » (1-schema-migrations.md constat 4) — UNE BASE
//  VIERGE SE RECONSTRUIT DANS L'ORDRE DES NOMS, SANS `VORHER`.
//  20260912160000 complète tankbeleg_zuordnungen, que 20260912180000 crée.
//  Le correctif est 20260912155000_t10_… (repris À L'OCTET de
//  origin/t10-lohn-miroir-migrationsordnung, b1213da9f) : il pose le type et
//  la table s'ils manquent, et ne fait rien ailleurs.
//   ① la chaîne ENTIÈRE, triée par nom (ce que fait `supabase db reset`), passe ;
//   ② 155000 rejoué deux fois ne change rien ;
//   ③ l'état final de tankbeleg_zuordnungen est celui de l'ordre des bancs
//     (`VORHER`) : beleg_id nullable, colonnes de 160000, RLS, policies.
//  Rouge sans 155000 : ① tombe sur 20260912160000.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const F155 = "20260912155000_t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn.sql";
const offen = [];
afterAll(async () => { for (const d of offen) await d.close(); });
async function welt(liste) {
  const db = new PGlite({ extensions: { pgcrypto } }); offen.push(db);
  await db.exec(DECOR);
  for (const f of liste) await spielen(db, f);
  return db;
}
const form = async (db) => ({
  spalten: (await db.query(`select column_name, is_nullable from information_schema.columns
    where table_schema = 'public' and table_name = 'tankbeleg_zuordnungen' order by column_name`)).rows,
  rls: (await db.query(`select relrowsecurity r from pg_class where oid = 'public.tankbeleg_zuordnungen'::regclass`)).rows[0].r,
  policies: (await db.query(`select polname from pg_policy where polrelid = 'public.tankbeleg_zuordnungen'::regclass order by 1`)).rows.map((z) => z.polname),
  indexe: (await db.query(`select indexname from pg_indexes where schemaname = 'public' and tablename = 'tankbeleg_zuordnungen' order by 1`)).rows.map((z) => z.indexname),
});

describe("ordre des migrations · reconstruction à neuf", () => {
  let wahr;
  it("① la chaîne triée par nom passe, 155000 compris", async () => {
    const sortiert = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
    expect(sortiert).toContain(F155);
    expect(sortiert.indexOf(F155)).toBeLessThan(sortiert.indexOf("20260912160000_ln_und_rechnungen_prozesstabellen.sql"));
    wahr = await welt(sortiert);
  }, 600000);

  it("② 155000 rejoué deux fois : rien ne change", async () => {
    const vorher = await form(wahr);
    await spielen(wahr, F155);
    await spielen(wahr, F155);
    expect(await form(wahr)).toEqual(vorher);
  });

  it("③ même table que l'ordre des bancs (VORHER)", async () => {
    const bank = await welt(migrationsListe());
    const a = await form(wahr); const b = await form(bank);
    expect(a).toEqual(b);
    expect(a.spalten.find((z) => z.column_name === "beleg_id").is_nullable).toBe("YES");
    expect(a.spalten.map((z) => z.column_name)).toEqual(expect.arrayContaining(["tankbeleg_id", "beleg_key"]));
    expect(a.rls).toBe(true);
    expect(a.policies.length).toBeGreaterThanOrEqual(2);
  }, 600000);
});
