#!/usr/bin/env bash
# allumer.sh <monde> <clé>... : met chaque clé à "an" dans app_config.read_from, relit, et lance le cmp paie (même SHA de part et d'autre)
W=$1; shift; cd /home/user/wt-cmp || exit 9
for k in "$@"; do
  node scripts/v10/balayage/sql-mondes.mjs $W "update public.app_config set value = value || jsonb_build_object('$k','an') where key='read_from'; select value->>'$k' v from public.app_config where key='read_from';" 2>&1 | tr -d '\n ' | grep -q '"v":"an"' && echo "$(date -u +%T)Z $W $k = an" || { echo "ÉCHEC $W $k"; exit 2; }
done
echo "cmp $W : $(timeout 600 node scripts/daten/cmp-paie-nov.mjs 08fbe1140e 08fbe1140e --monde $W --monat 2026-11 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')"
