// =============================================================================
// scripts/ext33-messung-m04-d01.mjs — MESURE EN LECTURE SEULE pour M04 et D01
// (Audit 26.10 ; Entscheid du Koordinator 28.10, #20 point 6)
// =============================================================================
// PGlite ne peut pas trancher M04 (PG 18 nu, décor Supabase simulé) ni D01
// (tables vides, pas de plans réels). Ce script prépare la mesure ; il est
// EXÉCUTÉ PAR LE DEPLOY-AGENT EN PHASE STAGING, pas par un lot.
//
//   D01-a  FK sans index couvrant, avec volume de la table fille
//          (reltuples, taille) — le candidat, pas encore la preuve ;
//   D01-b  EXPLAIN (sans ANALYZE, format JSON) de la recherche que fait la
//          vérification de FK quand le parent est supprimé ou change de clé
//          (`select 1 from fille where col = <clé>`) : le coût estimé du
//          chemin d'écriture, Seq Scan ou Index ;
//   D01-c  policies PERMISSIVES multiples par table / commande / rôle ;
//   M04    version du serveur, extensions, et le socle `profiles` (RLS,
//          policies, unicité email, attributs des colonnes).
//
// AUCUNE ÉCRITURE : chaque requête passe par `nurLesend` (SELECT ou EXPLAIN
// sans ANALYZE, une seule instruction). Que des catalogues : aucun contenu de
// table, aucune donnée personnelle. Un index ne se pose QUE pour un candidat
// au gain mesuré (Audit D01 : « pas de création de 297 index »).
//
// Usage :
//   node scripts/ext33-messung-m04-d01.mjs pglite    → base reconstruite (essai local du script)
//   node scripts/ext33-messung-m04-d01.mjs staging   → Staging, par l'API de management (SUPABASE_ACCESS_TOKEN)
// Pas de mode production. Sortie JSON sur stdout. Le jeton ne s'imprime jamais.
// =============================================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "./lib/migrations-bootstrap.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = path.join(ROOT, "supabase", "migrations");
const STAGING_REF = "sbiwnyrmfroabvnbjslj";   // le même que scripts/db-manifest.mjs
const EXPLAIN_MAX = 40;                        // les plus grosses tables filles d'abord

