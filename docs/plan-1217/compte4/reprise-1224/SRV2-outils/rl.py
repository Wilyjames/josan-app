import json,sys
d=json.load(open(sys.argv[1]));n=0
for f in d['testResults']:
  p=f['name'].split('/src/',1)[-1]
  if f['status']=='failed' and not any(a['status']=='failed' for a in f['assertionResults']): n+=1;print('src/'+p,'| (fichier) |',f.get('message','').split('\n')[0][:200])
  for a in f['assertionResults']:
    if a['status']=='failed': n+=1;print('src/'+p,'|',a['fullName'][:170],'|',(a['failureMessages'] or [''])[0].split('\n')[0][:170])
print(n)
