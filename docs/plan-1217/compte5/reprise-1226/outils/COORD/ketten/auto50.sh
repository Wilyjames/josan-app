S=/tmp/claude-0/s/982755148180/scratchpad; N=zug50-1225
bash $S/listen50kette.sh $N; H=$(git -C $S/wt-zug2 rev-parse HEAD)
for s in $(cut -d" " -f1 $S/zug48-drin.txt | sort -u | grep -v f7cc4cc850b0); do git -C $S/wt-zug2 merge-base --is-ancestor $s $H || { echo "FEHLT $s : HALT"; exit 1; }; done; echo "alle Lose drin"
while pgrep -f "^bash $S/prod/lots-band3.sh" >/dev/null; do sleep 3; done
touch $S/prod/lots/WARTE-PROD
echo "$H|$N|Train 50 : jeder Reiter folgt der Woche oben in Material, alle Einstellungen des Zwillings an einem Ort, der Wochenplan nennt die beste Person, Wily versteht mehr" >> $S/prod/lots/reihe.txt
setsid nohup bash $S/prod/lots-band3.sh $(git -C $S/wt-h94 rev-parse HEAD) 1 > $S/band50.txt 2>&1 &
sleep 25; setsid nohup bash $S/lauf45.sh $H > $S/lauf50.txt 2>&1 &
until grep -qE "$N Test fertig|HALT Test $N|STOPP $N" $S/prod/lots/band.txt; do sleep 3; done; tail -1 $S/prod/lots/band.txt | cut -c1-200
pkill -f "^bash $S/lauf45.sh"; pkill -f "^bash $S/essais-lauf44.sh"; sleep 1; pkill -f "vitest run --maxWorkers=6"; sleep 4
grep -hE "×|❯ .*failed" $S/t45v-0*.txt | sort -u | cut -c1-230 > $S/rot50.txt; wc -l < $S/rot50.txt
cd $S/wt-hotma; node scripts/vor-der-pose/alle-schirme.mjs $S/karte-prod-1152.tsv > $S/alle50.txt 2>&1; echo "alle-schirme $?"
A=$(grep -oE "^ARRÊT +[a-zäöü_]+" $S/alle50.txt | awk '{print $2}' | sort -u | paste -sd,); [ -n "$A" ] && { echo "noch einmal: $A"; node scripts/vor-der-pose/alle-schirme.mjs $S/karte-prod-1152.tsv --profile $A --dist /tmp/planspiel-abnahme/dist-spur > $S/alle50b.txt 2>&1; tail -4 $S/alle50b.txt | cut -c1-300; }
grep -vE "^\[" $S/alle50.txt | tail -12 | cut -c1-400; date +%T
