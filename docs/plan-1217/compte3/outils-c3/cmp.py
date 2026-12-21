import json,sys,re
def load(p,root):
    d=json.load(open(p)); r={}
    for tr in d['testResults']:
        f=tr['name'].replace(root,'')
        if tr.get('message') and not tr['assertionResults']:
            r[(f,'<suite>')]=re.sub(r'\x1b\[[0-9;]*m','',tr['message']).split('\n')[0][:160].replace(root,'')
        for a in tr['assertionResults']:
            if a['status']=='failed':
                m=re.sub(r'\x1b\[[0-9;]*m','',(a['failureMessages'] or [''])[0]).split('\n')[0][:160].replace(root,'')
                m=re.sub(r'\d+(\.\d+)?\s*ms','N ms',m)
                r[(f,' > '.join(a['ancestorTitles']+[a['title']]))]=m
    return r
A=load(sys.argv[1],sys.argv[2]); B=load(sys.argv[3],sys.argv[4])
new=[k for k in A if k not in B]; gone=[k for k in B if k not in A]; chg=[k for k in A if k in B and A[k]!=B[k]]
print('rouges branche:',len(A),'base:',len(B),'nouveaux:',len(new),'texte changé:',len(chg),'disparus:',len(gone))
for k in new+chg: print('X',k[0],'::',k[1][:90],'::',A[k][:140])
