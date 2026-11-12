S=/tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad
R=/home/user/g-mes; W=/home/user/wt-perf; D=docs/m3-perf-mesure-1111/base34-vitedev-ed6b4c7ad0
for lauf in 1 2 3; do
 for r in einsatzleiter verwaltung chefin; do
  for sc in "team:anker:dispoteam.kopf" "stamm:view:stamm" "material:view:material" "plan:view:plan" "lohn:view:lohnauto"; do
   n=${sc%%:*}; p=${sc#*:}; o=$S/base34dev/l$lauf; mkdir -p $o
   [ -s $o/$r-$n.json ] && continue   # reprise : case déjà faite
   cd $R; git merge-base --is-ancestor 6dfaaf9adb HEAD || { echo "PAS DE GARDE"; exit 8; }
   echo "=== l$lauf $r $n $(date -u +%T)"
   PIEGE_LOG=$S/piege/base34-l$lauf-$r-$n.log SONDE=scripts/r33/boot-bank/bank.mjs SONDE_ARGS="--vite-dev --rollen $r --cpu 4 --vor-klick-ms 10000 --pfad $p --json $o/$r-$n.json" TZ=Europe/Berlin \
     bash $S/piege/lanceur-sur.sh timeout 900 npx vitest run src/__tests__/sondes-garde/sonde-lauf.test.js 2>&1 | grep -E "×|Tests |tentatives|CONNECT|HTTP " | head -4
   echo "chrome restants : $(ps aux | grep -i chrom | grep -v grep | wc -l)"
   mkdir -p $W/$D/l$lauf; cp $o/$r-$n.json $W/$D/l$lauf/ 2>/dev/null
   cd $W && git add $D && git -c user.name=M3 -c user.email=m3@bus commit -qm "WIP base34 vite-dev : l$lauf $r $n" && git push -q origin m3/perf-mesure-1111 2>&1 | grep -v "^remote: *$" | head -1
  done
 done
done
echo FIN
