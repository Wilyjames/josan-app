select calls, round(total_exec_time::numeric) total_ms from extensions.pg_stat_statements where query ilike '%pgrst_source%' and query ilike '%netz_zwilling_verlauf%' order by calls desc limit 1
