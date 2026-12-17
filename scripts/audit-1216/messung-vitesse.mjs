// =============================================================================
// scripts/audit-1216/messung-vitesse.mjs — AUDIT-3 16.12 : vitesse, erreurs, charge du serveur.
//   node scripts/audit-1216/messung-vitesse.mjs --ref <staging|prod> [--json]
// · NUR LESEND : chaque requête passe par `nurLesend` (scripts/domaenen/verlauf-messung.mjs) et
//   « begin transaction read only; … ; rollback; » avec read_only:true (Management-API).
// · Sortie : AGRÉGATS seulement (tailles, comptes, durées). Aucun id, aucun nom, aucun texte libre :
//   le texte des requêtes est réduit à une ÉTIQUETTE (nom de fonction ou de table), jamais imprimé.
// · Paie : toute table / requête / clé dont le nom contient « lohn » est EXCLUE (filtre dans le SQL).
//   Le jeton ne s'imprime jamais. (C11, 17.12 : kv_gesamt, cron_verlauf, verbindungen et realtime_tage filtrés aussi.)
// =============================================================================
import process from "node:process";
import { nurLesend, PRODUKTION, STAGING } from "../domaenen/verlauf-messung.mjs";

const OHNE_LOHN_REL = `c.relname !~* 'lohn'`;
// Étiquette d'une requête normalisée : fonction appelée, sinon première table, sinon le verbe.
const ETIKETT = `coalesce(
    substring(s.query from '(?:"?public"?[.]|rpc[.])"?([a-z_][a-z_0-9]*)"?[[:space:]]*[(]'),
    'tab:' || substring(s.query from '(?i)(?:from|into|update)[[:space:]]+"?(?:public"?[.]"?)?([a-z_][a-z_0-9]*)'),
    lower(substring(s.query from '^[[:space:]]*([A-Za-z]+)')))`;

