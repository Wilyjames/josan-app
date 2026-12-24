#!/bin/bash
# posen.sh <ref> : die sieben Server-Migrationen in ihrer Reihenfolge ; hält beim ersten Fehler
set -o pipefail
S=/tmp/claude-0/s/431028195639/scratchpad; for f in 134000_v2_erinnerung_lauf_schnell_1223 135000_waechter_ablauf_gemerkt_1223 620000_carte_ohne_kompression_1223 621000_lesbar_plan_behalten_1223 622000_kv_zeilen_lesen_ein_gang_1223 623000_zwilling_fakten_melden_auf_einmal_1223 624000_verlauf_hp_plan_behalten_1223; do
  v=20261223${f%%_*}; n=${f#*_}; echo "--- $v $n $(date +%H:%M:%S)"; node $S/bus/docs/plan-1217/outils/mig.mjs $1 $S/prod/srv/mig/$v"_"$n.sql $v $n 2>&1 | cut -c1-200 || { echo "HALT bei $v"; exit 1; }; done; echo "fertig $(date +%H:%M:%S)"
