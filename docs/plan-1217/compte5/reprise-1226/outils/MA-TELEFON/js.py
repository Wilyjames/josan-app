import json,sys
j=json.load(open(sys.argv[1]));print(j['numPassedTests'],'verts',j['numFailedTests'],'rouges',len(j['testResults']),'fichiers')
for r in j['testResults']:
    f=r['name'].split('/z56/')[1]
    bad=[a for a in r['assertionResults'] if a['status']=='failed']
    if r['status']!='passed' and not bad: print('##',f,(r.get('message') or '')[:600])
    for a in bad: print('##',f,'|',a['title'][:120]);print('   ',a['failureMessages'][0][:1100])
