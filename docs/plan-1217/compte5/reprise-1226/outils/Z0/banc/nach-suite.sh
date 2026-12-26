# nach-suite.sh <sha> <gewichte> <Name> : wartet auf das Ende der großen Reihe (Zeile « Duration »), dann juge.sh
S=/tmp/claude-0/s/129357222990/scratchpad; until grep -qE "^ *Duration " $S/suite.log; do sleep 15; done; sleep 10; bash $S/banc/juge.sh "$@"
