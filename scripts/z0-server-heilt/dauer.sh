#!/usr/bin/env bash
# Z0 · 24.12.2026 — combien de temps met le gardien avec 74 tâches et 6 000 passages dans l'historique ? Avant et après 20261224008200.
#   VRAI PostgreSQL + pg_cron, local, tout est inventé.   bash scripts/z0-server-heilt/dauer.sh
set -u; B=/usr/lib/postgresql/16/bin; PORT=${PORT:-5535}; D=/home/zpg/d3
id zpg >/dev/null 2>&1 || useradd -m zpg; rm -rf $D; als() { su zpg -c "$1"; }
q() { psql -h 127.0.0.1 -p $PORT -U postgres -d postgres -AtX -v ON_ERROR_STOP=1 "$@"; }
als "$B/initdb -D $D -U postgres -A trust >/dev/null"
als "printf \"port=$PORT\nunix_socket_directories='/home/zpg'\nshared_preload_libraries='pg_cron'\ncron.database_name='postgres'\ncron.host='127.0.0.1'\n\" >> $D/postgresql.conf"
als "$B/pg_ctl -D $D -l /home/zpg/log3 -w start >/dev/null"; trap 'als "$B/pg_ctl -D $D -m immediate stop >/dev/null"; rm -rf $D' EXIT
q -q <<'S'
create extension pg_cron; create role anon; create role authenticated; create role service_role;
create table public.app_config (key text primary key, value jsonb); insert into public.app_config values ('read_from', '{"server:selbstheilung_1224":"an"}');
create function public.tagesbericht_ablauf_konto() returns text language sql as $$ select 'leitung' $$;
S
q -q -f supabase/migrations/20261224005700_server_selbstheilung_1224.sql
q -q -c "select cron.schedule('probe-' || g, '0 3 1 1 *', 'select 1') from generate_series(1, 72) g" >/dev/null
q -q -c "update cron.job set active = false where jobname like 'server-heilung-%'"   # le banc appelle le gardien lui-même
q -q -c "insert into cron.job_run_details (jobid, runid, job_pid, database, username, command, status, return_message, start_time, end_time) select j.jobid, nextval('cron.runid_seq'), 1, 'postgres', 'postgres', 'select 1', 'succeeded', '', now() - interval '2 hours' + g * interval '1 second', now() - interval '2 hours' + g * interval '1 second' from generate_series(1, 6000) g join lateral (select jobid from cron.job where jobname = 'probe-' || (1 + g % 72)) j on true"
mess() { q -c "select public.server_heilung_waechter()" >/dev/null; q -c "do \$\$ declare t timestamptz := clock_timestamp(); r jsonb; a text := ''; begin for i in 1..5 loop r := public.server_heilung_waechter(); end loop; raise notice '% : % ms par passage, dernier %', '$1', round(extract(epoch from clock_timestamp() - t) * 200), r; end \$\$" 2>&1 | grep -o "[^ ]* : .*"; }
mess avant; q -c "select count(*) || ' cas, ' || (select count(*) from public.server_heilung_stand) || ' tâches' from public.server_heilung_fall"
q -q -f supabase/migrations/20261224008200_server_heilung_leichter_1224.sql
mess après; q -c "select count(*) || ' cas, ' || (select count(*) from public.server_heilung_stand) || ' tâches' from public.server_heilung_fall"
