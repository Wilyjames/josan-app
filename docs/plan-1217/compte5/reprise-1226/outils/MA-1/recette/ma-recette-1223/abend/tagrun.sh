SP=/tmp/claude-0/s/053264261257/scratchpad; cd $SP; N=$1; P=$2; C=$3
for a in ${4:-netz 503 verloren}; do for w in ${5:-fahrer schicht}; do pkill -9 -f "port $P"; sleep 1; bash offenx.sh $N $P $C >/dev/null
sed "s#__ART__#$a#;s#__WER__#$w#;s#__O__#$SP/of-$N#" tag1.js > tr-$N.js; curl --noproxy '*' -s -m 900 127.0.0.1:$P --data-binary @tr-$N.js > tag-$N-$a-$w.out; echo "$N $a $w $(wc -l < tag-$N-$a-$w.out)"; done; done
