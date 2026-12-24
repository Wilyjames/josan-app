import json,glob,sys
tot=ok=0;red={}
for f in sorted(glob.glob(sys.argv[1])):
    d=json.load(open(f)); tot+=d['numTotalTests']; ok+=d['numPassedTests']
    for t in d['testResults']:
        if t['status']!='passed':
            p=t['name'].split('/src/')[-1].split('/voll/')[-1].split('/basis/')[-1]
            red['src/'+p if not p.startswith('scripts') else p]=[(a['title'][:90],(a['failureMessages'] or [''])[0][:160].replace('\n',' ')) for a in t['assertionResults'] if a['status']=='failed'] or [t['message'][:160]]
print(tot,ok,len(red))
for k,v in red.items(): print(k); [print('   ',x) for x in v[:3]]
