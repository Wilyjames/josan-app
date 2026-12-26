S=/tmp/claude-0/s/242106313833/scratchpad; cd $S/voix; A=""; for i in $(seq -w 0 23); do for l in a k w b p q r; do A="$A,${l}0$i.wav"; done; done; A=${A#,}; N=""; for i in $(seq -w 0 23); do for l in 4 3; do N="$N,${l}0$i.wav"; done; done; N=${N#,}
if [ $1 = A ]; then D=$S/bo63/dist; B=$S/wh; else D=$S/bo22/dist; B=$S/wg; fi
TXJ=$S/voix/txk$1.json WAVS=$S/voix/wavma bash ma8.sh K$1 $B $D $N
OHNE=1 TXJ=$S/voix/txk$1.json WAVS=$S/voix/wavma bash ma8.sh O$1 $B $D $N
TXJ=$S/voix/tx3$1.json WAVS=$S/voix/wavN3 bash ma8.sh N$1 $B $D $A
echo fertig > fertig65$1
