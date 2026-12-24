import json,sys
for f in json.load(open(sys.argv[1]))['testResults']:
  for a in f['assertionResults']:
    if a['status']=='failed': print(f['name'].split('scratchpad/')[-1],'::',a['fullName'][:130],'>>',(a.get('failureMessages') or [''])[0][:170].replace('\n',' '))
  if f['status']=='failed' and not any(a['status']=='failed' for a in f['assertionResults']): print('DATEI',f['name'].split('scratchpad/')[-1],(f.get('message') or '')[:200].replace('\n',' '))
