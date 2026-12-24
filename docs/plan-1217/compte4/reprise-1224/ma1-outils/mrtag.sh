# mrtag.sh <port> <dist> <art> <fichier.js> <nom> <wer...>
S=SCRATCH; P=$1 D=$2 A=$3 F=$4 N=$5; shift 5
for w in "$@"; do bash $S/w/mr.sh $P $D; sed "s#__ART__#$A#;s#__WER__#$w#;s#__O__#$S/of#" $F > $S/of/tr-$P.js; date +%T; curl --noproxy '*' -s -m 600 127.0.0.1:$P --data-binary @$S/of/tr-$P.js > $S/of/$N-$A-$w.out; date +%T; done; kill -9 $(cat $S/pid-$P)
