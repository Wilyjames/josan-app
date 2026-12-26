# jo.sh <dist> <wer> <liste> [nom]  : pose les phrases, journal dans jo/<nom>.log
S=/tmp/claude-0/s/181550115543/scratchpad; n=${4:-$3}; mkdir -p $S/bankj$n; cp -n $S/bank4841/welt-*.tar $S/bankj$n/ 2>/dev/null; cd $S/neu
BAUM=$S/neu BANK_TMP=$S/bankj$n TZ=Europe/Berlin nohup node $S/w/jo.mjs $1 $S/w/kp.tsv $S/jo/$n.json $2 $S/jo/$3.txt > $S/jo/$n.log 2>&1 &
echo $! > $S/pid-j$n
