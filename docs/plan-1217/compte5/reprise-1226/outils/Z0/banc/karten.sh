# karten.sh <Ordner> : baut die Kopie $S/w und macht die Bilder der Karten mit zwei Wegen (wartet auf die große Reihe)
S=/tmp/claude-0/s/129357222990/scratchpad; until grep -qE "^ *Duration " $S/suite.log; do sleep 10; done; sleep 5; cd $S/w; export UHR=2026-12-24T22:30:00+01:00 BANK_TMP=$S/bank DIST=$S/bank/dist-w SAAT=$S/w/scripts/z0-smart-v5/saat-rechte.sql KARTE=$S/kn-vorn.tsv
[ "$2" = nurbild ] || node $S/bau.mjs > $S/bau-w.log 2>&1 || { echo BAU; exit 1; }; node scripts/z0-smart-v5/_karten.mjs $1; echo KARTEN FERTIG
