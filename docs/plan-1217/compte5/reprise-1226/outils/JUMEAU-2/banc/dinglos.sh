S=/tmp/claude-0/s/419036702540/scratchpad; cd /home/user/josan-app
for w in lohn verwaltung material projektmanager statistiker teamleiter einsatzleiter fahrgemeinschaft qm master chefin unterkunft; do DIST=$PWD/dist-karte BANK_TMP=$S/bank9 PFAD=/mein_zwilling WER=$w TAG=s-$w timeout 200 node $S/b/dossier-sorten.mjs 2>&1 | grep -v '^\[bank\|^auf' | cut -c1-420 > $S/dinglos-$w.log; done
