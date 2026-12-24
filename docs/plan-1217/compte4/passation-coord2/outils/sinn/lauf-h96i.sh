#!/bin/bash
# lauf-h96i.sh <daten> <probe…> : eingefrorene Kopie, zwei Browser
S=/tmp/claude-0/s/431028195639/scratchpad; D=$1; shift
SEITE=${KOPIE:-$S/sinn/lauf-h96i} ZUGLEICH=2 ZEICHEN=420 bash $S/prod/abn96/direkt.sh $D "$@"; echo FERTIG $(date +%H:%M:%S)
