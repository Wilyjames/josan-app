#!/bin/bash
S=/tmp/claude-0/s/414782769455/scratchpad; bash $S/outils/recette-bau-r.sh /home/user/busp /home/user/zugk 2>&1 | grep -iE "error|fehl"; rm -rf $S/bank/dist16/planspiel-fassung; cp -r /home/user/zugk/public/planspiel-fassung $S/bank/dist16/
