# tempo.sh : beide Welten nach dem Umbau, Antworten gegen den alten Stand
S=/tmp/claude-0/s/169143086338/scratchpad; cd $S/zahl; cp $S/tempo.test.js src/__tests__/_pz/
[ "$1" = klein ] || { PROF=1 AUS=../neu-gross timeout 800 npx vitest run src/__tests__/_pz/tempo.test.js > ../neu.log 2>&1; grep -E "Error|failed" ../neu.log | head; head -1 ../neu-gross.ms; diff ../alt-gross.out ../neu-gross.out | grep -c "^>"; }
[ "$1" = gross ] || { AUS=../neu-klein WINZIG=1 LISTE=../gleich.txt timeout 800 npx vitest run src/__tests__/_pz/tempo.test.js > ../neu.log 2>&1; grep -E "Error|failed" ../neu.log | head; head -1 ../neu-klein.ms; diff ../alt-klein.out ../neu-klein.out | grep -c "^>"; }
