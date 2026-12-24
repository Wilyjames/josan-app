#!/bin/bash
# après les bancs : vitest par paquets (deux morceaux à la fois), puis le lot « Fahrer », puis la série de la page
S=/tmp/claude-0/s/414782769455/scratchpad; V=$S/vt; mkdir -p $V; cd /home/user/qma
until grep -q ENDE3 $S/ess1/stand.txt; do sleep 5; done
p(){ a=$1; n=$2; shift 2; t=$(date +%s); bash $S/outils/bank2.sh $a vt/$n "$@" > $V/$n.txt 2>&1; echo "$n $(head -1 $V/$n.txt | cut -c1-80) $(grep -c 'MORCEAU SANS' $V/$n.txt) sans résultat, $(( $(date +%s)-t )) s" >> $V/stand.txt; }
p /home/user/qma fassung src/modules/planspielFassung src/modules/audit src/modules/dispoteam src/modules/tagesbericht/__tests__/vertretung-pglite.test.js
p /home/user/qma ps1215 src/modules/planspiel1215
p /home/user/fahr fahr src/modules/planspiel1215/host src/modules/planspiel1215/lesen src/modules/planspielFassung/direkt
p /home/user/qma regler src/modules/zwillingRegler src/modules/ketten src/modules/phasec
p /home/user/qma lib src/lib src/modules/projekte src/modules/ln
p /home/user/qma tests src/__tests__
echo ENDEVT >> $V/stand.txt
