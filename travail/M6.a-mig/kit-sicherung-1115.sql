-- KIT DE LECTURE (SELECT seuls) — sicherung-taeglich du 15.11 (A.mig, pour M6 : kit-lecture-sql.mjs production)
-- Aucune écriture. Les requêtes ③ et ④ lisent chaque ligne des tables (to_jsonb) : les jouer la nuit, une fois.
-- ① taille d'event_log et de ses partitions
select c.relname as partition, pg_total_relation_size(c.oid) as bytes, pg_size_pretty(pg_total_relation_size(c.oid)) as taille,
       c.reltuples::bigint as lignes_estimees
  from pg_inherits i join pg_class c on c.oid = i.inhrelid
 where i.inhparent = 'public.event_log'::regclass
 order by 1;
-- ② lignes par mois (Berlin)
select to_char(date_trunc('month', e.am at time zone 'Europe/Berlin'), 'YYYY-MM') as monat, count(*) as lignes
  from public.event_log e group by 1 order by 1;
-- ③ taille en jsonb par mois (ce qui compte pour la limite de 268 435 455 octets)
select to_char(date_trunc('month', e.am at time zone 'Europe/Berlin'), 'YYYY-MM') as monat,
       sum(pg_column_size(to_jsonb(e))) as jsonb_bytes, max(pg_column_size(to_jsonb(e))) as plus_grosse_ligne
  from public.event_log e group by 1 order by 1;
-- ④ toutes les tables photographiées (betrieb/gemischt) : taille jsonb estimée, de la plus grosse à la plus petite
select k.tabelle, k.klasse, pg_total_relation_size(format('public.%I', k.tabelle)::regclass) as disque_bytes,
       (xpath('/row/b/text()', query_to_xml(format('select coalesce(sum(pg_column_size(to_jsonb(t))), 0) as b from public.%I t', k.tabelle), false, true, '')))[1]::text::bigint as jsonb_bytes
  from public.tabellen_klassen k
 where k.klasse in ('betrieb', 'gemischt')
   and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                where ns.nspname = 'public' and c.relname = k.tabelle and c.relkind in ('r', 'p') and not c.relispartition)
 order by 4 desc nulls last;
-- ⑤ les photos existantes et leur place
select art::text, count(*) as photos, max(erstellt_am) as derniere,
       count(*) filter (where archiviert_am is not null) as archivees, count(*) filter (where geleert_am is not null) as videes
  from public.sicherungen group by 1 order by 1;
select pg_size_pretty(pg_total_relation_size('public.sicherung_tabellen')) as sicherung_tabellen,
       pg_size_pretty(pg_database_size(current_database())) as base_entiere;
-- ⑥ les derniers passages du cron
select d.status, d.start_time, d.end_time, left(d.return_message, 300) as message
  from cron.job_run_details d join cron.job j on j.jobid = d.jobid
 where j.jobname = 'sicherung-taeglich' order by d.start_time desc limit 5;
