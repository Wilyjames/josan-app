import re,json,glob,subprocess
S='/tmp/claude-0/s/982755148180/scratchpad/train/ml/';R='/tmp/claude-0/s/982755148180/scratchpad/bus/docs/plan-1217/';E=R+'compte4/reprise-1224/wily-examen/'
n=lambda s:' '.join(re.findall(r'\w+',s.lower()))
g=lambda d:d['s'] if isinstance(d,dict) else (d[2] if len(d)>2 else d[0])
weg={n(g(d)) for f in('pruef.json','pruef-z0.json') for d in json.load(open(S+f))}
K={}
for f in sorted(glob.glob(E+'KORREKTUR-*.tsv')):
    for l in open(f):
        t=l.rstrip('\n').split('\t')
        if len(t)==3: K[(t[0],n(t[2]))]=t[1]
L=[l.rstrip('\n').split('\t')[:3] for l in open(S+'l4.tsv')];L=[t for t in L if len(t)==3];kl={t[0] for t in L}
seh=set();out=[];z=dict(weg=0,um=0,neu=0,pruef=0,unb={})
def rein(t):
    k=(t[0],n(t[2]))
    if k in seh or not k[1]: return False
    seh.add(k);out.append(t);return True
for t in L:
    k=K.get((t[0],n(t[2])))
    if k=='-': z['weg']+=1;continue
    if k: z['um']+=1;t=[k,t[1],t[2]]
    rein(t)
app='/tmp/claude-0/s/982755148180/scratchpad/wt-zug2/src'
def imApp(k): return subprocess.run(['grep','-rqF','--include=*.js',k.split(':')[-1],app+'/lib/assistent',app+'/modules/assistent']).returncode==0
ok={}
for f in sorted(glob.glob(E+'SAETZE-TRAIN-*.tsv'))+[E+'SAETZE-A4-1226.tsv',E+'SAETZE-MA3-1226.tsv',E+'SAETZE-NEUE-KLASSEN-A4.tsv',R+'planspiel-direkt-1223/wily-fehler/SAETZE-NEUE-KLASSEN-MA3.tsv']:
    for l in open(f):
        t=l.rstrip('\n').split('\t')
        if len(t)==2: t=[t[0],'nk',t[1]]
        if len(t)<3: continue
        if t[0].startswith('g:ma_'):
            t[0]=t[0][2:]
            if t[0] not in kl: z['unb'][t[0]]=z['unb'].get(t[0],0)+1;continue
        if n(t[2]) in weg: z['pruef']+=1;continue
        if t[0] not in kl:
            if t[0] not in ok: ok[t[0]]=imApp(t[0])
            z['unb'][t[0]]=(ok[t[0]],z['unb'].get(t[0],(0,0))[1]+1)
            if not ok[t[0]]: continue
        z['neu']+=rein(t[:3])
open(S+'l5.tsv','w').write('\n'.join('\t'.join(t) for t in out)+'\n');print(z,len(out),len({t[0] for t in out}))
