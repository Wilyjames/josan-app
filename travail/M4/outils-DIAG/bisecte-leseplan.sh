set -u
S=/tmp/claude-0/-home-user-josan-app/d9a7b3ad-5c38-5490-b6c3-0c7a6c15d138/scratchpad
cd /root/wt-gel
AVANT=$(git rev-parse --short HEAD)
for R in 4d2b6100ca c754e9fe9b c42560fa56 c0078304d0 5a9666dcd3 7dbf4a5132 429decc002 34441dedfb 88723899cf b036af68fc fe28c08b14; do
  if ! git checkout --detach $R >/dev/null 2>&1; then echo "$R : CHECKOUT ECHOUE"; continue; fi
  if [ ! -f scripts/v10/lauf4/ecran/leseplan.mjs ]; then echo "$R : pas de leseplan.mjs"; continue; fi
  N=$(timeout 300 node $S/compte-passages.mjs 2>&1 | tail -1)
  D=$(git show -s --format=%ad --date=short $R)
  printf "%s  %s  CALCULE: %-45s  FICHIER: %s\n" "$R" "$D" "$N" "$(python3 -c "
import json
try:
  d=json.load(open('docs/AUTOPILOT/VT2609/LAUF-4/LESEPLAN-P5.json'))
  print('passagen='+str(d['anzahl']['passagen']))
except Exception as e: print('absent')
")"
done
git checkout --detach $AVANT >/dev/null 2>&1 && echo "### wt-gel remis à $AVANT / $(git status --porcelain | wc -l) sale(s)"
