cd <DOSSIER>/${ARBRE:-w66}
rm -f <DOSSIER>/ber/$1-*.md
for m in Z1a Z1b; do for s in 1 2; do
D=$PWD/src/__tests__/wily-1224/redeweisen1225; [ $s = 2 ] && D=$D/serie2
SAETZE=$D WILY_REDEWEISEN=an NUR=$m LESER=${LESER:-an} BERICHT=<DOSSIER>/ber/$1-$s-$m.md NODE_OPTIONS=--max-old-space-size=3000 npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js --maxWorkers=1 > <DOSSIER>/ber/$1-$s-$m.log 2>&1 &
done; done; wait
grep -h '^## ' <DOSSIER>/ber/$1-*.md; echo FERTIG
