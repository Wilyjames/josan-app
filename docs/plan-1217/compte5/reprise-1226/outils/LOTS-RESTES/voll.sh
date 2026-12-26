# spielt Filter und vergleicht die verlangten Dateien mit den gelieferten
cd /home/user/vor0; S=/tmp/claude-0/s/241824184706/scratchpad; export TZ=Europe/Berlin; n=$1; shift
rm -f $S/voll-$n.json; npx vitest list --project baenke --filesOnly "$@" 2>/dev/null | sed 's/^\[baenke\] //' | sort -u > $S/voll-$n.soll
npx vitest run --project baenke --maxWorkers=2 --testTimeout=90000 --reporter=json --outputFile=$S/voll-$n.json "$@" > $S/voll-$n.log 2>&1
python3 - $n <<'P'
import json,sys
S='/tmp/claude-0/s/241824184706/scratchpad/'; n=sys.argv[1]; d=json.load(open(S+f'voll-{n}.json')); ist={t['name'].split('/vor0/')[1] for t in d['testResults']}
soll={l.strip() for l in open(S+f'voll-{n}.soll') if l.strip()}
rot=[t['name'].split('/vor0/')[1]+' > '+a['fullName'] for t in d['testResults'] for a in t['assertionResults'] if a['status']=='failed']+[t['name'] for t in d['testResults'] if t['status']=='failed' and not t['assertionResults']]
print('LOT',n,'soll',len(soll),'ist',len(ist),'gruen',d['numPassedTests'],'rot',rot,'fehlt',sorted(soll-ist))
P
