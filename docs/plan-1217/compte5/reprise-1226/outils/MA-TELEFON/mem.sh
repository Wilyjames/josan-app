# mem.sh <baum> <dist> <heap MB> : build, avec la mémoire la plus haute du plus gros programme node
S=__SCRATCH__; cd $1; export NODE_OPTIONS="--use-openssl-ca --max-old-space-size=$3"; T0=$(date +%s)
node $S/bau.mjs $1 $2 > $S/zug/mem-$(basename $2).txt 2>&1 & P=$!; M=0
while kill -0 $P 2>/dev/null; do X=$(ps -eo rss,comm --sort=-rss | awk '/node|MainThread/{print $1; exit}'); [ "${X:-0}" -gt $M ] && M=$X; sleep .5; done; wait $P; echo "$(basename $1) $(git rev-parse --short HEAD) heap $3 : code $? · $(( $(date +%s)-T0 )) s · max $((M/1024)) MB · $(ls $2/index.html 2>/dev/null)"
