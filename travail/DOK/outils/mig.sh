#!/bin/bash
# usage: mig.sh <monde> <fichier.sql> <tag>
M=$1; F=$2; O=/home/user/pose/$M-$3.txt; : > $O
cmp(){ (cd /home/user/wt-cmp && timeout 500 node scripts/daten/cmp-paie-nov.mjs 9686091ea6 dfa3a8d662 --monde $M --monat 2026-11 2>&1 | grep -E 'VERDICT|md5' | tail -2 | tr '\n' ' '); }
if [ -z "$SKIP_AVANT" ]; then v=$(cmp); echo "$(date -u +%T)Z AVANT $v" >> $O; echo "$v" | grep -q "VERDICT : IDENTIQUE" || { echo STOP-avant >> $O; exit 3; }; else echo "AVANT = APRÈS de la migration précédente" >> $O; fi
(cd /home/user/wt-cmp && node scripts/v10/balayage/migration-anwenden.mjs $M $F --anwenden) >> $O 2>&1; rc=$?; echo "rc=$rc" >> $O
v=$(cmp); echo "$(date -u +%T)Z APRÈS $v" >> $O; echo "$v" | grep -q "VERDICT : IDENTIQUE" || { echo STOP-apres >> $O; exit 5; }
[ $rc = 0 ] || exit 4
echo FINI >> $O
