#!/bin/bash
# posen650.sh <ref> : nächtliche Sicherung mit dem alten Magasin (20261223650000), dann das Foto von heute ergänzen ; nur Zahlen, keine Werte
set -o pipefail
S=/tmp/claude-0/s/431028195639/scratchpad; O=$S/bus/docs/plan-1217/outils; D=$S/prod/srv/mig650
q() { node $O/qfull.mjs $1 "$2" 2>&1 | tail -1 | cut -c1-900; }
echo "--- vorher $(date +%H:%M:%S)"
q $1 "select pg_size_pretty(pg_database_size(current_database())) base, (select count(*) from public.app_state) schluessel, (select pg_size_pretty(sum(octet_length(value))) from public.app_state) text, (select count(*) from public.sicherungen where source_key = 'taeglich|' || (now() at time zone 'Europe/Berlin')::date) fotos_heute, (select md5(replace(prosrc, E'\r','')) from pg_proc where proname='sicherung_taeglich') m1, (select md5(replace(prosrc, E'\r','')) from pg_proc where proname='sicherung_export_tabellen') m2"
echo "--- 650000 $(date +%H:%M:%S)"
node $O/mig.mjs $1 $D/20261223650000_sicherung_altes_magasin_1223.sql 20261223650000 sicherung_altes_magasin_1223 2>&1 | cut -c1-240 || { echo HALT; exit 1; }
echo "--- Foto von heute ergänzen $(date +%H:%M:%S)"
q $1 "set statement_timeout='280s'; with a as (select clock_timestamp() t) select (public.sicherung_kv_schreiben(id))::text kv, (public.sicherung_einstellungen_schreiben(id))::text einst, round(extract(epoch from clock_timestamp() - (select t from a))::numeric, 1) sek from public.sicherungen where source_key = 'taeglich|' || (now() at time zone 'Europe/Berlin')::date"
echo "--- nachher $(date +%H:%M:%S)"
q $1 "select s.source_key, s.ausgelassen, k.anzahl schluessel, pg_size_pretty(k.bytes) magasin, pg_size_pretty(k.bytes_neu) neu, (select count(*) from jsonb_object_keys(k.tabellen)) einstellungen, pg_size_pretty(pg_total_relation_size('public.sicherung_kv_werte')) platz, pg_size_pretty(pg_database_size(current_database())) base from public.sicherungen s left join public.sicherung_kv k on k.sicherung_id = s.id where s.art::text = 'taeglich' order by s.erstellt_am desc limit 1"
