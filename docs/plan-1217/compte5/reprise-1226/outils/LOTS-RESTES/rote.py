import json,sys
d=json.load(open(f'/tmp/claude-0/s/241824184706/scratchpad/voll-{sys.argv[1]}.json'))
for t in d['testResults']:
  for a in t['assertionResults']:
    if a['status']=='failed': print('##',t['name'].split('/vor0/')[1],'>',a['fullName'][:260],'\n   ',' '.join(a['failureMessages']).split('\n    at ')[0][:900])
  if t['status']=='failed' and not t['assertionResults']: print('DATEI',t['name'],t.get('message','')[:500])
