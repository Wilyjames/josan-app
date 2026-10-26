select (select stats_reset::text from extensions.pg_stat_statements_info) since,
 (select pg_size_pretty(pg_total_relation_size('public.app_state'))) app_state_size,
 (select (n_tup_upd+n_tup_ins)::text from pg_stat_user_tables where relid='public.app_state'::regclass) app_state_writes,
 (select count(*) from pg_stat_activity) conns;
