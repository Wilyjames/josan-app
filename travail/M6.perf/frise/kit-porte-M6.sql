-- KIT M6.PERF · charge de la porte (kv_zeilen_lesen) avant/après 8030adcf8f.
-- SELECT seul, prod, joué par M6. Pas de pg_stat_reset : on mesure par DIFFÉRENCE de deux relevés.
-- Jouer 3 fois : (A) juste avant la pose, (B) juste après la pose, (C) 15 min après (B), sans rien changer.
-- Moyenne sur un intervalle = (total_ms2 - total_ms1) / (calls2 - calls1).
select now() as releve, substring(query from '(kv_zeilen_lesen|kv_tabellen_lesen_versioniert|kv_tabellen_lesen|chat_faden_bilanz)') as fonction,
       calls, round(total_exec_time::numeric, 0) as total_ms,
       round(mean_exec_time::numeric, 1) as moy_cumul_ms,
       round(stddev_exec_time::numeric, 1) as ecart_ms,
       round(max_exec_time::numeric, 0) as max_ms
from pg_stat_statements
where query ~* '(kv_zeilen_lesen|kv_tabellen_lesen|chat_faden_bilanz)'
order by calls desc limit 10;
-- p95 : pg_stat_statements ne la donne pas. Il faut l'extrait du journal d'API AVEC la durée par appel
-- (celui que M3.urgence a lu), filtré sur rpc/kv_zeilen_lesen, sur 15 min avant et 15 min après la pose :
-- format attendu « HH:MM:SS.mmm | durée_ms | statut | rpc/kv_zeilen_lesen », sans corps, sans clé.
