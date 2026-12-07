#!/usr/bin/env bash
# cle-an.sh <sha-front> <cle>... : allume les clés en staging puis en prod, puis cmp paie dans les deux mondes
SHA=$1; shift; cd /home/user/wt-cmp || exit 9
OBJ=$(for k in "$@"; do printf "'%s','an'," "$k"; done | sed 's/,$//')
RET=$(for k in "$@"; do printf "'%s',value->>'%s'," "$k" "$k"; done | sed 's/,$//')
for m in staging production; do
  echo "$m $(date -u +%H:%M:%SZ) $(node scripts/v10/balayage/sql-mondes.mjs $m "update public.app_config set value = value || jsonb_build_object($OBJ) where key='read_from' returning jsonb_build_object($RET) as k;" 2>&1 | tr -d '\n ' | grep -o '"k":{[^}]*}')"
done
for m in staging production; do
  echo "cmp $m $(node scripts/daten/cmp-paie-nov.mjs 9686091ea6 $SHA --monde $m --monat 2026-11 | tail -2 | tr '\n' ' ' | grep -oE 'md5 [0-9a-f]+|VERDICT : [A-Z]+' | tr '\n' ' ')"
done
