-- =============================================================================
-- H10 · KIT DE MESURE (LECTURE SEULE) · 04 · TRANSACTIONS ANNULÉES, FICHIERS TEMPORAIRES, RECHARGEMENTS DE SCHÉMA
-- Préparé par PERF (train 40). JAMAIS joué par un lot : rendu à M4, qui le joue
-- lui-même (staging d'abord). Toute requête est dans une transaction READ ONLY,
-- bornée à 15 s, terminée par ROLLBACK : aucune écriture n'est possible.
-- Aucune valeur métier n'est lue : seulement des tailles, des comptes, des stats.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '15s';
set local lock_timeout = '2s';

-- 4.1 Commits / rollbacks / fichiers temporaires depuis stats_reset (diviser par les jours écoulés).
select xact_commit, xact_rollback, round(100.0 * xact_rollback / nullif(xact_commit + xact_rollback, 0), 2) as pct_rollback,
       temp_files, pg_size_pretty(temp_bytes) as temp_octets, deadlocks, conflicts, stats_reset,
       round(extract(epoch from now() - stats_reset) / 86400.0, 2) as jours
  from pg_stat_database where datname = current_database();

-- 4.2 Connexions par rôle et état, maintenant (photo instantanée : qui est là quand on annule).
select usename, application_name, state, count(*) from pg_stat_activity
 where datname = current_database() group by 1, 2, 3 order by 4 desc;

-- 4.3 Rechargements de schéma PostgREST (NOTIFY pgrst) et appels les plus coûteux en temp.
--     Schéma de l'extension : voir 05 · 5.0 ; remplacer « extensions. » si besoin.
select calls, left(regexp_replace(query, '\s+', ' ', 'g'), 120) as requete
  from extensions.pg_stat_statements where query ilike '%notify%pgrst%' or query ilike '%pg_notify%pgrst%'
 order by calls desc limit 10;
select calls, pg_size_pretty(temp_blks_written * current_setting('block_size')::bigint) as temp_ecrit,
       round(mean_exec_time::numeric, 1) as ms_moy, left(regexp_replace(query, '\s+', ' ', 'g'), 120) as requete
  from extensions.pg_stat_statements where temp_blks_written > 0 order by temp_blks_written desc limit 10;
rollback;
