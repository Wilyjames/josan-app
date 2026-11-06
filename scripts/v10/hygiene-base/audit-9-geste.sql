-- =============================================================================
-- HYGIÈNE BASE · POINT 11 (8-analyse §6 prio 11, §5) — LE GESTE DU PROPRIÉTAIRE.
-- PRÉPARÉ, JAMAIS JOUÉ PAR UN LOT. À jouer à la main par le coordinateur, sur la
-- PROD seulement (le staging n'a pas de charge à mesurer), avec le rôle postgres.
-- Rien ici ne touche une donnée : on remet à zéro des COMPTEURS de statistiques.
-- =============================================================================

-- MESURE PROD DU 06.11 (coordinateur, 18:07 UTC) : « pg_stat_statements_info
-- n'existe pas ». C'est très probablement un artefact de MA requête M11, qui ne
-- qualifiait pas le schéma : l'extension vit dans `extensions`, hors du
-- search_path de la voie de lecture. Q2.05 de l'audit 7 (qui trouve le schéma
-- par pg_extension) a bien rendu un top 20 (8-analyse §2.5, Realtime 45 %).
-- ÉTAPE 0 : le confirmer. Attendu : extensions | 1.x. Toutes les lignes ci-dessous
-- qualifient le schéma `extensions`. Si l'étape 0 rend un autre schéma,
-- remplacer `extensions.` partout. Si elle ne rend RIEN, ne pas installer
-- l'extension sans décision : me le dire.
select extnamespace::regnamespace as schema, extversion from pg_extension where extname = 'pg_stat_statements';

-- ── JOUR J (après les allègements du 03.11 et du 05.11) ─────────────────────
-- A. Photo des compteurs AVANT la remise à zéro (garder la sortie, elle n'est pas rejouable).
select now() as photo_avant, i.stats_reset as pgss_reset, i.dealloc,
       (select count(*) from extensions.pg_stat_statements) as entrees,
       (select round(sum(total_exec_time)::numeric) from extensions.pg_stat_statements) as ms_total,
       d.temp_files, d.temp_bytes, d.stats_reset as db_stats_reset
from extensions.pg_stat_statements_info i, pg_stat_database d
where d.datname = current_database();

-- B. LE GESTE (pg_stat_statements seulement ; pg_stat_database n'est PAS remis à zéro,
--    ses compteurs de fichiers temporaires servent de point de comparaison).
select extensions.pg_stat_statements_reset();

-- C. Contrôle : le reset est daté de maintenant.
select stats_reset, dealloc from extensions.pg_stat_statements_info;

-- ── JOUR J+7 : LE RELEVÉ (lecture seule) ──────────────────────────────────────
-- D. Top 20 (Q2.05 de 7-audit-lecture-prod.sql, texte porté à 400 caractères,
--    littéraux, uuid et e-mails masqués comme dans Q2.05).
select row_number() over (order by s.total_exec_time desc) as rang,
       pg_get_userbyid(s.userid) as role, s.calls as appels,
       round(s.total_exec_time::numeric) as ms_total, round(s.mean_exec_time::numeric, 2) as ms_moyen,
       s.temp_blks_written as blocs_temp_ecrits,
       round((100 * s.total_exec_time / nullif(sum(s.total_exec_time) over (), 0))::numeric, 1) as pct_temps,
       left(regexp_replace(regexp_replace(regexp_replace(regexp_replace(s.query,
            '''(?:[^'']|'''')*''', '''?''', 'g'),
            '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '{uuid}', 'gi'),
            '[^[:space:]'',"]+@[^[:space:]'',"]+', '{email}', 'g'),
            '[[:space:]]+', ' ', 'g'), 400) as requete
from extensions.pg_stat_statements s
where s.dbid = (select oid from pg_database where datname = current_database())
order by s.total_exec_time desc limit 20;

-- E. Part de Realtime (le défaut 8 du lot « lenteur » : 45 % du temps au 06.11).
select round((100 * sum(total_exec_time) filter (where query ilike '%realtime.%' or query ilike '%wal2json%' or query ilike '%list_changes%')
             / nullif(sum(total_exec_time), 0))::numeric, 1) as pct_realtime,
       sum(temp_blks_written) as blocs_temp_ecrits_total
from extensions.pg_stat_statements
where dbid = (select oid from pg_database where datname = current_database());

-- F. Fichiers temporaires depuis la photo A (soustraire les valeurs de A).
select now(), temp_files, temp_bytes from pg_stat_database where datname = current_database();

-- G. pg_cron (absent de l'audit 7, 8-analyse §5). Mesure du 06.11 : 10 tâches actives, et c'est le compte
--    ATTENDU, pas 13 : event-log-partitionen, erinnerungen-verarbeiten et dokumente-ablauf sont dormantes
--    EXPRÈS (20260925090100 l.18-21 : deux d'entre elles créent des pushes, leur planification est une
--    décision à part). Les partitions sont créées par g6-event-log-pflege (20261104030600 l.229).
--    Avec 150300 posée, il y en aura 11 (aufbewahrung-inventar).
select jobname, schedule, active, left(command, 80) as commande from cron.job order by jobname;
select j.jobname, d.status, count(*) as passages, max(d.start_time) as dernier,
       max(d.end_time - d.start_time) as duree_max
from cron.job_run_details d join cron.job j using (jobid)
where d.start_time > now() - interval '3 days'
group by 1, 2 order by 1, 2;

-- H. Point 7 (role_permissions) : compteurs NON remis à zéro par B ; comparer à la mesure M7 (différence = la semaine).
select seq_scan, idx_scan, n_live_tup from pg_stat_user_tables where relid = 'public.role_permissions'::regclass;
