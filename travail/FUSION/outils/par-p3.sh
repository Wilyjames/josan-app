#!/bin/bash
cd /home/user/josan-app; S=/tmp/claude-0/s/708457667897/scratchpad
run(){ tz=$1; n=$2; TMPDIR=$S/vt-p3$n TZ=$tz npx vitest run $(cat $S/lp3.txt) --maxWorkers=2 --reporter=json --outputFile=$S/p3-$n.json > $S/p3-$n.log 2>&1; echo "$tz rc=$?"; }
run UTC utc & run Europe/Berlin ber & wait
for n in utc ber; do python3 -c "
import json;d=json.load(open('$S/p3-$n.json'));print('$n files',len(d['testResults']),'tests',d['numTotalTests'],'pass',d['numPassedTests'],'fail',d['numFailedTests'],'pend',d['numPendingTests']+d['numTodoTests'])
for f in d['testResults']:
  if f['status']!='passed': print('RED',f['name'].split('josan-app/')[-1],[a['title'][:80] for a in f['assertionResults'] if a['status']=='failed'],(f.get('message') or '')[:200])"; done
