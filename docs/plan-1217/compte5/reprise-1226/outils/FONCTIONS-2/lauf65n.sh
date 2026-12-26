S=/tmp/claude-0/s/242106313833/scratchpad; cd $S/voix; L=$(python3 -c "print(','.join(f'{l}{i:03d}.wav' for i in range(24) for l in '$1'))")
TXJ=$S/voix/tx3$3.json WAVS=$S/voix/wavN3 bash ma8.sh $2 $S/wg $S/bo22/dist $L; echo ok > fertig-$2
