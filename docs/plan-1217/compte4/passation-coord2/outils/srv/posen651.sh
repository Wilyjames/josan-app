#!/bin/bash
# posen651.sh <ref> : 20261223651000, vorher und nachher derselbe Fingerabdruck über 5 Tage ; nur Zahlen
set -o pipefail
S=/tmp/claude-0/s/431028195639/scratchpad; O=$S/bus/docs/plan-1217/outils
P="begin read only; do \$p\$ declare t0 timestamptz := clock_timestamp(); v text; n int; begin select count(*), md5(string_agg(x, '|' order by g, o)) into n, v from (select g, o, row(s.quelle_id, s.an, s.typ, s.prioritaet, s.titel, s.text, s.ziel, s.daten)::text x from unnest(array['2026-12-01','2026-12-23','2026-12-24','2026-12-31','2027-01-15']::date[]) g, lateral public.dok_ablauf_ma_soll(g) with ordinality s(quelle_id, an, typ, prioritaet, titel, text, ziel, daten, o)) y; raise exception 'ERG % Zeilen % in % ms', n, left(coalesce(v,'-'), 16), (extract(epoch from clock_timestamp() - t0) * 1000)::int; end \$p\$; rollback;"
erg() { node $O/qfull.mjs $1 "$P" 2>&1 | tr '\n' ' ' | sed 's/.*ERG //; s/CONTEXT.*//; s/\\n.*//' | cut -c1-120; echo; }
echo "vor $(date +%H:%M:%S) : $(erg $1)"
node $O/mig.mjs $1 $S/prod/srv/mig650/20261223651000_dok_ablauf_schnell_1223.sql 20261223651000 dok_ablauf_schnell_1223 2>&1 | cut -c1-200 || { echo HALT; exit 1; }
echo "nach $(date +%H:%M:%S) : $(erg $1)"