export const ABFRAGEN = {
  stats_seit: `select to_char(stats_reset, 'YYYY-MM-DD') seit, round(extract(epoch from now() - stats_reset) / 86400)::int tage
    from extensions.pg_stat_statements_info`,
  top_gesamt: `select ${ETIKETT} etikett, sum(s.calls)::bigint aufrufe, round(sum(s.total_exec_time) / 1000)::bigint s_gesamt,
      round((sum(s.total_exec_time) / greatest(sum(s.calls), 1))::numeric, 1) ms_mittel, round(max(s.max_exec_time))::bigint ms_max,
      sum(s.rows)::bigint zeilen
    from extensions.pg_stat_statements s where s.query !~* 'lohn' and s.query !~* 'pg_stat_statements'
    group by 1 order by 3 desc limit 40`,
  top_mittel: `select ${ETIKETT} etikett, sum(s.calls)::bigint aufrufe,
      round((sum(s.total_exec_time) / greatest(sum(s.calls), 1))::numeric, 1) ms_mittel, round(max(s.max_exec_time))::bigint ms_max
    from extensions.pg_stat_statements s where s.query !~* 'lohn' and s.calls >= 20
    group by 1 having sum(s.total_exec_time) / greatest(sum(s.calls), 1) > 200 order by 3 desc limit 30`,
  db_groesse: `select pg_database_size(current_database())::bigint bytes`,
  tabellen: `select c.relname tabelle, pg_total_relation_size(c.oid)::bigint bytes_gesamt, pg_relation_size(c.oid)::bigint bytes_heap,
      coalesce(pg_total_relation_size(c.reltoastrelid), 0)::bigint bytes_toast, pg_indexes_size(c.oid)::bigint bytes_index,
      t.n_live_tup::bigint live, t.n_dead_tup::bigint tot, t.seq_scan::bigint seq_scan, t.seq_tup_read::bigint seq_zeilen,
      coalesce(t.idx_scan, 0)::bigint idx_scan, (t.n_tup_ins)::bigint ins, (t.n_tup_upd + t.n_tup_hot_upd)::bigint upd, t.n_tup_del::bigint del,
      to_char(greatest(t.last_autovacuum, t.last_vacuum), 'YYYY-MM-DD') zuletzt_gereinigt
    from pg_class c join pg_stat_user_tables t on t.relid = c.oid
   where c.relkind in ('r', 'p') and ${OHNE_LOHN_REL} order by 2 desc limit 40`,
  seq_scans: `select c.relname tabelle, t.n_live_tup::bigint live, t.seq_scan::bigint seq_scan, t.seq_tup_read::bigint seq_zeilen,
      coalesce(t.idx_scan, 0)::bigint idx_scan, round(t.seq_tup_read::numeric / greatest(t.seq_scan, 1))::bigint zeilen_je_scan
    from pg_class c join pg_stat_user_tables t on t.relid = c.oid
   where ${OHNE_LOHN_REL} and t.n_live_tup > 2000 and t.seq_scan > 100 order by t.seq_tup_read desc limit 25`,
  unbenutzte_indexe: `select c.relname tabelle, count(*)::int indexe, sum(pg_relation_size(i.indexrelid))::bigint bytes
    from pg_stat_user_indexes i join pg_class c on c.oid = i.relid join pg_index x on x.indexrelid = i.indexrelid
   where i.idx_scan = 0 and not x.indisprimary and not x.indisunique and ${OHNE_LOHN_REL}
   group by 1 having sum(pg_relation_size(i.indexrelid)) > 1048576 order by 3 desc limit 15`,
  // Croissance : lignes des 30 derniers jours pour les grosses tables qui ont created_at (SQL dynamique LECTURE via query_to_xml)
  wachstum: `with g as (
      select c.oid, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind in ('r', 'p') and ${OHNE_LOHN_REL}
         and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'created_at' and not a.attisdropped)
       order by pg_total_relation_size(c.oid) desc limit 25)
    select g.relname tabelle, pg_total_relation_size(g.oid)::bigint bytes,
      (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I', g.relname), false, true, '')))[1]::text::bigint alle,
      (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I where created_at > now() - interval ''30 days''', g.relname), false, true, '')))[1]::text::bigint letzte_30,
      (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I where created_at < now() - interval ''180 days''', g.relname), false, true, '')))[1]::text::bigint aelter_180
    from g order by 2 desc`,
  cron_kosten: `select j.jobname, j.schedule, count(*)::int laeufe_24h, round(sum(extract(epoch from (d.end_time - d.start_time))))::int s_24h,
      round(avg(extract(epoch from (d.end_time - d.start_time)) * 1000))::int ms_mittel,
      round(max(extract(epoch from (d.end_time - d.start_time)) * 1000))::int ms_max
    from cron.job_run_details d join cron.job j on j.jobid = d.jobid
   where d.start_time > now() - interval '24 hours' and j.jobname !~* 'lohn' group by 1, 2 order by 4 desc limit 25`,
  cron_fehler_7t: `select j.jobname, count(*)::int laeufe, count(*) filter (where d.status <> 'succeeded')::int fehler,
      count(*) filter (where d.return_message ~* 'timeout|canceling statement')::int timeouts
    from cron.job_run_details d join cron.job j on j.jobid = d.jobid
   where d.start_time > now() - interval '7 days' and j.jobname !~* 'lohn' group by 1
   having count(*) filter (where d.status <> 'succeeded') > 0 order by 3 desc limit 25`,
  cron_verlauf: `select count(*)::bigint zeilen, pg_total_relation_size('cron.job_run_details')::bigint bytes,
      to_char(min(start_time), 'YYYY-MM-DD') aelteste from cron.job_run_details where jobid not in (select jobid from cron.job where jobname ~* 'lohn')`,   // C11 : hors paie
  kv_familien: `select split_part(key, ':', 1) || ':' || regexp_replace(split_part(key, ':', 2), '[0-9_-]+$', '') familie, count(*)::int schluessel,
      sum(octet_length(value))::bigint bytes, max(octet_length(value))::int max_bytes, max(version)::bigint max_version
    from public.app_state where key !~* 'lohn' group by 1 order by 3 desc limit 25`,
  kv_gesamt: `select count(*)::int schluessel, sum(octet_length(value))::bigint bytes, pg_total_relation_size('public.app_state')::bigint bytes_tabelle
    from public.app_state where key !~* 'lohn'`,   // C11 : hors paie (bytes_tabelle reste la taille physique de la table, aucun contenu)
  client_fehler_14t: `select ziel, sqlstate, sum(n)::bigint n, count(distinct tag)::int tage
    from public.client_fehler_zaehler where tag > current_date - 14 and ziel !~* 'lohn' group by 1, 2 order by 3 desc limit 30`,
  client_fehler_tag: `select to_char(tag, 'MM-DD') tag, sum(n)::bigint n from public.client_fehler_zaehler
   where tag > current_date - 14 and ziel !~* 'lohn' group by tag order by tag`,
  kv_spiegel_fehler: `select domaene, coalesce(sqlstate, '∅') sqlstate, count(*)::int n, count(*) filter (where am > now() - interval '7 days')::int letzte_7
    from public.kv_spiegel_fehler where domaene !~* 'lohn' group by 1, 2 order by 4 desc, 3 desc limit 15`,
  verbindungen: `select state, count(*)::int n, round(max(extract(epoch from now() - query_start)))::int s_max
    from pg_stat_activity where datname = current_database() and coalesce(query, '') !~* 'lohn' group by 1 order by 2 desc`,   // C11 : hors paie
  cache_treffer: `select round(100.0 * sum(blks_hit) / greatest(sum(blks_hit) + sum(blks_read), 1), 2) prozent,
      sum(deadlocks)::bigint deadlocks, sum(temp_bytes)::bigint temp_bytes, sum(conflicts)::bigint konflikte
    from pg_stat_database where datname = current_database()`,
  // Realtime : messages par jour et par famille de sujet (ids remplacés), extension ; aucune charge utile lue
  realtime_tage: `select to_char(inserted_at, 'MM-DD') tag, count(*)::bigint n, count(*) filter (where private)::bigint privat
    from realtime.messages where coalesce(topic, '') !~* 'lohn' group by 1 order by 1`,   // C11 : hors paie
  realtime_themen: `select extension, regexp_replace(regexp_replace(topic, '[0-9a-f]{8}-[0-9a-f-]{27}', '<id>', 'g'), '[0-9]{3,}', '<n>', 'g') thema,
      coalesce(event, '∅') ereignis, count(*)::bigint n
    from realtime.messages where inserted_at > now() - interval '6 hours' and coalesce(topic, '') !~* 'lohn' group by 1, 2, 3 order by 4 desc limit 20`,   // C11 : hors paie
  // Écritures PostgREST / json_to_record : table visée seulement
  schreib_ziele: `select coalesce(substring(s.query from '(?i)(?:insert into|update)[[:space:]]+"?(?:public"?[.]"?)?([a-z_][a-z_0-9]*)'), '?') ziel,
      sum(s.calls)::bigint aufrufe, round(sum(s.total_exec_time) / 1000)::bigint s_gesamt,
      round((sum(s.total_exec_time) / greatest(sum(s.calls), 1))::numeric, 1) ms_mittel
    from extensions.pg_stat_statements s where s.query ~* 'json_to_record' and s.query !~* 'lohn' group by 1 order by 3 desc limit 10`,
  notif_lesungen: `select md5(s.query) form, s.calls::bigint aufrufe, round(s.total_exec_time / 1000)::bigint s_gesamt,
      round(s.mean_exec_time::numeric, 1) ms_mittel, round(s.rows::numeric / greatest(s.calls, 1))::int zeilen_je_aufruf,
      (s.query ~* 'order by') sortiert, (s.query ~* 'empfaenger_id') nach_empfaenger, (s.query ~* 'gelesen_am') nach_gelesen,
      (s.query ~* 'typ') nach_typ, (s.query ~* 'created_at') nach_datum, (s.query ~* 'count') zaehlt
    from extensions.pg_stat_statements s where s.query ~* 'from[[:space:]]+"?(public"?[.]"?)?notifications\\y' and s.query !~* 'lohn' order by s.total_exec_time desc limit 8`,   // C11 : hors paie
  notif_indexe: `select regexp_replace(pg_get_indexdef(i.indexrelid), '^.* USING ', '') def, x.idx_scan::bigint scans
    from pg_index i join pg_stat_user_indexes x on x.indexrelid = i.indexrelid where i.indrelid = 'public.notifications'::regclass`,
  fakten_trigger: `select t.tgname, p.proname from pg_trigger t join pg_proc p on p.oid = t.tgfoid
    where t.tgrelid = 'public.zwilling_fakten'::regclass and not t.tgisinternal`,
  fakten_schreiber: `select ${ETIKETT} etikett, sum(s.calls)::bigint aufrufe, sum(s.rows)::bigint zeilen, round(sum(s.total_exec_time) / 1000)::bigint s_gesamt
    from extensions.pg_stat_statements s where s.query ~* 'zwilling_fakten' and s.query ~* '(update|insert)' and s.query !~* 'lohn' group by 1 order by 3 desc limit 10`,
  realtime_trigger: `select c.relname tabelle, count(*)::int trigger from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
    where not t.tgisinternal and (pg_get_functiondef(p.oid) ~* 'realtime[.](send|broadcast_changes)') and c.relname !~* 'lohn' group by 1 order by 1`,
  temp_dateien: `select ${ETIKETT} etikett, sum(s.calls)::bigint aufrufe, round(sum(s.temp_blks_written) * 8 / 1024.0)::bigint temp_mb
    from extensions.pg_stat_statements s where s.query !~* 'lohn' group by 1 having sum(s.temp_blks_written) > 0 order by 3 desc limit 10`,
  realtime_groesse: `select count(*)::int partitionen, sum(pg_total_relation_size(c.oid))::bigint bytes
    from pg_inherits i join pg_class c on c.oid = i.inhrelid where i.inhparent = 'realtime.messages'::regclass`,
  einstellungen: `select name, setting, unit from pg_settings where name in ('work_mem', 'shared_buffers', 'statement_timeout', 'max_connections', 'effective_cache_size')`,
  kv_dateien: `with f as (select md5(value) h, octet_length(value) b from public.app_state where key like 'file:%' and key !~* 'lohn')
    select count(*)::int dateien, sum(b)::bigint bytes, count(distinct h)::int verschieden,
      (sum(b) - (select sum(b) from (select distinct on (h) h, b from f) u))::bigint bytes_doppelt from f`,
  realtime: `select count(*)::int tabellen from pg_publication_tables where pubname = 'supabase_realtime'`,
};

async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${nurLesend(sql)}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--ref"); const w = i > 0 ? process.argv[i + 1] : "staging";
  const ref = w === "prod" ? PRODUKTION : STAGING;
  const nur = process.argv.includes("--nur") ? process.argv[process.argv.indexOf("--nur") + 1].split(",") : null;
  const aus = {};
  for (const [name, sql] of Object.entries(ABFRAGEN)) {
    if (nur && !nur.includes(name)) continue;
    try { aus[name] = await lesen(ref, sql); } catch (e) { aus[name] = { fehler: String(e.message || e).slice(0, 200) }; }
  }
  console.log(JSON.stringify(aus, null, process.argv.includes("--json") ? 0 : 1));
}
