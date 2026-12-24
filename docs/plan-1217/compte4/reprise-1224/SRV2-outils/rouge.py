import json,sys
d=json.load(open(sys.argv[1])); n=int(sys.argv[2]) if len(sys.argv)>2 else 900
print(len(d['testResults']),d['numTotalTests'],d['numFailedTests'])
for f in d['testResults']:
  if f['status']!='passed':
    print('##',f['name'].split('/src/',1)[-1],(f.get('message')or'')[:300])
    for a in f['assertionResults']:
      if a['status']=='failed': print('  ×',a['title'][:110],'\n     ',a['failureMessages'][0][:n].replace('\n','\n      '))
