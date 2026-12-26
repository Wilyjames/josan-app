#!/bin/bash
# alle.sh <nom> <dist> <tsv> : tous les profils, 2 processus
S=/tmp/claude-0/s/687327223214/scratchpad; export S W=$S/w16 BANK_TMP=$S/bk DIST=$2 TSV=$3 MIN=${MIN:-20} TOP=12; cd $W
R=chefin:1440,einsatzleiter:1440,teamleiter:1440,lohn:1440,verwaltung:1440,fuhrpark:1440,kraftstoff:1440,lnb:1440 AUS=$S/pg/st-$1-a.json node $S/pg/stunde.mjs > $S/pg/st-$1-a.log 2>&1 </dev/null &
R=mitarbeiter:390,chefin:390,einsatzleiter:390,material:1440,unterkunft:1440,qm:1440,projektmanager:1440,statistiker:1440,master:1440 AUS=$S/pg/st-$1-b.json node $S/pg/stunde.mjs > $S/pg/st-$1-b.log 2>&1 </dev/null &
wait; grep -h "^##\|Error" $S/pg/st-$1-*.log
