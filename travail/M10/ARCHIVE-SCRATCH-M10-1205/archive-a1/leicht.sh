#!/bin/bash
cd /home/user/wt/integration-4
for tz in UTC Europe/Berlin; do
 TZ=$tz timeout 3000 npx vitest run $(cat /dev/shm/a1/leicht2.txt) --maxWorkers=1 > /dev/shm/a1/leicht-${tz//\//_}.raw 2>&1
 grep -E 'Test Files|Tests  |×|FAIL' /dev/shm/a1/leicht-${tz//\//_}.raw | cut -c1-250 > /dev/shm/a1/leicht-${tz//\//_}.log
 rm -f /dev/shm/a1/leicht-${tz//\//_}.raw
done
echo FIN >> /dev/shm/a1/leicht-Europe_Berlin.log
