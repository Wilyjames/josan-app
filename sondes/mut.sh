# usage: mut.sh file test name perl-expr
f=$1; t=$2; n=$3; e=$4
cp $f /tmp/claude-0/-home-user-josan-app/ce5db506-146e-551a-9637-bc37e45b8e05/scratchpad/orig.bak
perl -0pi -e "$e" $f
if cmp -s $f /tmp/claude-0/-home-user-josan-app/ce5db506-146e-551a-9637-bc37e45b8e05/scratchpad/orig.bak; then echo "$n: NON APPLIQUÉ"; else
r=$(npx vitest run $t 2>&1 | grep -E "^ +Tests "); echo "$n: $r"; fi
cp /tmp/claude-0/-home-user-josan-app/ce5db506-146e-551a-9637-bc37e45b8e05/scratchpad/orig.bak $f
