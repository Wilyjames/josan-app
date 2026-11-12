// ============================================================
//  WORTLAUT 477 · L'AUDIT DES MIGRATIONS, LES DEUX MONDES, EN LECTURE SEULE.
//
//  « tu doisaussi untersuchen le systeme de notification...et les migration
//  si tout es ok sinon tu les verbessern et les optimise » (08.10.2026,
//  le propriétaire, CEO, à 4 h 34).
//
//  CE QUE CET OUTIL FAIT. Il prend la PHOTO du schéma de chaque monde
//  (tables, colonnes, index, politiques RLS, fonctions et leurs droits
//  d'exécution, triggers, grants, rôles, extensions, tâches cron,
//  publication realtime, matrice role_permissions) et la photo de
//  `app_state` (tailles par clé, âge, sauvegardes), puis il compare :
//  les deux mondes entre eux, et chaque monde contre le texte du dépôt
//  (un objet dont le nom n'apparaît dans AUCUN fichier de supabase/ est
//  un objet posé sans trace).
//
//  CE QU'IL NE FAIT JAMAIS. Il n'écrit dans aucune base : chaque requête
//  passe par `lire()`, qui REFUSE tout texte qui ne commence pas par
//  `select` ou `with` et tout texte qui porte un mot d'écriture. La
//  production est à le propriétaire (décision du 08.08) ; cet outil la regarde.
//
//  CE QU'IL NE GARDE PAS. Aucun contenu de `app_state.value`, aucun corps
//  de fonction, aucune commande cron (une commande cron peut porter une
//  clé) : seulement des noms, des tailles et des empreintes md5.
//
//  USAGE :
//    node scripts/v10/balayage/migrationen-477-audit.mjs
//      → écrit docs/AUTOPILOT/MIGRATION-477/photo-staging.json,
//        photo-production.json et vergleich.json, et imprime le résumé.
// ============================================================
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { sql } from "./sql-mondes.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const ZIEL = join(repo, "docs", "AUTOPILOT", "MIGRATION-477");

