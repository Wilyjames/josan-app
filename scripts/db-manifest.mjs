// =============================================================================
// scripts/db-manifest.mjs — le MANIFESTE du schéma public et de ses droits
// effectifs (M01/M02/M04, audit Welle 2, 26.10.2026)
// =============================================================================
// Une seule requête de catalogue, jouée à l'identique sur deux bases :
//   · la base RECONSTRUITE depuis supabase/migrations dans PGlite (procédure
//     officielle scripts/lib/migrations-bootstrap.mjs, avec les droits par
//     défaut de Supabase) ;
//   · une base RÉELLE (Staging), par l'API de management, en lecture seule.
// Le manifeste nomme tables, colonnes, RLS, policies (expressions), vues,
// index, triggers, enums, GRANTs par rôle (anon / authenticated / service_role
// / PUBLIC) et, pour chaque fonction de public, sa signature, SECURITY
// DEFINER, search_path, le droit EXECUTE par rôle et l'empreinte de son corps.
//
// Usage :
//   node scripts/db-manifest.mjs pglite                 → manifeste reconstruit (stdout)
//   node scripts/db-manifest.mjs produktion --schreiben → supabase/baseline/manifest-produktion.json
//   node scripts/db-manifest.mjs staging                → manifeste Staging (stdout, lecture)
//   node scripts/db-manifest.mjs vergleich              → PGlite vs supabase/baseline/manifest-produktion.json
//   node scripts/db-manifest.mjs vergleich --live       → PGlite vs Production lue à l'instant
//
// vergleich sort 0 si les deux manifestes sont égaux (aux écarts ACCEPTÉS de
// supabase/baseline/manifest-abweichungen.json près, chacun avec sa raison),
// 1 sinon, 2 si une base n'a pas pu être lue. Une régression du genre A01 (un
// EXECUTE rouvert, une policy changée à la console, une migration qui ne
// reconstruit plus) y apparaît comme une ligne nommée.
//
// Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais. Toutes les requêtes sont
// des SELECT de catalogue : l'outil n'écrit dans aucune base.
// =============================================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "./lib/migrations-bootstrap.mjs"; import { betriebsakteVor } from "./lib/betriebsakte.mjs";   // C17 : les actes d'exploitation de la prod (rekonstruktionPruefen seulement)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = path.join(ROOT, "supabase", "migrations");
// Référence = la PRODUCTION (décision du Inhaber, 26.10.2026) : « ce qui est
// appliqué à la prod s'applique au staging ». Lecture seule, catalogue.
export const BASELINE = path.join(ROOT, "supabase", "baseline", "manifest-produktion.json");
export const PRODUKTION_REF = "uvtruhrykxkvjutbzkup";
export const ABWEICHUNGEN = path.join(ROOT, "supabase", "baseline", "manifest-abweichungen.json");
const STAGING_REF = "sbiwnyrmfroabvnbjslj";

const ROLLEN = "array['anon','authenticated','service_role']";

