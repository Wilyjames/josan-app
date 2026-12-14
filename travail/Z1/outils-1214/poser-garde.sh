#!/bin/bash
# poser-garde.sh monde sha fichier... : cmp paie IDENTIQUE exigé AVANT et APRÈS, sinon STOP (exit 3)
m=$1; sha=$2; shift 2
cmp(){ (cd /home/user/wt-cmp && timeout 500 node scripts/daten/cmp-paie-nov.mjs 9686091ea6 $sha --monde $m --monat 2026-11 2>&1 | grep VERDICT | tail -1); }
v=$(cmp); echo "AVANT $v"; echo "$v" | grep -q "VERDICT : IDENTIQUE" || { echo "STOP cmp avant"; exit 3; }
bash /tmp/claude-0/s/628077001018/scratchpad/poser2.sh $m "$@" || { echo "STOP pose"; exit 4; }
v=$(cmp); echo "APRÈS $v"; echo "$v" | grep -q "VERDICT : IDENTIQUE" || { echo "STOP cmp après"; exit 5; }
