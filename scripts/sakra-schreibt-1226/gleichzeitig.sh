#!/bin/bash
# ZWILLING-SMART-4 · 26.12.2026 — ZWEI SAKRAS SENDEN WIRKLICH GLEICHZEITIG (Postgres 16, eigener Wegwerf-Cluster, alles erfunden ; keine Datenbank von Josan).
#   bash scripts/sakra-schreibt-1226/gleichzeitig.sh [Sendungen je Person, 40]
# Die Migration 20261226010100 läuft, wie sie ist ; was sie um sich herum ruft (Konto, Akte, Plan), ist hier ein Ersatz : geprüft wird das Schloss, nicht das Recht (das prüft der PGlite-Test).
set -euo pipefail; N=${1:-40}; HIER=$(cd "$(dirname "$0")/../.." && pwd); PG=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); chmod 777 "$D"; L=postgres; [ "$(id -u)" = 0 ] || L=$(id -un)
als() { if [ "$(id -u)" = 0 ]; then (cd /; runuser -u "$L" -- "$@"); else "$@"; fi; }
als "$PG/initdb" -D "$D/d" -A trust -U postgres >/dev/null; als "$PG/pg_ctl" -D "$D/d" -o "-k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
trap 'als "$PG/pg_ctl" -D "$D/d" -m immediate stop >/dev/null; rm -rf "$D"' EXIT
sql() { psql -h "$D" -U postgres -qAt -v ON_ERROR_STOP=1 "$@"; }
sql <<'S'
create role anon; create role authenticated; create role service_role; create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb ->> 'sub', '')::uuid $$;
create table public.app_state (key text primary key, value text, version bigint, updated_at timestamptz);
create table public.app_state_ma_zellen (key text, bi int, d int, pi int, name text, maid text, funktion text, zweit text, nk text); create table public.app_state_ma_zellen_stand (key text primary key, version bigint);
create table public.team_gruppen_anhaenge (ort text, nachricht text, von uuid, name text, mime text, groesse int); create table public.mitarbeiter (id uuid, name text, deleted_at timestamptz);
create function public.app_state_ma_sitzung() returns boolean language sql stable as $$ select auth.uid() is not null $$; create function public.team_ma_konto(p uuid) returns boolean language sql stable as $$ select true $$;
create function public.app_state_ma_akte(out ma_id text, out ma_name text) language sql stable as $$ select right(auth.uid()::text, 1), 'person ' || right(auth.uid()::text, 1) $$;
create function public.app_state_ma_ist_sakra(p text) returns boolean language sql immutable as $$ select p like '150%' $$; create function public.app_state_ma_json(p text) returns jsonb language sql immutable as $$ select p::jsonb $$;
create function public.app_state_ma_woche_zellen(p jsonb) returns table (bi int, d int, pi int, name text, maid text, funktion text, zweit text) language sql immutable as $$ select 0, 0, 0, ''::text, ''::text, ''::text, ''::text where false $$;
create function public.app_state_ma_namensschluessel(p text) returns text language sql immutable as $$ select lower(p) $$; create function public.ma_von_source(p text) returns uuid language sql immutable as $$ select null::uuid $$;
create function public.app_state_ma_sakrakanal_sicht(p jsonb, a text, b text) returns jsonb language sql immutable as $$ select p $$;
insert into public.app_state values ('plan:week:x', '{}', 1, now()), ('app:stammdaten', '{"mitarbeiter": [{"id": "1", "name": "Person 1"}, {"id": "2", "name": "Person 2"}]}', 1, now());
insert into public.app_state_ma_zellen_stand values ('plan:week:x', 1); insert into public.app_state_ma_zellen values ('plan:week:x', 0, 0, 0, 'Person 1', '1', '150 SA', null, 'person 1'), ('plan:week:x', 0, 0, 1, 'Person 2', '2', '150 SA', null, 'person 2');
S
sql -f "$HIER/supabase/migrations/20261226010100_sakra_schreibt_im_kanal_1226.sql"
lauf() { for i in $(seq 1 "$N"); do echo "select set_config('request.jwt.claims', '{\"sub\": \"00000000-0000-4000-8000-00000000000$1\"}', false); select public.sakra_kanal_schreiben('ruf-$1-000$i', 'P$1 N$i'); select public.sakra_kanal_gelesen();"; done | sql >/dev/null; }
lauf 1 & A=$!; lauf 2 & B=$!; wait $A; wait $B   # die Zeile gibt es noch nicht : auch ihre Geburt ist ein Wettlauf
sql -c "with m as (select x, n from public.app_state, jsonb_array_elements(value::jsonb -> 'messages') with ordinality e(x, n) where key = 'state:sakrakanal') select case when count(*) = 2 * $N and count(distinct x ->> 'text') = 2 * $N then 'OK   ' else 'ROT  ' end || count(*) || ' von ' || 2 * $N || ' Nachrichten, ' || (select count(*) from (select x ->> 'vonId' <> lag(x ->> 'vonId') over (order by n) w from m) q where w) || ' Mal abwechselnd' from m"
# Und eine Sendung, die auf eine offene wartet : die zweite sieht die erste, statt sie zu überschreiben.
(echo "select set_config('request.jwt.claims', '{\"sub\": \"00000000-0000-4000-8000-000000000001\"}', false); begin; select public.sakra_kanal_schreiben('ruf-1-offen', 'erste'); select pg_sleep(1.5); commit;" | sql >/dev/null) & sleep 0.5; T=$(date +%s%N)
echo "select set_config('request.jwt.claims', '{\"sub\": \"00000000-0000-4000-8000-000000000002\"}', false); select public.sakra_kanal_schreiben('ruf-2-offen', 'zweite');" | sql >/dev/null; W=$(( ($(date +%s%N) - T) / 1000000 )); wait
sql -c "select case when string_agg(x ->> 'text', ',' order by n) = 'erste,zweite' and $W > 600 then 'OK   ' else 'ROT  ' end || string_agg(x ->> 'text', ', ' order by n) || ' · die zweite wartete $W ms' from public.app_state, jsonb_array_elements(value::jsonb -> 'messages') with ordinality e(x, n) where key = 'state:sakrakanal' and x ->> 'clientRequestId' like '%offen'"
