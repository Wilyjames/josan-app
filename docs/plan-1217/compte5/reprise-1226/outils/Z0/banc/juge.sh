# juge.sh <sha der App> <gewichte1225.js des Schülers> <Name> [teil.txt …] : alter und neuer Leser in der gebauten App, dieselben Sätze, blinde Blätter
# Sätze : « profil|art|satz|gemeint ». Ausgabe : $S/juge/<Name>/pruef.md (X/Y vertauscht), key.json (nie den Notengebern zeigen)
S=/tmp/claude-0/s/129357222990/scratchpad; SHA=$1; G=$(realpath "$2"); N=$3; shift 3; T=("$@"); [ ${#T[@]} = 0 ] && T=($S/geheim/geheimE/teil1.txt $S/geheim/geheimE/teil2.txt)
export UHR=2026-12-24T22:30:00+01:00 KARTE=${KARTE:-$S/kn-vorn.tsv} BANK_TMP=$S/bank SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql; D=$S/juge/$N; mkdir -p $D
cat "${T[@]}" > $D/alle.txt; awk -F'|' '{p=$1; if(p=="mitarbeiter")p="ma"; print p"|"$3}' $D/alle.txt > $D/saetze.txt
cd $S/a && git checkout -q -f --detach $SHA || exit 1; W=src/lib/assistent/trainiert/gewichte1225.js; cmp -s $W "$G" && { echo GLEICHE GEWICHTE; exit 1; }
DIST=$S/bank/dist-alt node $S/bau.mjs > $D/bau-alt.log 2>&1 || { echo BAU ALT; exit 1; }
cp "$G" $W; DIST=$S/bank/dist-neu node $S/bau.mjs > $D/bau-neu.log 2>&1 || { echo BAU NEU; git checkout -q -f .; exit 1; }; git checkout -q -f .
for v in alt neu; do rm -f $D/$v.json; DIST=$S/bank/dist-$v node scripts/z0-smart-v5/saetze.mjs $D/$v.json $D/saetze.txt > $D/$v.log 2>&1 & sleep 40; done; wait
python3 $S/banc/blatt.py $N; echo JUGE FERTIG $N
