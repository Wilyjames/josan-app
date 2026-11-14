cd ~/v41; . ~/ferme/envbanc.sh; tag=$1
for f in src/modules/antraege/__tests__/t2a-e3-antragmodal.test.js src/modules/chat/__tests__/team-ma-t2a.test.jsx src/modules/chat/__tests__/team-ma-t2a-e3.test.jsx src/modules/abschluss/__tests__/agenten-konf2-S06-der-monat-schloss-ueber-dem-nachweis.test.js src/modules/ln/__tests__/agenten-konf2-S06-der-nachweis-ohne-zeile.test.js $2; do
 env $UNSET TZ=Europe/Berlin npx vitest run $f > /tmp/claude-0/p76-$tag-$(basename $f).log 2>&1
 echo "$(basename $f) : $(grep -E '^ +Tests ' /tmp/claude-0/p76-$tag-$(basename $f).log | sed 's/^ *//') ; rouges: $(grep -E '^ +×' /tmp/claude-0/p76-$tag-$(basename $f).log | sed 's/^ *× //; s/ [0-9]*ms$//' | tr '\n' '|')"
done
