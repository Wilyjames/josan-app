import json,glob,sys
T='/tmp/claude-0/s/294635221939/scratchpad/mod/'
for f in sorted(glob.glob(T+'g??.json')):
    d=json.load(open(f)); print('#',f[-8:-5],d['numPassedTests'],'verts',d['numFailedTests'],'rouges')
    for t in d['testResults']:
        r=[a for a in t['assertionResults'] if a['status']=='failed']
        if t['status']=='failed':
            p=t['name'].split('/zug/')[1]
            if not r: print(p,'| FICHIER |',(t.get('message') or '')[:160].replace('\n',' '))
            for a in r: print(p,'|',a['fullName'][:120],'|',a['failureMessages'][0][:140].replace('\n',' '))
