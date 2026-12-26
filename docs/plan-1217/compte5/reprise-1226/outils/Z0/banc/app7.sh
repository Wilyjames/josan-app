# app7.sh <sha> : 208 Sätze in der gebauten App, Schlüssel aus (n7a) und an (n7b)
S=/tmp/claude-0/s/542888767230/scratchpad; export UHR=2026-12-24T22:30:00+01:00
cd $S/a && git checkout -q -f --detach $1 && cp $S/saetze.sicher.mjs scripts/z0-smart-v5/saetze.mjs; [ -f scripts/z0-smart-v5/uhr.mjs ] || cp $S/n/scripts/z0-smart-v5/uhr.mjs scripts/z0-smart-v5/
for v in n7a n7b; do mkdir -p $S/$v; cp $S/ng6-neu/t?.txt $S/$v/; done
KARTE=$S/kn-an.tsv bash $S/examen-c.sh $S/n7a; KARTE=$S/kn-vorn.tsv bash $S/examen-c.sh $S/n7b ohnebau; echo APP7 FERTIG
