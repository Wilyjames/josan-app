// AUDIT-1111 Lohn · L28 (MAJEURE, porteur chef-serveur-2) — ANCIEN AUDIT GESAMT-K4 G43, ENCORE PRÉSENT en 32i :
// lohn_ma_uuid (supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:131) cherche par lower(name) sans
// regarder `aktiv` (tri :132-134 sur deleted_at seulement) ; aucune migration ne la redéfinit. Entre deux homonymes,
// la ligne de paie miroir (Freigabe, Lohnsätze) se rattache à la fiche partie. ATTENDU : la fiche active.
// PGlite local, fonction extraite telle quelle. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L28 .rouge · lohn_ma_uuid : la fiche active d'abord", () => {
  it("homonymes ausgetreten + aktiv → aktiv", async () => {
    const sql = readFileSync(new URL("../../../../../supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql", import.meta.url), "utf8");
    const db = new PGlite();
    await db.exec("create table public.mitarbeiter (id uuid primary key, source_key text, name text, aktiv boolean, deleted_at timestamptz);");
    await db.exec(/create or replace function public\.lohn_ma_uuid[\s\S]*?\$\$;/.exec(sql)[0]);
    await db.exec(`insert into public.mitarbeiter values ('00000000-0000-0000-0000-00000000000a','alt-1','Ma Test',false,null),('00000000-0000-0000-0000-00000000000b','neu-1','Ma Test',true,null);`);
    const r = await db.query("select public.lohn_ma_uuid('Ma Test') as id");
    expect(r.rows[0].id).toBe("00000000-0000-0000-0000-00000000000b");   // prod : …000a
    await db.close();
  });
});
