S=/tmp/claude-0/s/982755148180/scratchpad; N=zug51-1225
bash $S/listen51kette.sh $N; H=$(git -C $S/wt-zug2 rev-parse HEAD)
for s in $(cut -d" " -f1 $S/zug51-drin.txt | sort -u); do git -C $S/wt-zug2 merge-base --is-ancestor $s $H || { echo "FEHLT $s : HALT"; exit 1; }; done; echo "alle Lose drin"
while pgrep -f "^bash $S/prod/lots-band3.sh" >/dev/null; do sleep 3; done
touch $S/prod/lots/WARTE-PROD
echo "$H|$N|Train 51 : die Woche oben wirkt in mehr Modulen, Bildschirme für alle Funktionen, Wily versteht mehr" >> $S/prod/lots/reihe.txt
setsid nohup bash $S/prod/lots-band3.sh $(git -C $S/wt-hotma rev-parse HEAD) 0 > $S/band51.txt 2>&1 &
sleep 25; setsid nohup bash $S/lauf45.sh $H > $S/lauf51.txt 2>&1 &
until grep -qE "$N Test fertig|HALT Test $N|STOPP $N" $S/prod/lots/band.txt; do sleep 3; done; tail -1 $S/prod/lots/band.txt | cut -c1-200
pkill -f "^bash $S/lauf45.sh"; pkill -f "^bash $S/essais-lauf44.sh"; sleep 1; pkill -f "vitest run --maxWorkers=6"; sleep 4
grep -hE "×|❯ .*failed" $S/t45v-0*.txt | sort -u | cut -c1-230 > $S/rot51.txt; wc -l < $S/rot51.txt
cd $S/wt-h94; node scripts/vor-der-pose/alle-schirme.mjs $S/karte-prod-1152.tsv > $S/alle51.txt 2>&1; echo "alle-schirme $?"
A=$(grep -oE "^ARRÊT +[a-zäöü_]+" $S/alle51.txt | awk '{print $2}' | sort -u | paste -sd,); [ -n "$A" ] && { echo "noch einmal: $A"; node scripts/vor-der-pose/alle-schirme.mjs $S/karte-prod-1152.tsv --profile $A --dist /tmp/planspiel-abnahme/dist-spur > $S/alle51b.txt 2>&1; tail -4 $S/alle51b.txt | cut -c1-300; }
grep -vE "^\[" $S/alle51.txt | tail -12 | cut -c1-400; date +%T
