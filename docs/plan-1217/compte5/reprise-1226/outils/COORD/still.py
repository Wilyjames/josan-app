import json,subprocess,re,glob,os
S='/tmp/claude-0/s/982755148180/scratchpad/'
def J(f): o=open(S+f).read(); return json.loads(o[o.index('['):])
P={x['version'] for x in J('mig-prod.json')};T={x['version'] for x in J('mig-test.json')}
kp={x['k']:x['v'] for x in J('cl-prod.json')};kt={x['k']:x['v'] for x in J('cl-test.json')}
an=lambda d,k: d.get(k) in('an','ein','on','true')
g=lambda *a: subprocess.run(['git','-C','/home/user/josan-app',*a],capture_output=True,text=True).stdout
base={f.split('/')[-1][:14]:f.split('/')[-1] for f in g('ls-tree','--name-only','ccdc2727b50a','supabase/migrations/').split() if re.match(r'\d{14}_.*\.sql$',f.split('/')[-1])}
print('prod',len(P),'test',len(T),'fichiers',len(base))
print('CODE, PAS PROD');[print('  ',f,'test' if k in T else '-') for k,f in sorted(base.items()) if k not in P]
pf=sorted(P-set(base));print('PROD SANS FICHIER',len(pf),pf)
new={}
for l in open(S+'offen.txt',errors='replace'):
    r=l.split('|')[0]
    for f in g('ls-tree','--name-only','origin/'+r,'supabase/migrations/').split():
        n=f.split('/')[-1]
        if re.match(r'\d{14}_.*\.sql$',n) and n[:14] not in base: new.setdefault(n,[]).append(r)
print('ZWEIGE');[print('  ',n,'PROD' if n[:14] in P else '-','test' if n[:14] in T else '-',len(r),r[0]) for n,r in sorted(new.items())]
idx={os.path.basename(f)[:-3] for f in glob.glob(S+'wt-h94/docs/schalter/*.md')}
code={l.strip()[1:-1] for l in open(S+'code-cl.txt')}
fl=lambda k: re.sub(r'[:._]','-',k)
I=open(S+'bus/docs/plan-1217/compte5/reprise-1226/INTERDITS.md').read();W=open(S+'prod/warum-nicht.txt').read()
fi={fl(x):x for x in idx}
k=[c for c in sorted(code) if not an(kp,c) and (re.search(r'_1[12]\d\d$',c) or fl(c) in fi or c in kp)]
print('CLES PAS AN',len(k),'an',sum(an(kp,c) for c in code))
for c in k:
    w=re.search(re.escape(c)+r'\s*\|(.*)',W)
    print('  ',c,'|prod',kp.get(c,'absente'),'|test',kt.get(c,'absente'),'|','INTERDITS' if c in I else '','|',(w[1][:150] if w else ''))
print('TEST AN, PROD NON',[c for c in kt if an(kt,c) and not an(kp,c)])
