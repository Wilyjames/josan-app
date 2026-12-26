#!/bin/bash
cd $S/base22; D=dist-h6; rm -f $S/netz/reihe.ende
node $S/bau.mjs $S/base22 $S/bank/tmp/$D > $S/netz/bau-h6.txt 2>&1
node scripts/netz-1226/last.mjs 8 & L=$!
$S/lauf.sh z-last-nd $D buero nichtdurch --modi zustumm --mal 20 & B=$!
wait $B; kill $L
$S/lauf.sh z-ruhig-nd $D buero nichtdurch --modi zustumm --mal 20 & A=$!
$S/lauf.sh z-foto $D tag unfallfoto,unfall,checkin --modi zuhart,weg,stumm,spaet,verloren,zu,zuspaet,zustumm & B=$!
wait $A $B
$S/lauf.sh z-nd7 $D buero nichtdurch --modi zuhart,weg,stumm,spaet,verloren,zu,zuspaet,zustumm & A=$!
$S/lauf.sh z-ln $D foto ln,zusage & B=$!
wait $A $B; echo fertig > $S/netz/reihe.ende
