# app8.sh <sha> : 208 Sätze in der gebauten App, Schlüssel aus (n8a), dann an (n8b)
S=/tmp/claude-0/s/129357222990/scratchpad; export UHR=2026-12-24T22:30:00+01:00
cd $S/a && git checkout -q -f --detach $1 || exit 1
for v in n8a n8b; do mkdir -p $S/$v; cp $S/ng6-neu/t?.txt $S/$v/; done
KARTE=$S/kn-an.tsv bash $S/examen-c.sh $S/n8a; KARTE=$S/kn-vorn.tsv bash $S/examen-c.sh $S/n8b ohnebau; echo APP8 FERTIG
