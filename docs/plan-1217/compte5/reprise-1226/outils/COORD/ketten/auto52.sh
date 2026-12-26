S=/tmp/claude-0/s/982755148180/scratchpad; N=zug52-1225
bash $S/listen52kette.sh $N; H=$(git -C $S/wt-zug2 rev-parse HEAD)
for s in $(cut -d" " -f1 $S/zug52-drin.txt | sort -u); do git -C $S/wt-zug2 merge-base --is-ancestor $s $H || { echo "FEHLT $s : HALT"; exit 1; }; done; echo "alle Lose drin"
while pgrep -f "^bash $S/prod/lots-band3.sh" >/dev/null; do sleep 3; done
touch $S/prod/lots/WARTE-PROD
echo "$H|$N|Train 52 : gleiche Zeit in jedem Geld-Reiter, Wily achtet auf « nicht », Gefahr zuerst 112, verschwundene Filter und Knöpfe zurück" >> $S/prod/lots/reihe.txt
setsid nohup bash $S/prod/lots-band3.sh $(git -C $S/wt-h94 rev-parse HEAD) 1 > $S/band52.txt 2>&1 &
until grep -qE "$N Test fertig|HALT Test $N|STOPP $N" $S/prod/lots/band.txt; do sleep 3; done; tail -1 $S/prod/lots/band.txt | cut -c1-200
cd $S/wt-hotma; node scripts/vor-der-pose/alle-schirme.mjs $S/karte-prod-1152.tsv > $S/alle52.txt 2>&1; echo "alle-schirme $?"
A=$(grep -oE "^ARRÊT +[a-zäöü_]+" $S/alle52.txt | awk '{print $2}' | sort -u | paste -sd,); [ -n "$A" ] && { echo "noch einmal: $A"; node scripts/vor-der-pose/alle-schirme.mjs $S/karte-prod-1152.tsv --profile $A --dist /tmp/planspiel-abnahme/dist-spur > $S/alle52b.txt 2>&1; tail -4 $S/alle52b.txt | cut -c1-300; }
grep -vE "^\[" $S/alle52.txt | tail -12 | cut -c1-400; date +%T
