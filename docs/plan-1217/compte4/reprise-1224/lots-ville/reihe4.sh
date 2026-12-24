#!/bin/bash
until grep -q ENDE4 /tmp/claude-0/s/414782769455/scratchpad/ess1/stand4.txt && grep -q ENDEVT /tmp/claude-0/s/414782769455/scratchpad/vt/stand.txt; do sleep 5; done
cd /home/user/busp/docs/plan-1217/planspiel-direkt-1223/seite && JOSAN_APP=/home/user/qma bash abnahme/reihe.sh 4132b56358 /tmp/claude-0/s/414782769455/scratchpad/reihe4 390 1440
