-- SRV2-SCHNELL (24.12.2026, compte 4) : LECTURE SEULE, pour COORD2. Où passe le temps de la base AUJOURD'HUI, pas depuis le 22.10.
-- Aucune donnée : des noms de fonctions, de tâches et de tables, des nombres, des durées. Les textes entre apostrophes sont masqués.
-- Une seule fois suffit pour J1 : je soustrais le relevé du 23.12. 16:09 (compte2/besoins/top-24h-1223-RESULTATS.md).
-- Résultat attendu dans prets/SRV2-SCHNELL-jour-prod.txt

-- J0 : heure de la lecture, départ des compteurs
select now() as lu_le, stats_reset from pg_stat_statements_info;

-- J1 : par fonction appelée, toutes variantes réunies (même calcul que le relevé d'hier), les 80 plus chères
select f as fonction, sum(calls) as appels, round(sum(total_exec_time)::numeric) as total_ms, round((sum(total_exec_time) / nullif(sum(calls), 0))::numeric, 1) as moyenne_ms
  from (select s.calls, s.total_exec_time,
               coalesce((regexp_match(s.query, '"?public"?\."?([a-z0-9_]+)"?\s*\('))[1], left(regexp_replace(regexp_replace(s.query, '''[^'']*''', '''…''', 'g'), '\s+', ' ', 'g'), 90)) as f
          from pg_stat_statements s where s.dbid = (select oid from pg_database where datname = current_database())) x
 group by f order by sum(total_exec_time) desc limit 80;

-- J2 : les demandes nées depuis hier (nouveaux textes : leurs moyennes sont celles d'aujourd'hui)
select left(regexp_replace(regexp_replace(s.query, '''[^'']*''', '''…''', 'g'), '\s+', ' ', 'g'), 160) as demande, s.calls as appels, round(s.total_exec_time::numeric) as total_ms, round(s.mean_exec_time::numeric, 1) as moyenne_ms, s.stats_since
  from pg_stat_statements s where s.dbid = (select oid from pg_database where datname = current_database()) and s.stats_since > now() - interval '24 hours'
 order by s.total_exec_time desc limit 25;

-- J3 : les tâches de l'horloge, vingt-quatre heures : combien de fois, combien de secondes, la plus longue
select coalesce(j.jobname, 'tâche ' || d.jobid) as tache, count(*) as fois, round(extract(epoch from sum(d.end_time - d.start_time))::numeric, 1) as secondes,
       round(extract(epoch from max(d.end_time - d.start_time))::numeric, 2) as pire_s, count(*) filter (where d.status <> 'succeeded') as pas_reussies
  from cron.job_run_details d left join cron.job j on j.jobid = d.jobid
 where d.start_time > now() - interval '24 hours' and d.end_time is not null group by 1 order by 3 desc limit 25;

-- J4 : l'écoute en direct (la plus grosse dépense du relevé d'hier : 7,6 millions de lectures) : quelles tables sont écoutées, par combien d'abonnements
select s.entity::text as "table", count(*) as abonnements, count(distinct s.claims ->> 'sub') as comptes, count(*) filter (where cardinality(s.filters) = 0) as sans_filtre
  from realtime.subscription s group by 1 order by 2 desc;
select schemaname || '.' || tablename as publiee from pg_publication_tables where pubname = 'supabase_realtime' order by 1;

-- J5 : les tables les plus écrites (chaque ligne écrite réveille l'écoute et les gardes)
select relname as "table", n_tup_ins as creees, n_tup_upd as changees, n_tup_del as retirees, n_live_tup as lignes
  from pg_stat_user_tables where schemaname = 'public' order by n_tup_ins + n_tup_upd + n_tup_del desc limit 25;
