-- KIT M6.PERF · durées serveur des appels de la frise 2 — SELECT seul, prod, par M6. Pas de pg_stat_reset.
select left(regexp_replace(query, '\s+', ' ', 'g'), 90) as requete, calls,
       round(mean_exec_time::numeric, 1) as moy_ms, round(max_exec_time::numeric, 1) as max_ms
from pg_stat_statements
where query ~* '(kv_zeilen_lesen|kv_zeilen_setzen|chat_faden_bilanz|glocke_meldungen|glocke_unveraendert_lesen|kv_tabellen_lesen_versioniert|plan_woche_schreiben_zeile)'
order by calls desc limit 20;
