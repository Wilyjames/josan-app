#!/usr/bin/env bash
# MODÈLE (session d origine) : remplacer S= par TON scratchpad ; S/piege = scripts/profils-1111 de m2/piege-proxys-1112 @497c453ffc ; S/chrome-bloque = #!/bin/sh exit 127
S=/tmp/claude-0/-home-user-josan-app/2f61fbbb-d9a7-5fa1-aebb-1ac2e5520bc8/scratchpad
export W=/home/user/wt-d3 R=res-d3s
for t in $S/tr-d3/k*; do [ -f $S/res-d3s/$(basename $t)/res.json ] && continue; bash $S/tranche2.sh $t; echo "$(date -u +%H:%M:%S) $(basename $t) $(tail -1 $S/res-d3s/$(basename $t)/out.log) $(grep -o 'tentatives sortantes : [0-9]*' $S/res-d3s/$(basename $t)/out.log | tail -1)" >> $S/suite-d3-journal.txt; done
echo FIN >> $S/suite-d3-journal.txt
