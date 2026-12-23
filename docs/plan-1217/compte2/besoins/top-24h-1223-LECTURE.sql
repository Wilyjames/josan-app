-- C2-VITESSE-SERVEUR (23.12.2026) : LECTURE SEULE, production. Les plus chères, sans valeurs (pg_stat_statements les remplace par $1 ; ce qui reste entre apostrophes est masqué).
-- P0 : depuis quand les compteurs courent (ils cumulent depuis cette date, pas depuis 24 h).
select stats_reset, now() - stats_reset as depuis from pg_stat_statements_info;
-- P1 : à lancer deux fois, à une heure d'écart au moins ; la différence de « appels » et « total_ms » par queryid donne la période récente.
select s.queryid, r.rolname as role, s.calls as appels, round(s.total_exec_time::numeric) as total_ms, round(s.mean_exec_time::numeric, 1) as moyenne_ms, round(s.max_exec_time::numeric) as pire_ms,
       round(s.rows::numeric / nullif(s.calls, 0), 1) as lignes, s.shared_blks_read as blocs_lus, s.temp_blks_written as blocs_temp,
       left(regexp_replace(regexp_replace(s.query, '''[^'']*''', '''…''', 'g'), '\s+', ' ', 'g'), 220) as requete
  from pg_stat_statements s join pg_roles r on r.oid = s.userid where s.dbid = (select oid from pg_database where datname = current_database())
 order by s.total_exec_time desc limit 25;
-- P2 : ce que l'écran demande et qui dépasse 500 ms en moyenne.
select s.queryid, r.rolname as role, s.calls as appels, round(s.mean_exec_time::numeric) as moyenne_ms, round(s.max_exec_time::numeric) as pire_ms,
       left(regexp_replace(regexp_replace(s.query, '''[^'']*''', '''…''', 'g'), '\s+', ' ', 'g'), 220) as requete
  from pg_stat_statements s join pg_roles r on r.oid = s.userid where s.dbid = (select oid from pg_database where datname = current_database()) and r.rolname in ('authenticated', 'authenticator', 'anon') and s.mean_exec_time > 500
 order by s.total_exec_time desc limit 25;
