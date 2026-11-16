#!/bin/bash
L=/tmp/claude-0/-home-user-josan-app/d23b0bf9-5c3d-5ea8-9f59-e9dcfe571188/scratchpad/suite-t4
cd /home/user/wt-t4
echo "tete $(git rev-parse --short HEAD) serrure=$(grep -c setup-netzsperre vite.config.js) debut $(date -u +%H:%M:%S)"
npx vitest run src/__tests__/netzsperre.test.js > $L/netzsperre.txt 2>&1; echo "netzsperre rc=$? $(grep -E '^ +Tests ' $L/netzsperre.txt)"
npm run build > $L/build.txt 2>&1; echo "build rc=$? $(date -u +%H:%M:%S) $(ls dist/assets/index-*.js 2>/dev/null | xargs -n1 basename | tr '\n' ' ')"
for n in 1 2 3 4; do
  npx vitest run --shard=$n/4 --maxWorkers=1 > $L/shard$n.txt 2>&1; rc=$?
  echo "shard $n/4 rc=$rc $(date -u +%H:%M:%S) | $(grep -E 'Test Files' $L/shard$n.txt | tr -s ' ') | $(grep -E '^ +Tests ' $L/shard$n.txt | tr -s ' ')"
done
echo "fin $(date -u +%H:%M:%S)"
git status --short > $L/effets-de-bord.txt; wc -l < $L/effets-de-bord.txt