/** Une requête de lecture, et seulement de lecture. Le refus vient AVANT le réseau. */
export function nurLesen(q) {
  const t = String(q || "").trim().toLowerCase();
  if (!/^(select|with)\b/.test(t)) throw new Error("refus : une requete d'audit commence par select ou with");
  if (/\b(insert|update|delete|truncate|drop|alter|create|grant|revoke|comment|vacuum|reindex|cluster|copy|call|do)\s/.test(t.replace(/'(?:[^']|'')*'/g, "''")))
    throw new Error("refus : un mot d'ecriture dans une requete d'audit");
  return q;
}
const lire = (welt, q) => sql(welt, nurLesen(q));

const SYS = "('pg_catalog','information_schema','auth','storage','realtime','supabase_functions','supabase_migrations','extensions','graphql','graphql_public','vault','pgsodium','pgsodium_masks','net','cron','pgbouncer','pg_toast','_realtime','_analytics','tiger','topology')";

export const ABFRAGEN = {
  schemas: `select nspname as s from pg_namespace where nspname not in ${SYS} and nspname not like 'pg_%' order by 1`,
  tabellen: `select n.nspname||'.'||c.relname as k, c.relrowsecurity as rls, c.relforcerowsecurity as force_rls,
      coalesce(s.n_live_tup,0)::bigint as zeilen, pg_total_relation_size(c.oid)::bigint as bytes,
      coalesce(s.seq_scan,0)::bigint as seq_scan, coalesce(s.idx_scan,0)::bigint as idx_scan
    from pg_class c join pg_namespace n on n.oid=c.relnamespace left join pg_stat_user_tables s on s.relid=c.oid
    where c.relkind in ('r','p') and n.nspname not in ${SYS} and n.nspname not like 'pg_%' order by 1`,
  spalten: `select table_schema||'.'||table_name||'.'||column_name as k, data_type||case when is_nullable='NO' then ' not null' else '' end
      ||coalesce(' default '||column_default,'') as v
    from information_schema.columns where table_schema not in ${SYS} and table_schema not like 'pg_%' order by 1`,
  indexe: `select schemaname||'.'||indexname as k, indexdef as v from pg_indexes
    where schemaname not in ${SYS} and schemaname not like 'pg_%' order by 1`,
  index_nutzung: `select s.schemaname||'.'||s.indexrelname as k, s.idx_scan::bigint as scans, pg_relation_size(s.indexrelid)::bigint as bytes
    from pg_stat_user_indexes s where s.schemaname not in ${SYS} order by 1`,
  policies: `select schemaname||'.'||tablename||'.'||policyname as k,
      permissive||' '||cmd||' '||roles::text||' using('||coalesce(qual,'')||') check('||coalesce(with_check,'')||')' as v
    from pg_policies where schemaname not in ${SYS} order by 1`,
  funktionen: `select n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')' as k,
      p.prosecdef as secdef, coalesce(array_to_string(p.proconfig,' '),'') as config,
      md5(replace(pg_get_functiondef(p.oid), chr(13), '')) as md5,
      (p.proacl is null or exists (select 1 from aclexplode(p.proacl) a where a.grantee=0 and a.privilege_type='EXECUTE')) as exec_public,
      has_function_privilege('anon', p.oid, 'EXECUTE') as exec_anon,
      has_function_privilege('authenticated', p.oid, 'EXECUTE') as exec_auth,
      (pg_get_functiondef(p.oid) ~* '(authorize\\s*\\(|auth\\.uid\\s*\\(|auth\\.jwt\\s*\\(|auth\\.role\\s*\\(|current_setting\\s*\\(\\s*''request\\.jwt|session_user|current_user)') as prueft
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname not in ${SYS} and n.nspname not like 'pg_%' and p.prokind in ('f','p')
      and not exists (select 1 from pg_depend d where d.objid=p.oid and d.deptype='e') order by 1`,
  trigger: `select n.nspname||'.'||c.relname||'.'||t.tgname as k, t.tgenabled::text||' '||pn.nspname||'.'||p.proname as v
    from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace
    join pg_proc p on p.oid=t.tgfoid join pg_namespace pn on pn.oid=p.pronamespace
    where not t.tgisinternal and n.nspname not in ('pg_catalog','information_schema','realtime','supabase_functions','_realtime','net','cron','vault','pgsodium') order by 1`,
  grants: `select grantee||' '||table_schema||'.'||table_name||' '||privilege_type as k from information_schema.role_table_grants
    where grantee in ('anon','authenticated','PUBLIC') and table_schema not in ${SYS} order by 1`,
  rollen: `select rolname as k, (case when rolsuper then 'super ' else '' end)||(case when rolbypassrls then 'bypassrls ' else '' end)
      ||(case when rolcanlogin then 'login' else 'nologin' end) as v
    from pg_roles where rolname not like 'pg\\_%' order by 1`,
  extensionen: `select extname as k, extversion as v from pg_extension order by 1`,
  sichten: `select n.nspname||'.'||c.relname as k, c.relkind::text||' '||md5(replace(pg_get_viewdef(c.oid), chr(13), '')) as v
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where c.relkind in ('v','m') and n.nspname not in ${SYS} and n.nspname not like 'pg_%' order by 1`,
  typen: `select n.nspname||'.'||t.typname as k, coalesce((select string_agg(e.enumlabel, ',' order by e.enumsortorder) from pg_enum e where e.enumtypid=t.oid),'') as v
    from pg_type t join pg_namespace n on n.oid=t.typnamespace
    where t.typtype in ('e','d','c') and n.nspname not in ${SYS} and n.nspname not like 'pg_%'
      and not exists (select 1 from pg_class c where c.reltype=t.oid and c.relkind<>'c') order by 1`,
  cron: `select jobname as k, schedule||' '||md5(command)||' '||active::text as v from cron.job order by 1`,
  publikation: `select pubname||'.'||schemaname||'.'||tablename as k from pg_publication_tables order by 1`,
  rechte_matrix: `select coalesce(rolle::text,'')||' '||coalesce(permission::text,'') as k from public.role_permissions order by 1`,
  fk_ohne_index: `select c.conrelid::regclass::text||'.'||c.conname as k, pg_size_pretty(pg_total_relation_size(c.conrelid)) as v
    from pg_constraint c join pg_namespace n on n.oid=c.connamespace
    where c.contype='f' and n.nspname='public'
      and not exists (select 1 from pg_index i where i.indrelid=c.conrelid and (i.indkey::int2[])[0:array_length(c.conkey,1)-1] @> c.conkey::int2[]
                       and (i.indkey::int2[])[0:array_length(c.conkey,1)-1] <@ c.conkey::int2[]) order by 1`,
  registre: `select version as k, coalesce(name,'') as v from supabase_migrations.schema_migrations order by 1`,
};

export const APP_STATE = {
  gesamt: `select count(*)::int as zeilen, sum(pg_column_size(value))::bigint as value_bytes,
      pg_total_relation_size('public.app_state')::bigint as total_bytes, pg_relation_size('public.app_state')::bigint as heap_bytes,
      (select n_dead_tup from pg_stat_user_tables where relid='public.app_state'::regclass)::bigint as dead,
      (select n_tup_upd from pg_stat_user_tables where relid='public.app_state'::regclass)::bigint as updates,
      (select coalesce(last_autovacuum,last_vacuum)::text from pg_stat_user_tables where relid='public.app_state'::regclass) as vacuum,
      (select seq_scan from pg_stat_user_tables where relid='public.app_state'::regclass)::bigint as seq_scan,
      (select idx_scan from pg_stat_user_tables where relid='public.app_state'::regclass)::bigint as idx_scan,
      min(updated_at)::text as aelteste, max(updated_at)::text as juengste from public.app_state`,
  familien: `select case when key like 'backup:%' then 'backup:*' when key like 'plan:week:%' then 'plan:week:*'
        when key like 'state:%' then 'state:*' when key like 'app:%' then 'app:*' else split_part(key,':',1)||':*' end as familie,
      count(*)::int as zeilen, sum(pg_column_size(value))::bigint as bytes, sum(length(value))::bigint as zeichen,
      min(updated_at)::text as aelteste, max(updated_at)::text as juengste
    from public.app_state group by 1 order by bytes desc`,
  groesste: `select key, pg_column_size(value)::bigint as bytes, length(value)::bigint as zeichen, version, updated_at::text as updated_at
    from public.app_state order by pg_column_size(value) desc limit 25`,
  alter: `select case when updated_at > now()-interval '1 day' then 'a <1 j' when updated_at > now()-interval '7 days' then 'b 1-7 j'
        when updated_at > now()-interval '30 days' then 'c 7-30 j' else 'd >30 j' end as alter, count(*)::int as zeilen,
      sum(pg_column_size(value))::bigint as bytes from public.app_state group by 1 order by 1`,
  backups: `select count(*)::int as zeilen, sum(pg_column_size(value))::bigint as bytes, min(updated_at)::text as aelteste, max(updated_at)::text as juengste,
      count(*) filter (where updated_at < now()-interval '30 days')::int as aelter_30j,
      sum(pg_column_size(value)) filter (where updated_at < now()-interval '30 days')::bigint as bytes_aelter_30j
    from public.app_state where key like 'backup:%'`,
  wachsende: `select key, pg_column_size(value)::bigint as bytes, length(value)::bigint as zeichen, version, updated_at::text as updated_at,
      case when value ~ '^\\s*\\[' then jsonb_array_length(value::jsonb) else null end as elemente
    from public.app_state where key in ('state:eventlog','state:notifv2','state:notifications','state:verlauf','state:audit','state:chat','state:presence')
       or key ~ '(log|verlauf|journal|notif|audit|history|historie)' order by bytes desc limit 30`,
};

const STATEMENTS = `select calls::bigint as calls, round(mean_exec_time::numeric,2) as mean_ms, round(total_exec_time::numeric,0) as total_ms,
    rows::bigint as rows, left(regexp_replace(query,'\\s+',' ','g'),160) as query
  from extensions.pg_stat_statements where query ilike '%app_state%' and query not ilike '%pg_stat_statements%'
  order by total_exec_time desc limit 12`;

async function photo(welt) {
  const out = { welt, gelesen_am: new Date().toISOString(), schema: {}, app_state: {}, statements: null, fehler: {} };
  for (const [name, q] of Object.entries(ABFRAGEN)) {
    try { out.schema[name] = await lire(welt, q); }
    catch (e) { out.fehler[name] = String(e.message || e).slice(0, 300); }
  }
  for (const [name, q] of Object.entries(APP_STATE)) {
    try { out.app_state[name] = await lire(welt, q); }
    catch (e) { out.fehler["app_state." + name] = String(e.message || e).slice(0, 300); }
  }
  try { out.statements = await lire(welt, STATEMENTS); }
  catch (e) { out.fehler.statements = String(e.message || e).slice(0, 300); }
  return out;
}

/** La clé de comparaison d'une ligne et sa valeur (sans les compteurs qui vivent). */
const VERGLEICH_FELDER = {
  tabellen: (r) => `rls=${r.rls} force=${r.force_rls}`,
  funktionen: (r) => `secdef=${r.secdef} config=${r.config} md5=${r.md5} public=${r.exec_public} anon=${r.exec_anon} auth=${r.exec_auth}`,
};
export function karte(name, rows) {
  const m = new Map();
  for (const r of rows || []) m.set(String(r.k), VERGLEICH_FELDER[name] ? VERGLEICH_FELDER[name](r) : String(r.v ?? ""));
  return m;
}

/** Deux photos d'un même genre d'objet : ce qui n'est que d'un côté, et ce qui diffère. */
export function vergleiche(a, b) {
  const nurA = [], nurB = [], anders = [];
  for (const [k, v] of a) { if (!b.has(k)) nurA.push(k); else if (b.get(k) !== v) anders.push(k); }
  for (const k of b.keys()) if (!a.has(k)) nurB.push(k);
  return { nurA, nurB, anders };
}

/** Le texte de tout ce que le dépôt sait poser : migrations, nur-staging, seed, fonctions. */
export function depotText() {
  const teile = [];
  for (const d of ["migrations", "nur-staging"]) {
    const p = join(repo, "supabase", d);
    if (!existsSync(p)) continue;
    for (const f of readdirSync(p).filter((x) => x.endsWith(".sql"))) teile.push(readFileSync(join(p, f), "utf8"));
  }
  return teile.join("\n").toLowerCase();
}

/** Le nom propre d'un objet (dernier segment, sans arguments), cherché dans le texte du dépôt. */
export function ohneSpur(keys, text) {
  return keys.filter((k) => {
    const nom = String(k).replace(/\(.*$/, "").split(".").pop().toLowerCase();
    return nom && !text.includes(nom);
  });
}

async function main() {
  mkdirSync(ZIEL, { recursive: true });
  const fotos = {};
  for (const w of ["staging", "production"]) {
    fotos[w] = await photo(w);
    writeFileSync(join(ZIEL, `photo-${w}.json`), JSON.stringify(fotos[w], null, 1));
    console.log(`${w} : ${Object.keys(fotos[w].fehler).length} lecture(s) en echec ${JSON.stringify(fotos[w].fehler)}`);
  }
  const text = depotText();
  const vergleich = { gelesen_am: new Date().toISOString(), zwischen_den_welten: {}, ohne_spur_im_depot: {}, zaehler: {} };
  for (const name of Object.keys(ABFRAGEN)) {
    if (["index_nutzung", "fk_ohne_index"].includes(name)) continue;
    const s = karte(name, fotos.staging.schema[name]), p = karte(name, fotos.production.schema[name]);
    vergleich.zaehler[name] = { staging: s.size, production: p.size };
    const v = vergleiche(s, p);
    vergleich.zwischen_den_welten[name] = { nur_staging: v.nurA, nur_production: v.nurB, verschieden: v.anders };
  }
  for (const w of ["staging", "production"]) {
    const sp = {};
    for (const name of ["tabellen", "funktionen", "indexe", "policies", "trigger", "sichten", "typen", "cron"]) {
      const keys = (fotos[w].schema[name] || []).map((r) => String(r.k));
      sp[name] = ohneSpur(keys, text);
    }
    vergleich.ohne_spur_im_depot[w] = sp;
  }
  writeFileSync(join(ZIEL, "vergleich.json"), JSON.stringify(vergleich, null, 1));
  for (const [name, z] of Object.entries(vergleich.zaehler)) {
    const d = vergleich.zwischen_den_welten[name];
    console.log(`${name.padEnd(14)} staging ${String(z.staging).padStart(5)} · production ${String(z.production).padStart(5)} · nur S ${d.nur_staging.length} · nur P ${d.nur_production.length} · verschieden ${d.verschieden.length}`);
  }
  for (const w of ["staging", "production"]) {
    const sp = vergleich.ohne_spur_im_depot[w];
    console.log(`${w} ohne Spur im Depot : ` + Object.entries(sp).map(([k, l]) => `${k} ${l.length}`).join(" · "));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
