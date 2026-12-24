#!/usr/bin/env bash
# Z0 · 24.12.2026 — la migration 20261224005700 sur un VRAI PostgreSQL avec le VRAI pg_cron (local, tout est inventé, rien ne sort de la machine). ~15 min.
#   apt-get install -y postgresql-16-cron ; bash scripts/z0-server-heilt/echt.sh <dossier de travail>
set -u; W=${1:?dossier}; B=/usr/lib/postgresql/16/bin; PORT=${PORT:-5533}; MIG=supabase/migrations/20261224005700_server_selbstheilung_1224.sql; INV=supabase/rollback/20261224005700_server_selbstheilung_1224_inverse.sql
id zpg >/dev/null 2>&1 || useradd -m zpg; mkdir -p "$W"; rm -rf /home/zpg/d; als() { su zpg -c "$1"; }
q() { psql -h 127.0.0.1 -p $PORT -U postgres -d postgres -AtX -v ON_ERROR_STOP=1 "$@"; }
als "$B/initdb -D /home/zpg/d -U postgres -A trust >/dev/null"
als "printf \"port=$PORT\nunix_socket_directories='/home/zpg'\nshared_preload_libraries='pg_cron'\ncron.database_name='postgres'\ncron.host='127.0.0.1'\n\" >> /home/zpg/d/postgresql.conf"
start() { als "$B/pg_ctl -D /home/zpg/d -l /home/zpg/log -w start >/dev/null"; }; start
trap 'als "$B/pg_ctl -D /home/zpg/d -m immediate stop >/dev/null"' EXIT
rot=0; ist() { if [ "$2" == "$3" ]; then echo "ok   $1"; else echo "ROT  $1 : « $2 » statt « $3 »"; rot=1; fi; }
q -q <<'S'
create extension pg_cron; create role anon; create role authenticated; create role service_role;
create table public.app_config (key text primary key, value jsonb); insert into public.app_config values ('read_from', '{}');
create function public.tagesbericht_ablauf_konto() returns text language sql as $$ select 'leitung' $$;
create table public.effekt (wer text, soll timestamptz, am timestamptz default clock_timestamp());   -- « un courrier dans la file »
create sequence public.z_rate; create sequence public.z_lex; create sequence public.z_langsam;                         -- une séquence compte les essais, même annulés
create function public.rate_ticken(p timestamptz) returns void language plpgsql as $$ begin insert into public.effekt values ('rate', p); if nextval('public.z_rate') < 3 then raise exception 'kaputt'; end if; end $$;
create function public.lex_ticken() returns void language plpgsql as $$ begin perform nextval('public.z_lex'); raise exception 'kaputt'; end $$;
create function public.langsam() returns void language plpgsql as $$ begin insert into public.effekt values ('langsam', now()); perform nextval('public.z_langsam'); if (select last_value from public.z_langsam) = 1 then raise exception 'kaputt'; end if; perform pg_sleep(100); end $$;
create function public.takt() returns void language sql as $$ insert into public.effekt values ('takt', now()) $$;
S
LEICHT=supabase/migrations/20261224008200_server_heilung_leichter_1224.sql   # le gardien plus léger : mêmes décisions, tout le banc le rejoue
q -q -f $MIG && q -q -f $MIG; [ -f $LEICHT ] && q -q -f $LEICHT; ist "la migration se rejoue sans doublon" "$(q -c "select count(*) from cron.job")" 2
plan() { q -c "select extract(minute from now() at time zone 'GMT' + interval '$1')::int || ' ' || extract(hour from now() at time zone 'GMT' + interval '$1')::int || ' * * *'"; }
P=$(plan '2 min')
q -q -c "select cron.schedule('probe-rate','$P','select public.rate_ticken(now())'), cron.schedule('probe-lexoffice','$P','select public.lex_ticken()'), cron.schedule('probe-langsam','$P','select public.langsam()'), cron.schedule('probe-takt','* * * * *','select public.takt()'), cron.schedule('probe-aus','$P','select public.rate_ticken(now())')" >/dev/null
q -q -c "update cron.job set active = false where jobname = 'probe-aus'"
ist "clé éteinte : le gardien ne fait rien" "$(q -c 'select public.server_heilung_waechter()')" '{"aus": true}'
q -q -c "update public.app_config set value = '{\"server:selbstheilung_1224\":\"an\"}'"
for i in $(seq 1 130); do sleep 10; [ "$(q -c "select count(*) from public.server_heilung_fall where ende='nachgeholt' and name in ('probe-rate','probe-langsam')")" == 2 ] && break; done
q -c "select name, grund, versuche, zustand, coalesce(ende,'-'), to_char(seit,'HH24:MI:SS'), to_char(zu_am,'HH24:MI:SS') from public.server_heilung_fall order by id" | tee "$W/faelle.txt"
ist "ratée deux fois, réussie au deuxième rejeu : un seul effet" "$(q -c "select count(*) from public.effekt where wer='rate'")" 1
ist "trois essais en tout" "$(q -c 'select last_value from public.z_rate')" 3
ist "l'effet porte l'heure du passage manqué" "$(q -c "select e.soll = f.soll from public.effekt e, public.server_heilung_fall f where e.wer='rate' and f.name='probe-rate'")" t
ist "Lexoffice : un seul essai, aucun rejeu" "$(q -c "select (select last_value from public.z_lex) || '/' || (select versuche from public.server_heilung_fall where name='probe-lexoffice')")" "1/0"
ist "une tâche lente (100 s) : un seul effet" "$(q -c "select count(*) from public.effekt where wer='langsam'")" 1
ist "pendant ce temps, la tâche de chaque minute n'a pas manqué une minute" "$(q -c "select count(*) = extract(epoch from date_trunc('minute',max(am)) - date_trunc('minute',min(am)))/60 + 1 from public.effekt where wer='takt'")" t
ist "une tâche éteinte exprès : aucun cas" "$(q -c "select count(*) from public.server_heilung_fall where name='probe-aus'")" 0
# trop long : un passage qui dort est annulé, puis il attend son rejeu ; l'autre reste
q -q -c "select cron.schedule('probe-haengt','* * * * *','select pg_sleep(900)')" >/dev/null; for i in $(seq 1 14); do sleep 5; [ "$(q -c "select count(*) from cron.job_run_details d join cron.job j using (jobid) where jobname='probe-haengt' and status='running'")" == 1 ] && break; done
ist "avant la limite : rien n'est annulé" "$(q -c "select public.server_heilung_waechter(clock_timestamp() + interval '20 minutes') ->> 'abgebrochen'")" 0
ist "après la limite : annulé" "$(q -c "select public.server_heilung_waechter(clock_timestamp() + interval '31 minutes') ->> 'abgebrochen'")" 1
sleep 3; ist "le passage est bien fini" "$(q -c "select status from cron.job_run_details d join cron.job j using (jobid) where jobname='probe-haengt' order by runid limit 1")" failed
q -q -c "select cron.unschedule('probe-haengt')" >/dev/null
# coupure franche du serveur au milieu d'un rejeu
q -q -c "select setval('public.z_langsam', 1, false); delete from public.effekt where wer='langsam'; insert into public.server_heilung_fall (name,grund,seit,soll,versuche,zustand,freigegeben) values ('probe-langsam','fehlgeschlagen',now(),now(),1,'dran',clock_timestamp())" >/dev/null; q -q -c "select nextval('public.z_langsam')" >/dev/null
for i in $(seq 1 14); do sleep 5; [ "$(q -c "select count(*) from pg_stat_activity where query like '%server_heilung_lauf%' and wait_event='PgSleep'")" == 1 ] && break; done
als "$B/pg_ctl -D /home/zpg/d -m immediate stop >/dev/null"; start; ist "coupure au milieu : rien n'est resté" "$(q -c "select count(*) from public.effekt where wer='langsam'")" 0
q -q -c "select public.server_heilung_waechter(clock_timestamp() + interval '4 minutes')" >/dev/null; ist "le cas attend de nouveau" "$(q -c "select zustand from public.server_heilung_fall where name='probe-langsam' and zustand<>'zu'")" wartet
q -c "select public.server_heilung_lesen()" > "$W/lesen.json"
q -c "explain (analyze, costs off, timing off) select public.server_heilung_waechter()" | grep Execution
q -q -f $INV; ist "l'inverse retire tout" "$(q -c "select (select count(*) from pg_proc where proname like 'server\_%') || '/' || (select count(*) from cron.job where jobname like 'server-%')")" "0/0"
[ $rot == 0 ] && echo "ALLES GRÜN"; exit $rot
