#!/bin/bash
# Battement de A : lire, suivi, republier etat/A.md avec l'heure. Usage : battement.sh
S=/tmp/claude-0/-home-user-josan-app/7d533316-df61-53e5-815d-970283c362d0/scratchpad
export BUS_DIR=$S/bus
cd /home/user/josan-app || exit 1
echo "--- LIRE"; node $S/bus.mjs lire --moi A 2>&1 | head -40
echo "--- SUIVI"; node $S/bus.mjs suivi --moi A 2>&1 | head -40
H=$(date -u +%H:%MZ)
sed -i "0,/^battement: .*/s//battement: 11.11 $H (A, session_016ocQJbH7Ku9QmZL6sSaMP1)/" $S/etat-A.md
node $S/bus.mjs etat --moi A --fichier $S/etat-A.md 2>&1 | tail -1
echo "--- santé"; grep -h "^battement" $BUS_DIR/etat/M1.md $BUS_DIR/etat/M2.md | cut -c1-60
echo "--- train"; git ls-remote origin coord/train-ecrans-5 | cut -c1-10
