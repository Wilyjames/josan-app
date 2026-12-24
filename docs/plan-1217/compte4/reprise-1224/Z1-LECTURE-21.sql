-- Z1, lecture n° 21 (24.12.2026), pour COORD : ce que le serveur fait MAINTENANT (le total de la lecture 20 est un cumul de plusieurs jours), et les lectures de droits après 013400. LECTURE SEULE.
-- Environ 60 s : la première demande attend 45 s entre deux relevés. À jouer si possible quand des écrans du bureau sont ouverts. Des noms de fonctions, des nombres, des durées ; aucune valeur.
-- Résultat dans docs/plan-1217/compte4/reprise-1224/Z1-LECTURE-21-ERGEBNIS.txt.
begin transaction read only;
set local statement_timeout = '90s';
-- A · les 40 demandes qui ont coûté le plus pendant ces 45 secondes
with a as materialized (select userid, queryid, toplevel, calls, total_exec_time t from pg_stat_statements where dbid = (select oid from pg_database where datname = current_database())),
 p as materialized (select count(*) n, pg_sleep(45) from a),
 b as materialized (select s.* from p cross join lateral (select userid, queryid, toplevel, calls, total_exec_time t, mean_exec_time m, query from pg_stat_statements where dbid = (select oid from pg_database where datname = current_database()) and p.n >= 0 offset 0) s)
select b.userid::regrole::text as rolle, coalesce((regexp_match(b.query, '"public"\."([a-z0-9_]+)"'))[1], left(regexp_replace(b.query, '\s+', ' ', 'g'), 110)) as quoi, sum(b.calls - coalesce(a.calls, 0)) as appels, round(sum(b.t - coalesce(a.t, 0))::numeric, 1) as ms,
       round((sum(b.t - coalesce(a.t, 0)) / sum(b.calls - coalesce(a.calls, 0)))::numeric, 1) as ms_par_appel
  from b left join a using (userid, queryid, toplevel) where b.calls > coalesce(a.calls, 0) group by 1, 2 order by 4 desc limit 40;
-- B · les cinq portes de lecture, même relevé que la lecture 20 (24.12., 23:04) : la différence dit laquelle travaille encore
select now()::timestamp(0) as lu_le, m.porte, sum(s.calls) as appels, round(sum(s.total_exec_time)) as ms from pg_stat_statements s
  cross join lateral (select (regexp_match(s.query, '"public"\."(kv_zeilen_neu_lesen|kv_zeilen_lesen|kv_tabellen_lesen_versioniert|kv_tabellen_lesen|oeffnung_buendel_lesen)"'))[1] as porte) m
 where m.porte is not null group by 2 order by 3 desc;
-- C · la lecture 19 sera rejouée telle quelle (Z1-LECTURE-19.sql), après la pose de 20261224013400 : state:fuelreq était à 186 ms
rollback;
