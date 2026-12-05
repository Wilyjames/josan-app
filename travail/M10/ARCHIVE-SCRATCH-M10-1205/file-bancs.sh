#!/bin/bash
# file-bancs.sh : rejoue, un lot à la fois, les bancs lourds sous le verrou (UTC puis Berlin dans la même prise du verrou)
S=/tmp/claude-0/s/978880248723/scratchpad; LOG=/dev/shm/a15/bancs.log
run() { # nom ref fichiers...
  local n=$1 ref=$2; shift 2
  [ -d /dev/shm/a15/$n ] || $S/ex.sh $n $ref >> $LOG 2>&1
  echo "#### $n ($ref) attend le verrou $(date -u +%H:%M:%S)" >> $LOG
  ( flock 9
    for tz in UTC Europe/Berlin; do
      echo "== $n TZ=$tz début $(date -u +%H:%M:%S)" >> $LOG
      (cd /dev/shm/a15/$n && TZ=$tz timeout 1800 npx vitest run "$@" --maxWorkers=1 2>&1 | grep -E 'Test Files|Tests |×|FAIL|AssertionError|Error:|✓.*[0-9]{4,}ms' | cut -c1-240 | head -40) >> $LOG 2>&1
      echo "== $n TZ=$tz fin $(date -u +%H:%M:%S)" >> $LOG
    done
  ) 9>>/tmp/m10-banc.lock
  [ "$KEEP" = "1" ] || rm -rf /dev/shm/a15/$n
}
:

run t0 origin/m10/zw-geld-stufe1-1204 src/lib/zwilling/__tests__/netz-geld-stufe1-1204-pglite.test.js
run t2 origin/m10/zw-starter-server-1204 src/lib/zwilling/__tests__/netz-t2-starter-1204-pglite.test.js src/lib/zwilling/__tests__/netz-t2-starter-1204.test.js
run t45 origin/m10/zw-waechter-signale-1204 src/__tests__/m10-t45/
run t10 origin/m10/zw-lernen-komplett-1204 src/modules/tagesbericht/__tests__/zwilling-lernen-komplett-1204-pglite.test.js
run t13q origin/m10/zw-katalog-qe-1204 src/lib/zwilling/__tests__/zwilling-katalog-1204-pglite.test.js
echo "#### FILE TERMINÉE $(date -u +%H:%M:%S)" >> $LOG
