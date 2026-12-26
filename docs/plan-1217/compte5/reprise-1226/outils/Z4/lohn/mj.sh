#!/bin/bash
S=/tmp/claude-0/s/355110063371/scratchpad; export S BANK_TMP=$S/by3 TZ=Europe/Berlin MJ=1 BUERO=1; cd $S/lohnz/w
j() { KARTE=$S/$1 UHR=$2 AUS=$S/lohnz/$3 ZURUECK=$4 timeout 280 node jw3.mjs $S/lohn > $S/lohnz/$3.log 2>&1; }
j karte-mj.tsv 2027-02-01T09:00:00+01:00 mjan & j karte-lohn.tsv 2027-02-01T09:00:00+01:00 mjaus & wait
j karte-mj.tsv 2027-01-02T09:00:00+01:00 mjdez 1 & (KARTE=$S/karte-mj.tsv NACHT_OFFEN=1 UHR=2027-01-01T03:00:00+01:00 AUS=$S/lohnz/neujahr ZURUECK= timeout 280 node jw3.mjs $S/lohn > $S/lohnz/neujahr.log 2>&1) & wait; echo MJ-FERTIG
