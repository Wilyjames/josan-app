-- Z1, lecture n° 11 (V3 et V4). Lecture seule, des nombres et des textes de requête sans valeur ($1, $2). Rien n'est écrit.
begin transaction read only;
-- A · qui écrit les tris hors mémoire (433 Go)
select calls, round(mean_exec_time::numeric,1) ms, round(max_exec_time::numeric) ms_max, round(temp_blks_written*8/1024.0/1024.0,2) go_temp,
       round(temp_blks_written*8/1024.0/nullif(calls,0),2) mo_par_appel, stats_since::timestamp(0) depuis, left(regexp_replace(query,'\s+',' ','g'),260) q
  from pg_stat_statements where temp_blks_written > 0 order by temp_blks_written desc limit 20;
-- B · les demandes de V3 et V4. À jouer DEUX fois, à 10 minutes : la différence dit l'état d'aujourd'hui
select now()::timestamp(0) quand, queryid, calls, round(total_exec_time::numeric) ms_total, shared_blks_hit + shared_blks_read blocs, temp_blks_written temp,
       left(regexp_replace(query,'\s+',' ','g'),420) q
  from pg_stat_statements
 where query ~ 'kv_zeilen_lesen|kv_tabellen_lesen|app_state_eigen_(viele_)?lesen|konto_vor_anfrage|FROM .public.\..app_state.|oeffnung_buendel|planspiel_buendel'
 order by total_exec_time desc limit 25;
-- C · les parcours. Deux fois aussi, à 10 minutes
select now()::timestamp(0) quand, relname, seq_scan, seq_tup_read, idx_scan, n_live_tup, pg_total_relation_size(relid)/1024 ko
  from pg_stat_user_tables
 where relname in ('role_permissions','profiles','app_state_lesematrix','app_state_lese_rest','app_state_ma_leseliste','dokument_typen','app_config','app_state','kv_zeilen','kv_zeilen_form','kv_lese_form','netz_motor_einstellungen','zwilling_autonomie')
 order by seq_tup_read desc;
-- D · tailles : combien de clés par famille, combien de Ko (aucun nom de clé)
select split_part(key,':',1)||':'||case when key like 'state:%' and key !~ '[_-]' and length(key)<22 and key !~ '(conf|verf|notifstatus)' then split_part(key,':',2) else '…' end famille,
       count(*) n, sum(octet_length(value))/1024 ko, max(octet_length(value))/1024 ko_max from public.app_state group by 1 order by 3 desc nulls last limit 25;
select count(*) zeilen, count(distinct schluessel) cles, sum(pg_column_size(daten))/1024 ko, max(n) max_par_cle from (select schluessel, daten, count(*) over (partition by schluessel) n from public.kv_zeilen) x;
-- E · réglages
select name, setting, unit from pg_settings where name in ('work_mem','hash_mem_multiplier','shared_buffers','effective_cache_size','random_page_cost','jit','track_functions','plan_cache_mode','max_parallel_workers_per_gather');
rollback;
