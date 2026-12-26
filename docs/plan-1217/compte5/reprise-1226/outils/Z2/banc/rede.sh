# rede.sh <Modul[,Modul]> <ausgabe>
cd /tmp/claude-0/s/169143086338/scratchpad/${3:-zahl}; rm -f ../$2; WILY_REDEWEISEN=an NUR=$1 BERICHT=/tmp/claude-0/s/169143086338/scratchpad/$2 timeout 590 npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js 2>&1 | grep -E "rror" | head -3; grep "^## " ../$2
