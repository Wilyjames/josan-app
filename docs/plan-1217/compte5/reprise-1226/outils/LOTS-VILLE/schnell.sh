#!/bin/bash
# schnell.sh : nur die Seite neu, in eine Kopie der gebauten App (distv)
S=/tmp/claude-0/s/414782769455/scratchpad; bash $S/outils/recette-bau-r.sh /home/user/busp /home/user/zugk > $S/log/recette.log 2>&1 || { tail -20 $S/log/recette.log; exit 1; }
[ -d $S/bank/distv ] || cp -al $S/bank/dist16 $S/bank/distv; rm -rf $S/bank/distv/planspiel-fassung; cp -r /home/user/zugk/public/planspiel-fassung $S/bank/distv/planspiel-fassung; echo gebaut
