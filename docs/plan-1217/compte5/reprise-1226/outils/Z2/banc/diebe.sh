S=/tmp/claude-0/s/169143086338/scratchpad; L=A1a,A1b,A4a,A4b,A6,K7a,K7b,MA-3a,MA-3b,SMART-1,Z1a,Z1b
cd $S/$1; for m in ${L//,/ }; do rm -f $S/d_$1_$m.md; WILY_REDEWEISEN=an NUR=$m BERICHT=$S/d_$1_$m.md npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js >/dev/null 2>&1; done; touch $S/d_$1.fertig
