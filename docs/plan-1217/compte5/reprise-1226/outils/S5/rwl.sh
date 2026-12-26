S=/tmp/claude-0/s/169228805995/scratchpad; cd $S/einheit; N=l65; mkdir -p $S/rw-$N; rm -f $S/rw-$N/*
one(){ for m in $@; do LESER=an WILY_REDEWEISEN=an NUR=$m BERICHT=$S/rw-$N/$m.md env -u NODE_USE_ENV_PROXY npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js > $S/rw-$N/$m.log 2>&1; done; }
one Z2 A4a K7a A1b K7b SMART-1 Z1a & one A1a MA-3a A4b MA-3b A6 Z1b & wait; touch $S/rw-$N.fertig
