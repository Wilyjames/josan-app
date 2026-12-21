-- =============================================================================
-- H10 · KIT DE MESURE (LECTURE SEULE) · 05 · pg_stat_statements, RELEVÉS CRON, LE PLAN RELIT LA SEMAINE
-- Préparé par PERF (train 40). JAMAIS joué par un lot : rendu à M4, qui le joue
-- lui-même (staging d'abord). Toute requête est dans une transaction READ ONLY,
-- bornée à 15 s, terminée par ROLLBACK : aucune écriture n'est possible.
-- Aucune valeur métier n'est lue : seulement des tailles, des comptes, des stats.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '15s';
set local lock_timeout = '2s';

-- 5.0 Où vit l'extension (attendu : extensions | 1.x).
select e.extnamespace::regnamespace::text as schema, e.extversion from pg_extension e where e.extname = 'pg_stat_statements';

-- 5.1 Top 20 par temps total (texte tronqué, aucune valeur : les paramètres sont $n).
select calls, round(total_exec_time::numeric) as ms_total, round(mean_exec_time::numeric, 1) as ms_moy, rows,
       left(regexp_replace(query, '\s+', ' ', 'g'), 140) as requete
  from extensions.pg_stat_statements order by total_exec_time desc limit 20;

-- 5.2 Le plan relit la semaine avant d'écrire : appels de lecture contre écriture des fonctions du plan.
select calls, round(mean_exec_time::numeric, 1) as ms_moy, left(regexp_replace(query, '\s+', ' ', 'g'), 140) as requete
  from extensions.pg_stat_statements
 where query ilike '%plan%woche%' or query ilike '%plan_lesen%' or query ilike '%plan_schreiben%'
 order by calls desc limit 15;

-- 5.3 Cron : tâches, et relevés des 7 derniers jours (succès / échecs / durée).
select jobid, jobname, schedule, active from cron.job order by jobname;
select j.jobname, d.status, count(*) as runs, round(avg(extract(epoch from d.end_time - d.start_time))::numeric, 2) as s_moy,
       max(d.start_time) as dernier
  from cron.job_run_details d join cron.job j using (jobid)
 where d.start_time > now() - interval '7 days' group by 1, 2 order by 1, 2;
-- 5.4 cron.job_run_details elle-même grossit-elle ?
select count(*) as lignes, min(start_time) as plus_ancienne, pg_size_pretty(pg_total_relation_size('cron.job_run_details')) as taille
  from cron.job_run_details;
rollback;
