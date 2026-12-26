#!/bin/bash
# wartet, bis COORD4 oben in seiner Datei einen neuen Punkt schreibt ; druckt ihn und endet
cd /tmp/claude-0/s/982755148180/scratchpad/bus; F=docs/plan-1217/planspiel-direkt-1223/prets/COORD4.md
alt=$(git show origin/reprise/plan-1217:$F | sed -n 3p)
for i in $(seq 1 110); do git fetch -q origin reprise/plan-1217 2>/dev/null; neu=$(git show origin/reprise/plan-1217:$F | sed -n 3p); if [ "$neu" != "$alt" ]; then date +%H:%M:%S; git show origin/reprise/plan-1217:$F | sed -n 3,26p | cut -c1-1500; exit 0; fi; sleep 30; done; echo "keine Antwort nach 55 Minuten"
