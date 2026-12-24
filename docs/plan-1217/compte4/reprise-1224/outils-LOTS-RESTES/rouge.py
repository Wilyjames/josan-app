import json,sys
j=json.load(open(sys.argv[1])); print(j['numPassedTests'],'verts',j['numFailedTests'],'rouges')
for f in j['testResults']:
  n=f['name'].split('/src/')[-1]
  if f['status']=='failed' and not any(a['status']=='failed' for a in f['assertionResults']): print('FICHIER',n,f.get('message','')[:200])
  for a in f['assertionResults']:
    if a['status']=='failed': print('·',n,'|',a['title'][:110],'|',a['failureMessages'][0][:int(sys.argv[2])].replace('\n',' '))
