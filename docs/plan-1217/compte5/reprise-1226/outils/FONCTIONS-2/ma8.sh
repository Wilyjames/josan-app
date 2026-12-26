# ma6.sh <nom> <arbre> <dist> <liste|->  env TXJ TXT WAVS
S=/tmp/claude-0/s/242106313833/scratchpad; cd $S/voix; export TX=${TXJ:-$S/voix/txma.json}; G=josan:wily_stimme_1224,josan:namen_1224,josan:stimme_haus_1224,josan:stimme_akzent_1225,josan:stimme_bereit_1225,josan:nur_mann_1225,josan:ohr_server_1225
if [ "$4" = - ]; then T=$TXT; L=-; else T=-; L=$4; fi
timeout 5400 node bma8.mjs $2 $3 $S/k/KSTAMM.tsv $T $WAVS $L $S/voix/ma-$1.json $G > ma-$1.log 2>&1
