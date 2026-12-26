#!/bin/bash
cd "$(dirname "$0")"; until [ -f ../w.fin ]; do sleep 5; done
v/bin/python mess-lehrer.py ml/lehrerE.pt > ml/mess-E.log 2>&1
v/bin/python viel3.py ml/vielE.tsv 9 ml/lehrerE.pt > ml/vielE.log 2>&1 || { echo FEHLER viel; exit 1; }
node e/scripts/wily-trainiert-1225/ueben.mjs --lehrer $PWD/ml/vielE.tsv --dim 84 --eimer 32768 --aus $PWD/ml/schueler-E.js > ml/schueler-E.log 2>&1 || { echo FEHLER ueben; exit 1; }
node messen.mjs e/src/lib/assistent/trainiert/gewichte1225.js ml/schueler-E.js > ml/mess-schueler-E.txt 2>&1; echo FERTIG
