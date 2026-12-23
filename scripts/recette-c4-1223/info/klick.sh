#!/bin/bash
# klick.sh <port> <nom> : clics jusqu'à chaque fonction, module par module
S=/tmp/claude-0/s/626725422917/scratchpad; cd $S; mkdir -p info/$2; : > info/$2/klick.jsonl
python3 - <<'P' > info/klick-liste.txt
import json
for m in [["Lage","einsatzleiter","^Cockpit"],["Wochenplan","einsatzleiter","^Disposition"],["Kommunikation","einsatzleiter","^Kommunikation"],["MeinZwilling","einsatzleiter","digitaler Zwilling"],["Leistungsnachweise","lnb","Leistungsnachweis"],["Projekte","projektmanager","^Projekt(e|management)?\\b"],["Projektierung","chefin","^Projektierung"],["Fuhrpark","fuhrpark","^Fuhrpark"],["Kraftstoff","kraftstoff","^Kraftstoff"],["Material","material","^Material"],["Unterkunft","unterkunft","^Unterkunft"],["Fahrgemeinschaft","fahrgemeinschaft","^Fahrgemeinschaft"],["Personal","chefin","^(Personal|Verwaltung)"],["QM","qm","^Qualit"],["Verwaltung","verwaltung","^(Dokumente|Verwaltung)"],["Controlling","chefin","^Controlling"],["Entscheidungen","chefin","Entscheidung|^Cockpit"],["Ablaeufe","chefin","Zwilling|Abläufe"]]: print(json.dumps(m))
P
while read -r l; do { echo "const MOD = $(python3 -c 'import json,sys;print(json.dumps(sys.argv[1]))' "$l"), AUS = '$S/info/$2/klick.jsonl';"; cat js/klick.js; } > info/lk.js; timeout 230 curl -s --data-binary @info/lk.js http://127.0.0.1:$1/ | cut -c1-600; done < info/klick-liste.txt
