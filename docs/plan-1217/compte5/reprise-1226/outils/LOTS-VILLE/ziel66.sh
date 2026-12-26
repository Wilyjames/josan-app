S=/tmp/claude-0/s/414782769455/scratchpad; export BANK_TMP=$S/bank JOSAN_APP=/home/user/zugk; L=$S/log
bash $S/outils/bau.sh dist16; [ -e $S/ap/s66b ] && exit 9
cd /home/user/busp; sed -e 's/^for g in "\$@"; do for t in \$PROBEN.*$/for g in "$@"; do for t in $PROBEN; do echo "$t $g"; done; done | xargs -P 3 -L 1 "$W\/eine.sh" "$W" | tee "$W\/ergebnis.txt"/' $S/ap/reihe-allein.sh > $S/outils/reihe-ziel.sh
PROBEN="direkt test-09-ruhe test-15-vorn test-24-loesen test-28-motoren test-50-einst test-60-probe-jetzt test-71-einsatz test-76-ziel-plan test-79-regler test-94-vorschlag test-31-ruhe test-77-motoren-klar" 
P2=""; for t in $PROBEN; do if [ $t = direkt ]; then P2="$P2 direkt"; else n=$(echo $t | cut -d- -f1,2); P2="$P2 $(git ls-tree --name-only e4a81cc77f7 docs/plan-1217/planspiel-direkt-1223/seite/abnahme/ | xargs -n1 basename | grep "^$n-.*mjs" | sed 's/.mjs//' | tr '\n' ' ')"; fi; done
PROBEN="$P2" bash $S/outils/reihe-ziel.sh e4a81cc77f7 $S/ap/s66b 1440 390
cd /home/user/zugk; D="--karte $S/karte-ruhe.tsv --dist $S/bank/dist16"
for x in team dossier orte zahlung live-stadt smart-druck; do timeout 900 node scripts/zwilling-loest-1224/$x.mjs $D --bilder $S/ess1/$x > $L/$x.log 2>&1; echo "$x $?"; done
npx vitest run --maxWorkers=3 --silent=true --reporter=dot src/modules/planspielFassung src/lib/zwilling src/modules/planspiel1215/host src/modules/planspiel1215/lesen src/components/loesen src/modules/zwillingFolgen src/modules/bestaetigung src/modules/zwillingNeu src/modules/zwillingRegler src/modules/zwillingNacht src/modules/einsatzsteuerung src/modules/smart > $L/vitest66b.log 2>&1; echo "vitest $?"; grep "^ FAIL" $L/vitest66b.log | sort -u | cut -c1-200; grep -E "^ +Tests" $L/vitest66b.log
echo ZIELFERTIG
