#!/bin/bash
# POSE migration 20261214120900_netz_wortliste_schnell (AUTO b66987e53e) : staging puis prod, contrôle de paie avant/après, puis mesure.
set -u
D=/tmp/claude-0/s/791149679804/scratchpad/mig-wort
F=$D/20261214120900_netz_wortliste_schnell.sql
bash /tmp/claude-0/s/791149679804/scratchpad/mig.sh staging $F wort
rc=$?; echo "stg=$rc"; cat /home/user/pose/staging-wort.txt | grep -vE "^\s*$" | cut -c1-220 | tail -8
[ $rc = 0 ] || exit 1
(cd /home/user/wt-cmp && timeout 300 node $D/mesure.mjs staging 2>&1 | head -1 | cut -c1-200)
bash /tmp/claude-0/s/791149679804/scratchpad/mig.sh production $F wort
rc=$?; echo "prod=$rc"; cat /home/user/pose/production-wort.txt | grep -vE "^\s*$" | cut -c1-220 | tail -8
[ $rc = 0 ] || exit 2
(cd /home/user/wt-cmp && timeout 300 node $D/mesure.mjs production 2>&1 | cut -c1-300)