/** Garde-fou : une seule instruction, SELECT/WITH ou EXPLAIN sans ANALYZE. */
export function nurLesend(sql) {
  const s = String(sql).replace(/--[^\n]*/g, " ").trim().replace(/;\s*$/, "");
  if (s.includes(";")) throw new Error("nurLesend : une seule instruction");
  if (!/^(select|with|explain)\b/i.test(s)) throw new Error("nurLesend : SELECT, WITH ou EXPLAIN seulement");
  if (/^explain\b/i.test(s) && /\banalyze\b/i.test(s.slice(0, s.search(/\bselect\b/i) + 1 || s.length)))
    throw new Error("nurLesend : EXPLAIN ANALYZE exécuterait la requête");
  if (/^explain\b/i.test(s) && !/^explain\s*(\([^)]*\))?\s*select\b/i.test(s))
    throw new Error("nurLesend : EXPLAIN d'un SELECT seulement");
  if (/\b(insert|update|delete|merge|truncate|create|alter|drop|grant|revoke|vacuum|analyze|refresh|copy|call|do)\b/i
    .test(s.replace(/'[^']*'/g, "''").replace(/^explain\s*\([^)]*\)/i, "")))
    throw new Error("nurLesend : mot d'écriture refusé");
  return s;
}

export const FK_OHNE_INDEX_SQL = `
select c.conrelid::regclass::text as fille, c.confrelid::regclass::text as parent, c.conname as fk,
       (select array_agg(a.attname::text order by k.ord) from unnest(c.conkey) with ordinality k(att, ord)
          join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.att) as spalten,
       (select array_agg(format_type(a.atttypid, a.atttypmod) order by k.ord) from unnest(c.conkey) with ordinality k(att, ord)
          join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.att) as typen,
       greatest(cl.reltuples, 0)::bigint as zeilen_geschaetzt, pg_relation_size(c.conrelid) as bytes
  from pg_constraint c join pg_class cl on cl.oid = c.conrelid join pg_namespace n on n.oid = cl.relnamespace
 where c.contype = 'f' and n.nspname = 'public'
   and not exists (select 1 from pg_index i where i.indrelid = c.conrelid
                     and (i.indkey::int2[])[0:array_length(c.conkey, 1) - 1] @> c.conkey
                     and (i.indkey::int2[])[0:array_length(c.conkey, 1) - 1] <@ c.conkey)
 order by bytes desc, fille, fk`;

export const POLICIES_SQL = `
select tablename as tabelle, cmd, r.rolle, count(*)::int as anzahl, array_agg(policyname::text order by policyname) as policies
  from pg_policies p cross join lateral unnest(p.roles) r(rolle)
 where p.schemaname = 'public' and p.permissive = 'PERMISSIVE'
 group by tablename, cmd, r.rolle having count(*) > 1
 order by anzahl desc, tabelle, cmd, r.rolle`;

export const M04_SQL = `
select jsonb_build_object(
  'server_version', current_setting('server_version'),
  'extensions', (select coalesce(jsonb_agg(jsonb_build_object('name', extname, 'version', extversion) order by extname), '[]') from pg_extension),
  'profiles_rls', (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'profiles_policies', (select coalesce(jsonb_agg(jsonb_build_object('name', policyname, 'cmd', cmd, 'roles', roles, 'permissive', permissive) order by policyname), '[]')
                          from pg_policies where schemaname = 'public' and tablename = 'profiles'),
  'profiles_unique', (select coalesce(jsonb_agg(pg_get_indexdef(indexrelid) order by 1), '[]') from pg_index where indrelid = 'public.profiles'::regclass and indisunique),
  'profiles_spalten', (select coalesce(jsonb_agg(jsonb_build_object('spalte', attname, 'typ', format_type(atttypid, atttypmod), 'not_null', attnotnull, 'default', pg_get_expr(d.adbin, d.adrelid)) order by attnum), '[]')
                         from pg_attribute a left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
                        where a.attrelid = 'public.profiles'::regclass and a.attnum > 0 and not a.attisdropped)
) as m04`;

const ident = (q) => '"' + String(q).replace(/"/g, '""') + '"';
const tabelle = (t) => String(t).split(".").map(ident).join(".");

/** La recherche de la vérification de FK, en EXPLAIN sans ANALYZE. La clé est
 *  une sous-requête scalaire : le planificateur la traite en PARAMÈTRE, comme
 *  la vérification réelle (`… where col = $1`) ; sans ANALYZE, rien n'est lu.
 *  (Une constante NULL serait repliée en « Result » — plan sans valeur.) */
export function fkExplainSql(fk) {
  const bed = fk.spalten.map((s) => `${ident(s)} = (select ${ident(s)} from ${tabelle(fk.fille)} limit 1)`).join(" and ");
  return `explain (format json) select 1 from ${tabelle(fk.fille)} where ${bed}`;
}

async function messen(lesen) {
  const q = async (sql) => lesen(nurLesend(sql));
  const fks = (await q(FK_OHNE_INDEX_SQL)).map((r) => ({ ...r, zeilen_geschaetzt: Number(r.zeilen_geschaetzt), bytes: Number(r.bytes) }));
  const plaene = [];
  for (const fk of fks.slice(0, EXPLAIN_MAX)) {
    try {
      const r = await q(fkExplainSql(fk));
      const roh = r[0] && (r[0]["QUERY PLAN"] ?? Object.values(r[0])[0]);
      const plan = (typeof roh === "string" ? JSON.parse(roh) : roh)[0].Plan;
      plaene.push({ fk: fk.fk, fille: fk.fille, knoten: plan["Node Type"], kosten: plan["Total Cost"], zeilen_plan: plan["Plan Rows"] });
    } catch (e) { plaene.push({ fk: fk.fk, fille: fk.fille, fehler: String(e.message || e).split("\n")[0] }); }
  }
  const policies = await q(POLICIES_SQL);
  const m04 = (await q(M04_SQL))[0].m04;
  return { d01: { fk_ohne_index: fks.length, kandidaten: fks, rI_plaene: plaene, mehrfach_permissiv: policies }, m04 };
}

async function pgliteLesen() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(MIGRATIONS)) await db.exec(ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8")));
  return { lesen: async (sql) => (await db.query(sql)).rows, ende: () => db.close() };
}

async function apiLesen(ref) {
  const jeton = process.env.SUPABASE_ACCESS_TOKEN;
  if (!jeton) throw new Error("SUPABASE_ACCESS_TOKEN absent");
  return {
    lesen: async (sql) => {
      const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
        method: "POST", headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
        body: JSON.stringify({ query: sql, read_only: true }), signal: AbortSignal.timeout(120_000),
      });
      const t = await r.text();
      if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
      return JSON.parse(t);
    },
    ende: async () => {},
  };
}

async function main() {
  const modus = process.argv[2];
  if (modus !== "pglite" && modus !== "staging") {
    console.error("usage : node scripts/ext33-messung-m04-d01.mjs pglite|staging   (pas de production)");
    process.exit(2);
  }
  const quelle = modus === "pglite" ? await pgliteLesen() : await apiLesen(STAGING_REF);
  try {
    const m = await messen(quelle.lesen);
    console.log(JSON.stringify({ quelle: modus === "pglite" ? "pglite (supabase/migrations)" : `staging ${STAGING_REF}`, gemessen_am: new Date().toISOString(), ...m }, null, 1));
  } finally { await quelle.ende(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
