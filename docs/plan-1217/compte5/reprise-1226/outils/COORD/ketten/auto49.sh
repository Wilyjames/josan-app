S=/tmp/claude-0/s/982755148180/scratchpad; N=zug49-1225
bash $S/listen49kette.sh $N; H=$(git -C $S/wt-zug2 rev-parse HEAD)
while pgrep -f "^bash /tmp/claude-0/s/982755148180/scratchpad/prod/lots-band3.sh" >/dev/null; do sleep 3; done
grep -q "IN PRODUKTION zug48-1225" $S/prod/lots/band.txt || { echo "48 pas en production : HALT"; exit 1; }
touch $S/prod/lots/WARTE-PROD
echo "$H|$N|Train 49 : Wily versteht mehr und führt alle Aufträge der Leute aus, die Stadt öffnet schneller, Zahlungen prüfen, eine Einstellung gilt sofort auf jedem Gerät" >> $S/prod/lots/reihe.txt
setsid nohup bash $S/prod/lots-band3.sh $(git -C $S/wt-hotma rev-parse HEAD) 0 > $S/band49.txt 2>&1 &
sleep 25; bash $S/lauf45.sh $H > $S/lauf49.txt 2>&1
until grep -qE "$N Test fertig|HALT Test $N|STOPP $N" $S/prod/lots/band.txt; do sleep 3; done; tail -1 $S/prod/lots/band.txt | cut -c1-200
grep -hE "^ FAIL|Tests |Test Files" $S/t45v-0*.txt | sort -u | cut -c1-230 > $S/rot49.txt; grep -c FAIL $S/rot49.txt
cd $S/wt-h94; node scripts/vor-der-pose/alle-schirme.mjs $S/karte-prod-0920.tsv > $S/alle49.txt 2>&1; echo "alle-schirme $?"; grep -vE "^\[" $S/alle49.txt | tail -12 | cut -c1-400; date +%T
