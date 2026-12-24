#!/bin/bash
# construit, puis les endroits de l'ancienne ville, les huit essais et le Bogen, deux à la fois
S=/tmp/claude-0/s/414782769455/scratchpad; cd /home/user/qma; export BANK_TMP=$S/bank; E=$S/ess1; mkdir -p $E/bilder; D=scripts/planspiel-direkt-1223
node -e 'import("./scripts/planspiel-abnahme-1222/bank.mjs").then(async b=>{b.appBauen({dist:process.argv[1],neu:true});const d=await b.weltHolen({neu:true});await d.close();console.log("FERTIG")})' $S/bank/dist2 > $E/bau.log 2>&1; echo "bau rc $?" | tee -a $E/stand.txt
cat > $E/l.sh <<'Y'
#!/bin/bash
S=/tmp/claude-0/s/414782769455/scratchpad; E=$S/ess1; n=$1; shift; cd /home/user/qma
timeout 1500 node scripts/planspiel-direkt-1223/"$@" --dist $S/bank/dist2 --karte $S/karte-heute.tsv </dev/null > $E/$n.log 2>&1; echo "$n rc $? | gruen $(grep -c '^OK' $E/$n.log) rot $(grep -c '^ROT' $E/$n.log) | $(tail -1 $E/$n.log | cut -c1-120)" | tee -a $E/stand.txt
Y
chmod +x $E/l.sh
printf '%s\n' "bisherige bisherige.mjs --bilder $E/bilder" "lohn lohn-haus.mjs --droles chefin,lohn,einsatzleiter --bilder $E/bilder" "qm qm-leitwerk.mjs" "ziel ziel-modul.mjs" "qmgesten qm-gesten.mjs" "qmbogen qm-gesten.mjs --bogen zu" "leiste leiste-zu.mjs" "josan josan-wartet.mjs" "auftrag neuer-auftrag.mjs" "ganz seite-ganz-live.mjs" | xargs -P 2 -L 1 $E/l.sh
echo ENDE >> $E/stand.txt
