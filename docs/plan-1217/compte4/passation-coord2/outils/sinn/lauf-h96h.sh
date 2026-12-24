#!/bin/bash
S=/tmp/claude-0/s/431028195639/scratchpad
SEITE=$S/sinn/lauf-h96h ZUGLEICH=2 ZEICHEN=300 bash $S/prod/abn96/direkt.sh h96h "$@"; echo FERTIG
