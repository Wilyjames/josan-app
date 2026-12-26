# rw.sh <worktree> <name> : alle Redeweisen, Lesen wie in Produktion (LESER aus), Bericht je Modul
S=/tmp/claude-0/s/169228805995/scratchpad; cd $S/$1; mkdir -p $S/rw-$2; rm -f $S/rw-$2/*
run(){ for m in $@; do WILY_REDEWEISEN=an NUR=$m BERICHT=$S/rw-$2/$m.md env -u NODE_USE_ENV_PROXY npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js > $S/rw-out-$m.log 2>&1; done; }
N=$2; one(){ for m in $@; do WILY_REDEWEISEN=an NUR=$m BERICHT=$S/rw-$N/$m.md env -u NODE_USE_ENV_PROXY npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js > $S/rw-$N/$m.log 2>&1; done; }
one Z2 A1a A4a K7a MA-3a & one A1b A4b K7b MA-3b Z1a & one SMART-1 A6 Z1b & wait; touch $S/rw-$2.fertig
