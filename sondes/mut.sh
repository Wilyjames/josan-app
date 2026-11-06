#!/bin/bash
cd "$1"; L=src/lib/dokument/listenLeser.js; E=src/lib/dokument/einDokument.js
run(){ name=$1; file=$2; from=$3; to=$4
  cp $file $file.bak; python3 - "$file" "$from" "$to" <<'P'
import sys;f,a,b=sys.argv[1:];s=open(f).read();assert a in s,("absent",a);open(f,"w").write(s.replace(a,b,1))
P
  timeout 600 npx vitest run src/__tests__/dokumente-tetes $(cat ../voisins.txt) >/tmp/m.$name 2>&1; rc=$?
  mv $file.bak $file; echo "$name EXIT=$rc $(grep -E '^ +Tests ' /tmp/m.$name|tr -s ' ')"; }
run X1 $L '(!notaus() && imTeam())' 'imTeam()'
run X2 $L '(!notaus() && imTeam())' '(!notaus())'
run X3 $E '(server && m === "kv" ? "tables" : m)' 'm'
run X4 $L 'lesen = (id) => einDokument.lesen(id, { server: true })' 'lesen = (id) => einDokument.lesen(id)'
run X5 $L '=== "aus"; }' '!== "an"; }'
run X6 $L 'if (koepfeAktiv(modus)) { const r' 'if (modus === "tables") { const r'
run X7 src/lib/dokument/ablage.js 'if (kopfStattDokument(d, altNorm)) return' 'if (false) return'
run X8 src/modules/phasec/PhaseCSchirme.jsx 'await dokumenteListeAbfrage().queryFn();' 'await dokumentAblage.liste();'
run X9 $E '(server && m === "kv" ? "tables" : m)' '(server && m !== "tables" ? "tables" : m)'
