#!/usr/bin/env bash
# setzen.sh <monde> <clé=valeur>... puis cmp paie
W=$1; shift; cd /home/user/wt-cmp || exit 9
for kv in "$@"; do k=${kv%%=*}; v=${kv#*=}
  node scripts/v10/balayage/sql-mondes.mjs $W "update public.app_config set value = value || jsonb_build_object('$k','$v') where key='read_from';" >/dev/null 2>&1
  r=$(node scripts/v10/balayage/sql-mondes.mjs $W "begin transaction read only; select value->>'$k' v from public.app_config where key='read_from'; rollback;" 2>&1 | tr -d '\n ')
  [[ "$r" == *"\"v\":\"$v\""* ]] && echo "$(date -u +%T)Z $W $k = $v" || { echo "ÉCHEC $W $k ($r)"; exit 2; }
done
for i in 1 2; do r=$(timeout 600 node scripts/daten/cmp-paie-nov.mjs afd5b1e51c afd5b1e51c --monde $W --monat 2026-11 2>&1 | grep -E '^après|VERDICT|CMP-E' | tr '\n' ' '); [[ "$r" == *IDENTIQUE* ]] && break; done; echo "cmp $W : $r"
