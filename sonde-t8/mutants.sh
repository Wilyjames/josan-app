S=/tmp/claude-0/-home-user-josan-app/a7139f5b-587b-5e02-a121-d308818693b3/scratchpad; cd $S/wt
for m in $(python3 $S/t8/mutants.py list x); do
  python3 $S/t8/mutants.py $m apply || { echo "$m NON-APPLIQUE" >> $S/t8/resultat-mutants.txt; continue; }
  tue=""; for f in src/__tests__/h2bis/*.test.js; do case $f in *tour8-sw*) continue;; esac
    TZ=Europe/Berlin timeout 300 npx vitest run $f > /dev/null 2>&1 || { tue=$(basename $f); break; }; done
  git checkout -- src/legacy/App.jsx src/components/OfflineLeiste.jsx src/lib/ausstandDatei.js; git diff --quiet -- src || echo "SALE apres $m" >> $S/t8/resultat-mutants.txt
  if [ -n "$tue" ]; then echo "$m : TUÉ par $tue"; else echo "$m : SURVIT"; fi >> $S/t8/resultat-mutants.txt
done; echo FIN >> $S/t8/resultat-mutants.txt