// Chaque section rend des lignes (k, v) ; v est du texte (comparé tel quel).
export const MANIFEST_SQL = `
with rel as (
  select c.oid, c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.reloptions
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','p','v','m') and not c.relispartition
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')
), fn as (
  select p.oid, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig, p.prosecdef,
         p.proconfig, p.prosrc, p.prokind
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
), privs(p) as (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'))
select 'tabelle'::text as s, relname::text as k,
       relkind::text || ' rls=' || relrowsecurity || ' force=' || relforcerowsecurity
       || ' opt=' || coalesce((select string_agg(o, ',' order by o) from unnest(reloptions) o), '') as v
  from rel
union all
select 'spalte', r.relname || '.' || a.attname,
       format_type(a.atttypid, a.atttypmod) || case when a.attnotnull then ' not null' else '' end
  from rel r join pg_attribute a on a.attrelid = r.oid where a.attnum > 0 and not a.attisdropped
union all
select 'recht', r.relname || ' ' || rol,
       coalesce((select string_agg(p, ',' order by p) from privs where has_table_privilege(rol, r.oid, p)), '-')
  from rel r cross join unnest(${ROLLEN}) rol
union all
select 'spaltenrecht', r.relname || '.' || a.attname || ' ' || pg_get_userbyid(x.grantee),
       string_agg(x.privilege_type, ',' order by x.privilege_type)
  from rel r join pg_attribute a on a.attrelid = r.oid and a.attacl is not null
  cross join lateral aclexplode(a.attacl) x
  where pg_get_userbyid(x.grantee) in ('anon','authenticated','service_role') or x.grantee = 0
  group by 1, 2
union all
select 'funktion', f.sig,
       f.prokind::text || ' definer=' || f.prosecdef
       || ' config=' || coalesce(array_to_string(f.proconfig, ';'), '')
       || ' exec=' || coalesce((select string_agg(rol, ',' order by rol) from unnest(${ROLLEN}) rol
                                 where has_function_privilege(rol, f.oid, 'EXECUTE')), '-')
       || ' public=' || exists (select 1 from pg_proc p2 cross join lateral aclexplode(coalesce(p2.proacl, acldefault('f', p2.proowner))) x
                                 where p2.oid = f.oid and x.grantee = 0 and x.privilege_type = 'EXECUTE')
  from fn f
union all
select 'koerper', f.sig, md5(regexp_replace(f.prosrc, '\\s+', ' ', 'g')) from fn f
union all
select 'policy', tablename || '.' || policyname,
       cmd || ' ' || permissive || ' ' || array_to_string(roles, ',') || ' using=' || coalesce(qual, '')
       || ' check=' || coalesce(with_check, '')
  from pg_policies where schemaname = 'public'
union all
select 'view', r.relname, md5(regexp_replace(pg_get_viewdef(r.oid, true), '\\s+', ' ', 'g'))
  from rel r where r.relkind in ('v','m')
union all
select 'index', i.relname, regexp_replace(pg_get_indexdef(i.oid), '\\s+', ' ', 'g')
  from rel r join pg_index x on x.indrelid = r.oid join pg_class i on i.oid = x.indexrelid
union all
select 'trigger', r.relname || '.' || t.tgname, regexp_replace(pg_get_triggerdef(t.oid), '\\s+', ' ', 'g')
  from rel r join pg_trigger t on t.tgrelid = r.oid where not t.tgisinternal
union all
select 'constraint', r.relname || '.' || c.conname, regexp_replace(pg_get_constraintdef(c.oid), '\\s+', ' ', 'g')
  from rel r join pg_constraint c on c.conrelid = r.oid where c.contype <> 'n'  -- PG18 : NOT NULL déjà dans spalte
union all
select 'enum', t.typname, string_agg(e.enumlabel, ',' order by e.enumsortorder)
  from pg_type t join pg_namespace n on n.oid = t.typnamespace join pg_enum e on e.enumtypid = t.oid
  where n.nspname = 'public' group by t.typname
`;

