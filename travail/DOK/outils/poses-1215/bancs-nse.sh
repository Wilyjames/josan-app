#!/bin/bash
cd /home/user/wt-nse
mkdir -p /home/user/wt-nse/.tmp
export TMPDIR=/home/user/wt-nse/.tmp
F=$( (grep -rl "netz_motor_schutz" src --include=*.test.js; ls src/lib/zwilling/__tests__/netz-wortliste-schnell-1214-pglite.test.js) | sort -u | tr '\n' ' ')
echo "fichiers: $(echo $F | wc -w)"
for tz in UTC Europe/Berlin; do
  echo "== $tz $(date -u +%T)"
  TZ=$tz nice -n 10 timeout 3000 npx vitest run $F 2>&1 | grep -E "Test Files|Tests |FAIL|✗|×" | head -30
done
echo "FIN $(date -u +%T)"
