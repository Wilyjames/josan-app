import re,hashlib,os,sys
norm=lambda s:' '.join(re.findall(r'\w+',s.lower()))
L={norm(l.rstrip('\n').split('\t')[2]) for l in open('ml/l5s.tsv')}
Z=os.environ['BUS']+'/docs/plan-1217/compte5/reprise-1226/outils/Z0/'
for n in('examen','vm'):
    for d,_,fs in os.walk(Z+n):
        for f in sorted(fs):
            if f.endswith(('.md','.mjs','.js','.sh','.py','.b64')): continue
            t=open(d+'/'+f,errors='replace').read(); X=re.findall(r'"((?:[^"\\]|\\.){8,400})"',t) if '.json' in f else [y for l in t.split('\n') for y in re.split(r'[|\t]',l)]
            X={norm(x) for x in X if len(norm(x).split())>=3}; k=len(X&L)
            if k: print(d[len(Z):]+'/'+f,len(X),'davon im Training',k)
