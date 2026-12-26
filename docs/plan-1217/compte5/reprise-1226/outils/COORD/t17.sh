S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-ess
for i in $(seq 700); do [ -f $S/t16-01.json ] && break; sleep 10; done
export TZ=Europe/Berlin; timeout 1700 npx vitest run $(cat $S/t17) --maxWorkers=3 --reporter=json --outputFile=$S/t17-00.json > $S/t17-00.log 2>&1; cd $S; python3 prod/rot.py 't17-0*.json'
