# bau.sh <nom> : w-prod (diff) → w-basis → construction ; s'arrête si la mémoire libre passe sous 900 Mo
S=/tmp/claude-0/s/687637655732/scratchpad; cd $S/w-basis; git checkout -q -- . ; git clean -qfd src; git -C $S/w-prod diff HEAD --binary > $S/bau.diff; git checkout -q --detach $(git -C $S/w-prod rev-parse HEAD); [ -s $S/bau.diff ] && git apply --whitespace=nowarn $S/bau.diff
[ -n "$1" ] && rm -f "$S/bank/$1.stand"; node $S/baunetz.mjs $1 > $S/bau-$1.log 2>&1 & P=$!; MIN=99999
while kill -0 $P 2>/dev/null; do A=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo); [ $A -lt $MIN ] && MIN=$A; if [ $A -lt 900 ]; then pkill -P $P; kill $P; echo "MÉMOIRE"; exit 1; fi; sleep 1; done; wait $P; echo "bau $1 $? · mémoire libre min $MIN Mo"; tail -3 $S/bau-$1.log | cut -c1-300
