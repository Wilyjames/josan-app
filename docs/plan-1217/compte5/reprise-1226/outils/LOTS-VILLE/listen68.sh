#!/bin/bash
# listen68.sh : refait tout ce qui est fabriqué dans l'arbre courant (sauf serveur-ausschluss, demande de LOTS-RESTES)
for f in zwilling-nacht-buendel-1224 zwilling-ersatz-buendel-1224 ks-waechter-buendel-1224 lohn-server-buendel-1224 zwilling-fichen-index planspiel-inventar-1222/inventar smart-assistent-1223/komplemente ablaeufe-1216/rassembler; do node scripts/$f.mjs >/dev/null 2>&1 || echo "échec $f"; done
node scripts/c2-vitesse/css-kritisch.mjs --erneuern >/dev/null; node scripts/c2-vitesse/css-kritisch.mjs --pruefen
