// BOUCHON DU RELECTEUR (jetable) : « le monde » = PGlite migrée ; chaque requête dans BEGIN READ ONLY.
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../../../src/__tests__/bugs947/l15/_pglite-dekor.js";
let db;
export async function sql(welt, q) {
  if (!db) {
    db = new PGlite({ extensions: { pgcrypto } }); await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    await db.exec("create schema if not exists supabase_migrations; create table if not exists supabase_migrations.schema_migrations (version text primary key, name text)");
    await db.exec("insert into supabase_migrations.schema_migrations (version) values ('20261106120000'),('20261106120100'),('20261106120200'),('20261106120300'),('20261106120400'),('20261106120500') on conflict do nothing");
    await db.exec("insert into public.app_state (key, value, version) values ('state:notifv2', '[{\"id\":\"x\",\"typ\":\"nachricht\"}]', 1) on conflict (key) do nothing");
    await db.exec("create table if not exists public.rv_schreibzaehler (n int); insert into public.rv_schreibzaehler values (0)");
  }
  await db.exec("begin transaction read only");
  try { return (await db.query(q)).rows; } finally { await db.exec("rollback"); }
}
