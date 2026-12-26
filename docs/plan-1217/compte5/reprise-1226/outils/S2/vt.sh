# vt.sh <journal> <filtres…> : essais en arrière-plan, « fin » à la fin
S=/tmp/claude-0/s/642908017482/scratchpad; cd $S/neu; L=$S/ex/$1.log; shift; rm -f $L; NO_COLOR=1 timeout 1500 npx vitest run --maxWorkers=4 "$@" > $L 2>&1; echo fin >> $L
