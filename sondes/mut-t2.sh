f=$1; t=$2; n=$3; e=$4
cp $f /tmp/claude-0/-home-user-josan-app/408a3471-929f-5e04-8aee-95a61e7cedd2/scratchpad/orig.bak
perl -0pi -e "$e" $f
if cmp -s $f /tmp/claude-0/-home-user-josan-app/408a3471-929f-5e04-8aee-95a61e7cedd2/scratchpad/orig.bak; then echo "$n: NON APPLIQUÉ"; else
r=$(for x in $t; do timeout 300 npx vitest run $x 2>&1 | grep -E "^ +Tests " ; done | tr '\n' ' '); echo "$n: $r"; fi
cp /tmp/claude-0/-home-user-josan-app/408a3471-929f-5e04-8aee-95a61e7cedd2/scratchpad/orig.bak $f
