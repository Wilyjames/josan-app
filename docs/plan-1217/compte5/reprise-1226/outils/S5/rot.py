import json,sys
d=json.load(open(sys.argv[1]))
print(d['numTotalTestSuites'],len(d['testResults']),d['numPassedTests'],d['numFailedTests'],d['numPendingTests'])
for f in d['testResults']:
    if f['status']!='passed':
        b=[a for a in f['assertionResults'] if a['status']=='failed']
        print(f['name'].split('/basis/')[-1],len(b),(f.get('message')or'')[:150] if not b else '')
        for a in b: print('   -',a['title'][:110],'|',int(a.get('duration')or 0),'|',(a['failureMessages'] or [''])[0].replace('\n',' ')[:300])
