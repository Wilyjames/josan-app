-- LECTURE SEULE (COORD2) : combien durent les lectures groupées du Mitarbeiter sur la vraie base ? Rien n'est écrit, aucune donnée de personne n'est rendue.
select left(regexp_replace(query, '\s+', ' ', 'g'), 90) as appel, calls as appels, round(mean_exec_time::numeric) as moyenne_ms,
       round(max_exec_time::numeric) as pire_ms, round((shared_blks_read / greatest(calls, 1))::numeric) as pages_lues_par_appel
  from extensions.pg_stat_statements
 where query ilike '%app_state_eigen_viele_lesen%' or query ilike '%app_state_eigen_lesen%'
 order by total_exec_time desc limit 10;
select key, octet_length(value) as octets from public.app_state where key in ('state:antraege', 'state:unterkunft');
