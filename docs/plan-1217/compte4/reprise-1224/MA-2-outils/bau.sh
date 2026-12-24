set -e; B=$1; S=/tmp/claude-0/s/903804984296/scratchpad; R=docs/ablaeufe-1216/dissection

for f in d1-registre d1-nachlesen d2-zusammenfuehren d2-md d5bis/zusammenfuehren lohn/zusammenfuehren; do echo "-- $f"; node $R/$f.mjs | tail -4 | cut -c1-400; done
for n in 01 03 05 06; do node $R/lohn/belege-inhalt.mjs $n >$S/w/bi$n.txt || { echo BELEG $n; head -20 $S/w/bi$n.txt; }; done
git add -A docs
for i in 1 2; do node docs/ablaeufe-1217/katalog-bauen.mjs|tail -1; node docs/ablaeufe-1217/vernetzung-bauen.mjs|tail -1; node scripts/ablaeufe-1216/rassembler.mjs|tail -1; node scripts/planspiel-1218/katalog1217-bauen.mjs|tail -1; done
node $S/w/leer.mjs|tail -3; node scripts/planspiel-rundgang-1221/referenzen-gen.mjs --pruefen|tail -3
L=scripts/v10/lauf4; node $L/liens.mjs|tail -2; node $L/liens.mjs --plan|tail -2; node $L/leser-anker-poser.mjs|tail -2; node $L/recalage-par-motif.mjs --ecrire|tail -3; node $L/kontrollen.mjs|tail -3
