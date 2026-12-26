#!/bin/bash
# la série entière du train du Leitstand à 1440, après le 68 ; l'app du train d'abord (dist19), ses essais ensuite
S=/tmp/claude-0/s/508676063371/scratchpad; export TZ=Europe/Berlin JOSAN_APP=/home/user/zugm PROBEN=""
until [ -e $S/log/68fertig ]; do sleep 5; done
cd /home/user/busp; W=$S/ap/leit2-1440; bash $S/outils/reihe-vor.sh $(git rev-parse HEAD) $W 1440 >/dev/null || exit 1
cp $S/ap/leit-1440/eine.sh $W/eine.sh; cd $W/bau/seite/abnahme
{ echo direkt; ls test-*.mjs | sed 's/.mjs//'; } | sed 's/$/ 1440/' | xargs -r -P 2 -L 1 $W/eine.sh $W | tee $W/ergebnis.txt
echo LEITFERTIG