function ordnen(zeilen) {
  const m = {};
  for (const { s, k, v } of zeilen) (m[s] ??= {})[k] = v;
  for (const s of Object.keys(m)) m[s] = Object.fromEntries(Object.entries(m[s]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  return Object.fromEntries(Object.entries(m).sort(([a], [b]) => (a < b ? -1 : 1)));
}

export async function manifestPglite({ betriebsakte = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const versionen = [];
  for (const f of await migrationsReihenfolge(MIGRATIONS)) { if (betriebsakte) await betriebsakteVor(db, f);
    try {
      await db.exec(ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8")));
    } catch (e) {
      throw new Error(`reconstruction : ${f} échoue — ${String(e.message || e).split("\n")[0]}`);
    }
    versionen.push(f.split("_")[0]);
  }
  const r = await db.query(MANIFEST_SQL);
  await db.close();
  return { quelle: "pglite (supabase/migrations)", migrationen: versionen.sort(), schema: ordnen(r.rows) };
}

async function apiSql(ref, query) {
  const jeton = process.env.SUPABASE_ACCESS_TOKEN;
  if (!jeton) throw new Error("SUPABASE_ACCESS_TOKEN absent");
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

export async function manifestLive(ref) {
  const zeilen = await apiSql(ref, MANIFEST_SQL);
  const reg = await apiSql(ref, "select version from supabase_migrations.schema_migrations order by 1");
  return { quelle: `live ${ref}`, migrationen: reg.map((x) => x.version), schema: ordnen(zeilen) };
}

// ---------------------------------------------------------------------------
// Fenêtre glissante g6 (cron g6 de pflege des partitions event_log, migration 20261104030600) : la prod
// crée chaque jour les partitions event_log_YYYY_MM jusqu'au mois de Berlin
// + 7. Les migrations n'en posent que jusqu'à 2027_06 (20260717000003). Une
// partition au-delà de 2027_06, dans la fenêtre, présente d'un seul côté,
// n'est PAS un écart si ses policies sont IDENTIQUES (mêmes noms, mêmes
// valeurs) à celles de event_log_2027_06 du même manifeste. Policy différente,
// policy manquante, ou mois hors fenêtre → écart, comme avant.
// ---------------------------------------------------------------------------
export const G6_LETZTE_MIGRIERTE = "2027_06";
export const G6_VORLAUF_MONATE = 7;
const G6_PARTITION = /^event_log_(\d{4})_(\d{2})$/;

function berlinMonat(jetzt) {
  const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit" }).formatToParts(jetzt);
  const w = (typ) => Number(t.find((x) => x.type === typ).value);
  return w("year") * 12 + (w("month") - 1);
}

// Vrai si event_log_<jjjj_mm> est dans la fenêtre g6 : après 2027_06 et au
// plus tard au mois de Berlin (à l'instant « jetzt ») + 7.
export function g6ImFenster(partition, jetzt = new Date()) {
  const m = G6_PARTITION.exec(partition);
  if (!m) return false;
  const n = Number(m[1]) * 12 + (Number(m[2]) - 1);
  const [ja, mo] = G6_LETZTE_MIGRIERTE.split("_").map(Number);
  return n > ja * 12 + (mo - 1) && n <= berlinMonat(jetzt) + G6_VORLAUF_MONATE;
}

// Policies d'une partition : { nomDePolicy: valeur } dans un manifeste.
function partitionPolicies(manifest, partition) {
  const pol = manifest.schema.policy || {};
  const aus = {};
  for (const [k, v] of Object.entries(pol)) if (k.startsWith(`${partition}.`)) aus[k.slice(partition.length + 1)] = v;
  return aus;
}

// Écarts de policy expliqués par la fenêtre g6 : rend l'ensemble des clés
// « policy:event_log_AAAA_MM.nom » à ne pas compter, et les écarts à ajouter
// (policy manquante par rapport à 2027_06).
function g6Fenster(a, b, jetzt) {
  const erklaert = new Set();
  const fehlend = [];
  const vorlage = `event_log_${G6_LETZTE_MIGRIERTE}`;
  for (const [hier, dort] of [[a, b], [b, a]]) {
    const partitionen = new Set(Object.keys(hier.schema.policy || {}).map((k) => k.split(".")[0]));
    const muster = partitionPolicies(hier, vorlage);
    if (!Object.keys(muster).length) continue;
    for (const p of partitionen) {
      if (!g6ImFenster(p, jetzt) || Object.keys(partitionPolicies(dort, p)).length) continue;
      const eigene = partitionPolicies(hier, p);
      for (const [name, v] of Object.entries(eigene)) if (muster[name] === v) erklaert.add(`policy:${p}.${name}`);
      for (const name of Object.keys(muster)) {
        if (name in eigene) continue;
        fehlend.push({ id: `policy:${p}.${name}`, [hier.quelle]: null, [dort.quelle]: null, g6: `policy de ${vorlage} absente de ${p}` });
      }
    }
  }
  return { erklaert, fehlend };
}

// Écarts entre deux manifestes, moins les écarts acceptés (clé "section:k")
// et moins les partitions de la fenêtre g6 conformes à 2027_06.
export function vergleichen(a, b, akzeptiert = {}, { jetzt = new Date() } = {}) {
  const { erklaert, fehlend } = g6Fenster(a, b, jetzt);
  const diff = [];
  const sektionen = new Set([...Object.keys(a.schema), ...Object.keys(b.schema)]);
  for (const s of [...sektionen].sort()) {
    const x = a.schema[s] || {};
    const y = b.schema[s] || {};
    for (const k of [...new Set([...Object.keys(x), ...Object.keys(y)])].sort()) {
      if (x[k] === y[k]) continue;
      const id = `${s}:${k}`;
      if (akzeptiert[id] || erklaert.has(id)) continue;
      diff.push({ id, [a.quelle]: x[k] ?? null, [b.quelle]: y[k] ?? null });
    }
  }
  for (const f of fehlend) if (!akzeptiert[f.id]) diff.push(f);
  const nurA = a.migrationen.filter((v) => !b.migrationen.includes(v));
  const nurB = b.migrationen.filter((v) => !a.migrationen.includes(v));
  return { diff, migrationenNurIn: { [a.quelle]: nurA, [b.quelle]: nurB } };
}

// Écarts acceptés : « akzeptiert » (permanents, chacun sa raison) et
// « ausstehend » (écarts d'une migration du dépôt PAS ENCORE posée sur la base
// de référence ; tolérés tant que cette version manque au registre de la
// référence — dès qu'elle y entre, ils rougissent si l'écart reste).
export function akzeptierteAbweichungen(abw, soll) {
  const akz = { ...(abw.akzeptiert || {}) };
  for (const [version, ids] of Object.entries(abw.ausstehend || {})) {
    if (version.startsWith("_") || soll.migrationen.includes(version)) continue;
    for (const id of ids) akz[id] = `ausstehend ${version}`;
  }
  return akz;
}

// Reconstruit depuis le dépôt et compare à la référence (fichier, ou Staging live).
export async function rekonstruktionPruefen({ live = false, ref = PRODUKTION_REF } = {}) {
  const soll = live ? await manifestLive(ref) : JSON.parse(await readFile(BASELINE, "utf8"));
  const abw = JSON.parse(await readFile(ABWEICHUNGEN, "utf8").catch(() => "{}"));
  const akz = akzeptierteAbweichungen(abw, soll);
  const ist = await manifestPglite({ betriebsakte: true });   // C17 : contre la prod, la reconstruction porte aussi les actes d'exploitation que la prod a faits (scripts/lib/betriebsakte.mjs)
  return { ...vergleichen(ist, soll, akz), akzeptiertAnzahl: Object.keys(akz).length };
}

async function main() {
  const [modus, ...rest] = process.argv.slice(2);
  const refArg = rest.includes("--ref") ? rest[rest.indexOf("--ref") + 1] : (modus === "staging" ? STAGING_REF : PRODUKTION_REF);
  try {
    if (modus === "pglite") {
      console.log(JSON.stringify(await manifestPglite(), null, 1));
    } else if (modus === "staging" || modus === "produktion") {
      const m = await manifestLive(refArg);
      m.gelesen_am = new Date().toISOString();
      if (rest.includes("--schreiben")) {
        if (refArg !== PRODUKTION_REF) throw new Error("la référence ne s'écrit que depuis la production");
        await mkdir(path.dirname(BASELINE), { recursive: true });
        await writeFile(BASELINE, JSON.stringify(m, null, 1) + "\n");
        const n = Object.values(m.schema).reduce((s, x) => s + Object.keys(x).length, 0);
        console.log(`manifeste écrit : ${path.relative(ROOT, BASELINE)} (${n} lignes, ${m.migrationen.length} migrations)`);
      } else console.log(JSON.stringify(m, null, 1));
    } else if (modus === "staging-abgleich") {
      // « Ce qui est appliqué à la prod s'applique au staging » : Staging lu à
      // l'instant contre la référence de production. Tout écart = Staging à
      // réaligner (jamais l'inverse).
      const soll = JSON.parse(await readFile(BASELINE, "utf8"));
      const ist = await manifestLive(STAGING_REF);
      const { diff, migrationenNurIn } = vergleichen(ist, soll);
      for (const [q, v] of Object.entries(migrationenNurIn)) if (v.length) console.log(`migrations seulement dans ${q} : ${v.join(", ")}`);
      for (const d of diff) console.log(JSON.stringify(d));
      console.log(`\n${diff.length} écart(s) Staging ≠ Production.`);
      process.exitCode = diff.length ? 1 : 0;
    } else if (modus === "vergleich") {
      const { diff, migrationenNurIn, akzeptiertAnzahl } = await rekonstruktionPruefen({ live: rest.includes("--live"), ref: refArg });
      for (const [q, v] of Object.entries(migrationenNurIn)) if (v.length) console.log(`migrations seulement dans ${q} : ${v.join(", ")}`);
      for (const d of diff) console.log(JSON.stringify(d));
      console.log(`\n${diff.length} écart(s) de schéma/droits (${akzeptiertAnzahl} accepté(s) en ${path.relative(ROOT, ABWEICHUNGEN)}).`);
      process.exitCode = diff.length ? 1 : 0;
    } else {
      console.log("usage : node scripts/db-manifest.mjs pglite | produktion [--schreiben] | staging | staging-abgleich | vergleich [--live]");
      process.exitCode = 2;
    }
  } catch (e) {
    console.error(`db-manifest : ${e.message}`);
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
