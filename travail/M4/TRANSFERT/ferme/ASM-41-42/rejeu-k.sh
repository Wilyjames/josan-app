cd $1; . ~/ferme/envbanc.sh; out=$2
for f in $(cat /tmp/claude-0/rejeu-k2.txt); do env $UNSET TZ=Europe/Berlin npx vitest run $f > /tmp/claude-0/rk-$(basename $1).log 2>&1; echo "$(basename $f .test.js) : $(grep -E '^ +Tests ' /tmp/claude-0/rk-$(basename $1).log | sed 's/^ *Tests *//') ; rouges: $(grep -E '^ +×' /tmp/claude-0/rk-$(basename $1).log | sed 's/^ *× //; s/ [0-9]*ms$//' | cut -c1-70 | tr '\n' '|')"; done > $out
echo FINI >> $out
