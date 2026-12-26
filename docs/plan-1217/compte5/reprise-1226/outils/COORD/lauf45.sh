S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug; git checkout -q -f --detach $1; git log -1 --format=%h
timeout 400 npx vite build --outDir $S/bau45 --emptyOutDir > $S/bau45.txt 2>&1; echo "Bau $?"; rm -rf $S/bau45
{ cat $S/alt.txt; git diff --name-only b8b57c800be HEAD -- '*.test.js' '*.test.jsx'; } | sort -u | while read f; do [ -e $f ] && echo $f; done > $S/neu.txt; wc -l < $S/neu.txt; rm -f $S/t45p-0? $S/t45v-0?.txt; split -n r/5 -d $S/neu.txt $S/t45p-; MW=6 bash $S/essais-lauf44.sh t45 $S/wt-zug 00 01 02 03 04
