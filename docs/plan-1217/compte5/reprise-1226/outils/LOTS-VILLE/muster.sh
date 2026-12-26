#!/bin/bash
# baut die Musterseite aus dem Arbeitsstand (ohne Commit) : muster.sh <ziel>
S=/tmp/claude-0/s/414782769455/scratchpad; W=$1; rm -rf "$W/bus" "$W/bau"; mkdir -p $W/bus/docs/plan-1217/planspiel-direkt-1223; cd /home/user/busp/docs/plan-1217; cp -r planspiel-direkt-1223/seite planspiel-direkt-1223/muster $W/bus/docs/plan-1217/planspiel-direkt-1223/; mkdir -p $W/bus/docs/plan-1217/maquette-1222
git archive HEAD maquette-1222/echt | tar -x -C $W/bus/docs/plan-1217; cp $S/ap/muster-kern.sh $W/muster.sh; bash $W/muster.sh $W/bus $W/bau > $W/bau.txt 2>&1; tail -2 $W/bau.txt
