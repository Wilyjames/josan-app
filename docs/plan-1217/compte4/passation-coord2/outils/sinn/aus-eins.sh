#!/bin/bash
# aus-eins.sh <zweig> <ordner> : den zusammengeführten Stand über einen vollständigen Ordner legen (Bilder, Daten und kern.js bleiben) und bauen
S=/tmp/claude-0/s/431028195639/scratchpad; set -e; git -C $S/sinn/eins archive $1 | tar -C $2 -xf -; bash $S/sinn/bau.sh $2
