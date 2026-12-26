import json,glob,sys
S='/tmp/claude-0/s/982755148180/scratchpad/'
for f in sorted(glob.glob(S+sys.argv[1])):
    d=json.load(open(f)); print(f.split('/')[-1],d['numPassedTests'],'verts',d['numFailedTests'],'rouges')
    for r in d['testResults']:
        b=[a for a in r['assertionResults'] if a['status']=='failed']
        if b or r['status']=='failed': print('  ',r['name'].split('/wt-')[1].split('/',1)[1],'|',' ; '.join(a['title'][:80]+' => '+a['failureMessages'][0][:160].replace('\n',' ') for a in b[:2]) or r.get('message','')[:200])
