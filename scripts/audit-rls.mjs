// ============================================================
//  AUDIT RLS — 12.09.2026
//
//  Monte un vrai PostgreSQL en mémoire (PGlite), applique TOUTES les
//  migrations du dépôt, puis interroge le catalogue :
//
//   1. quelles tables de `public` n'ont PAS `row level security` ;
//   2. pour celles qui l'ont, combien de policies les couvrent, et
//      lesquelles sont écrites `using (true)` ;
//   3. quelles fonctions sont `security definer` sans `search_path` figé.
//
//  POURQUOI CE QUE MESURE CE BANC COMPTE. Le banc du projet le dit
//  lui-même (scripts/db-test.mjs) : « en production, authenticated et anon
//  tiennent leurs GRANT du provisionnement Supabase, pas des migrations ».
//  Une table sans RLS n'est donc PAS protégée par l'absence de grant : elle
//  est ouverte en lecture ET en écriture à tout compte connecté.
// ============================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "./lib/migrations-bootstrap.mjs";

// AUD-BACK-G6-035 (04.11.2026) : le dépôt depuis l'emplacement du script (avant :
// « C:/Users/wilfr/josan-app » écrit en dur — le script ne tournait nulle part
// ailleurs). Et la procédure officielle (décor Supabase, ordre VORHER, pg_cron/
// pg_net retirés), comme db-test / db-apply / db-manifest : sans elle, des
// dizaines de migrations tombaient et l'audit mesurait une base incomplète.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = path.join(ROOT, "supabase", "migrations");

const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(SUPABASE_DEKOR);
await db.exec(SUPABASE_STANDARDRECHTE);
let echecs = 0;

const fichiers = await migrationsReihenfolge(MIGRATIONS);
for (const f of fichiers) {
  try {
    await db.exec(ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8")));
  } catch (e) {
    echecs++;
    console.error(`  x ${f} : ${String(e.message || e).split("\n")[0]}`);
  }
}
console.log(`Migrations appliquees : ${fichiers.length - echecs}/${fichiers.length}\n`);

// ---------------------------------------------------------------------------
//  1) Tables sans RLS
// ---------------------------------------------------------------------------
const tables = await db.query(`
  select c.relname as tabelle, c.relrowsecurity as rls, c.relforcerowsecurity as force,
         (select count(*) from pg_policy p where p.polrelid = c.oid) as policies
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r'
  order by c.relrowsecurity asc, c.relname asc
`);

const sansRls = tables.rows.filter((t) => !t.rls);
const avecRlsSansPolicy = tables.rows.filter((t) => t.rls && Number(t.policies) === 0);

console.log(`=== TABLES : ${tables.rows.length} ===`);
console.log(`  avec RLS ............ ${tables.rows.length - sansRls.length}`);
console.log(`  SANS RLS ............ ${sansRls.length}`);
console.log(`  RLS mais 0 policy ... ${avecRlsSansPolicy.length}  (ferme tout : sur, mais a verifier)\n`);

if (sansRls.length) {
  console.log("=== SANS RLS (ouvert a tout compte connecte en production) ===");
  for (const t of sansRls) console.log(`  ! ${t.tabelle}  (policies ecrites : ${t.policies})`);
  console.log("");
}
if (avecRlsSansPolicy.length) {
  console.log("=== RLS ACTIVE MAIS AUCUNE POLICY (deny-all) ===");
  for (const t of avecRlsSansPolicy) console.log(`  . ${t.tabelle}`);
  console.log("");
}

// ---------------------------------------------------------------------------
//  2) Policies permissives : using (true) / with check (true)
// ---------------------------------------------------------------------------
const pol = await db.query(`
  select c.relname as tabelle, p.polname as nom,
         case p.polcmd when 'r' then 'SELECT' when 'a' then 'INSERT'
                       when 'w' then 'UPDATE' when 'd' then 'DELETE' else 'ALL' end as verbe,
         pg_get_expr(p.polqual, p.polrelid) as using_ausdruck,
         pg_get_expr(p.polwithcheck, p.polrelid) as check_ausdruck,
         (select array_agg(r.rolname) from pg_roles r where r.oid = any(p.polroles)) as rollen
  from pg_policy p join pg_class c on c.oid = p.polrelid
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
  order by c.relname, p.polname
`);

const ouvertes = pol.rows.filter((p) => {
  const u = (p.using_ausdruck || "").trim().toLowerCase();
  const w = (p.check_ausdruck || "").trim().toLowerCase();
  return u === "true" || w === "true";
});

console.log(`=== POLICIES : ${pol.rows.length} au total, ${ouvertes.length} ecrites "true" ===`);
for (const p of ouvertes) {
  const r = (p.rollen || []).join(",");
  console.log(`  ! ${p.tabelle}.${p.nom}  ${p.verbe}  roles=${r}  using=${p.using_ausdruck}  check=${p.check_ausdruck}`);
}
console.log("");

// ---------------------------------------------------------------------------
//  3) Fonctions security definer sans search_path fige
// ---------------------------------------------------------------------------
const fn = await db.query(`
  select p.proname as nom, p.prosecdef as definer,
         array_to_string(p.proconfig, ' ') as config
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef
  order by p.proname
`);
const sansChemin = fn.rows.filter((f) => !(f.config || "").includes("search_path"));
console.log(`=== FONCTIONS security definer : ${fn.rows.length}, dont ${sansChemin.length} SANS search_path fige ===`);
for (const f of sansChemin) console.log(`  ! ${f.nom}`);

process.exit(0);
