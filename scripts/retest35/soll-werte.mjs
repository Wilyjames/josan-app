// RETEST 3.5 · Soll-Werte der SELECT-Prüfliste (PGlite, alle Migrationen ohne seed). node scripts/retest35/soll-werte.mjs
import fs from "node:fs"; import path from "node:path";
import { PGlite } from "@electric-sql/pglite"; import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";
const MIG=path.join(process.cwd(),"supabase","migrations");
const db=new PGlite({extensions:{pgcrypto}}); await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
for (const f of await migrationsReihenfolge(MIG)) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG,f),"utf8")));
const q=async s=>(await db.query(s)).rows;
console.log(JSON.stringify(await q(`select count(*)::int qm from public.role_permissions where rolle='qualitaetsmanagement'`)));
console.log(JSON.stringify(await q(`select count(*)::int n, md5(string_agg(rolle::text||'|'||permission, ',' order by rolle::text, permission)) h from public.role_permissions`)));
console.log(JSON.stringify(await q(`select count(*)::int n from public.rechte_katalog`)));
console.log(JSON.stringify(await q(`select count(*)::int n from public.verlauf_domaene_recht`)));
console.log(JSON.stringify(await q(`select string_agg(recht,',') r from public.rechte_katalog where recht='schreiben.stammdaten_import'`)));
console.log(JSON.stringify(await q(`select string_agg(domaene,',' order by domaene) d, count(*)::int n from public.kv_spiegel_quellen`)));
