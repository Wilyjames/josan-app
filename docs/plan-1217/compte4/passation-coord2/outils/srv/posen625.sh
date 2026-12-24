#!/bin/bash
# posen625.sh <ref> : SRV2 625000, 626000, 628000, 629000 ; vorher und nachher derselbe Fingerabdruck ; hält beim ersten Fehler
set -o pipefail
S=/tmp/claude-0/s/431028195639/scratchpad; D=$S/prod/srv; O=$S/bus/docs/plan-1217/outils; K=${1:0:4}
erg() { node $O/qfull.mjs $1 "$(cat $D/gleich625.sql)" 2>&1 | tr '\n' ' ' | sed 's/.*ERG //; s/CONTEXT.*//; s/\\n/\n/g'; }
echo "--- vor $(date +%H:%M:%S)"; erg $1 | tee $D/g625-$K-vor.txt
for f in 625000_netz_schutz_memo_in_faechern_1223 626000_autopilot_plan_behalten_1223 628000_dossier_profil_einmal_1223 629000_rollen_einmal_1223; do
  v=20261223${f%%_*}; n=${f#*_}; echo "--- $v $n $(date +%H:%M:%S)"; node $O/mig.mjs $1 $D/mig625/$v"_"$n.sql $v $n 2>&1 | cut -c1-220 || { echo "HALT bei $v"; exit 1; }; done
echo "--- nach $(date +%H:%M:%S)"; erg $1 | tee $D/g625-$K-nach.txt
echo "--- Unterschied ohne Zeiten :"; diff <(sed 's/ -\{0,1\}[0-9]*ms//g' $D/g625-$K-vor.txt) <(sed 's/ -\{0,1\}[0-9]*ms//g' $D/g625-$K-nach.txt) && echo "gleiche Antworten"
