S=${S:?définir S = ton dossier de travail}
run(){ W=$S/wt-$1; cd $W; T=$(while read f; do [ -f "$f" ] && echo $f; done < $S/h76T.txt); npx vitest run $T > $S/$1.log 2>&1; grep -E '^ FAIL |AssertionError|^\+   ' $S/$1.log | sed "s#$S/wt-..##g" | sort > $S/$1.det; }
run h76 & run p76 & wait
comm -13 $S/p76.det $S/h76.det > $S/h76.nouv; echo "nouvelles lignes: $(wc -l < $S/h76.nouv)"; grep -E "Test Files" $S/h76.log $S/p76.log
