S=/tmp/claude-0/-home-user-josan-app/a7139f5b-587b-5e02-a121-d308818693b3/scratchpad; cd $S/r2m
for m in $(python3 $S/r2/mut.py list); do python3 $S/r2/mut.py $m || { echo "$m NON-APPLIQUÉ"; continue; }
 tue=""; for f in src/__tests__/h2ter/*.test.js src/__tests__/h2bis/*.test.js src/__tests__/w4/r34-kraftstoff-ein-schreiben-je-geste-pglite.test.js; do case $f in *tour8-sw*) continue;; esac
  TZ=Europe/Berlin timeout 400 npx vitest run $f > /dev/null 2>&1 || { tue=$(basename $f); break; }; done
 git checkout -q -- src; git diff --quiet -- src || echo "SALE $m"
 if [ -n "$tue" ]; then echo "$m : TUÉ par $tue"; else echo "$m : SURVIT"; fi
done > $S/r2/resultat-mutants.txt; echo FIN >> $S/r2/resultat-mutants.txt
