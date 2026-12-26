# l7 (comme l6, plus les paires de S2) : l5s + toutes les phrases neuves du bus + toutes les corrections ; les phrases d'examen (ml/sperre.json) n'entrent pas. usage : neu6.py ziel.tsv ; dit des nombres seulement
import re,json,glob,subprocess,os,sys,hashlib
S=os.getcwd()+'/ml/';R=os.environ['BUS']+'/docs/plan-1217/';E=R+'compte4/reprise-1224/wily-examen/'
n=lambda s:' '.join(re.findall(r'\w+',s.lower())); H=lambda s:hashlib.sha256(n(s).encode()).hexdigest()[:24]
W=set().union(*json.load(open(S+'sperre.json')).values())|{l.strip()[:24] for l in open(S+'raus-z0.txt')}   # presque pareilles à une phrase secrète (Z0)
K={}
for f in sorted(glob.glob(R+'**/KORREKTUR-*.tsv',recursive=True)):
    for l in open(f):
        t=l.rstrip('\n').split('\t')
        if len(t)==3: K[(t[0],n(t[2]))]=t[1]
L=[l.rstrip('\n').split('\t')[:3] for l in open(S+'l5s.tsv')]; kl={t[0] for t in L}
seh=set();out=[];z=dict(enleve=0,change=0,neu=0,examen=0,vide=0); unb={}; je={}
TOPF='src/lib/assistent','src/modules/assistent'
ok={'ma_selbst':False}
def imApp(k):
    if k not in ok: ok[k]=subprocess.run(['grep','-rqwF','--include=*.js',k.split(':')[-1],*['e/'+x for x in TOPF]]).returncode==0
    return ok[k]
def rein(t):
    k=(t[0],n(t[2]))
    if not k[1]: z['vide']+=1; return False
    if k in seh: return False
    k2=K.get(k)
    if k2=='-': z['enleve']+=1; return False
    if k2: z['change']+=1; t=[k2,t[1],t[2]]; k=(k2,k[1])
    if k in seh: return False
    if H(t[2]) in W: z['examen']+=1; return False
    if t[0] not in kl and not imApp(t[0]): unb[t[0]]=unb.get(t[0],0)+1; return False
    seh.add(k); out.append(t); return True
for t in L: rein(t)
alt=len(out)
F=[f for p in('SAETZE-TRAIN-*.tsv','SAETZE-*.tsv') for f in glob.glob(R+'**/'+p,recursive=True)]
for f in sorted(set(F)):
    if 'NE-PAS' in f: continue
    a=0
    for l in open(f):
        t=l.rstrip('\n').split('\t')
        if len(t)==2: t=[t[0],'nk',t[1]]
        if len(t)<3 or not re.match(r'[a-zA-Z_][\w:äöüß-]*$',t[0]): continue
        if t[0].startswith('g:ma_'): t[0]=t[0][2:]
        a+=rein(t[:3])
    je[os.path.basename(f)]=a
# passages entre Wily, Smart, Team et Zwilling (MA-3) : classes « va:… », pour le maître ; l'élève ne les prend que si l'app sait y répondre. « - » = seulement « pas de passage », sans classe : pas appris
ok.update({'va:'+x:True for x in ()}); v=0
for l in [l for f in sorted(glob.glob(R+'compte5/reprise-1226/saetze-vier-apps/lernen*.txt')) for l in open(f)]:
    m=re.match(r'(zwilling|smart|team):(oeffnen|schreiben):(das|name|nichts)\|(.+)',l.strip())
    if m: k='va:'+'-'.join(m.group(1,2,3)); ok[k]=True; v+=rein([k,'ma3',m.group(4)])
je['vier-apps']=v
g=0
for l in open(R+'compte5/reprise-1226/saetze-vier-apps/gegenbeispiele-mit-klasse.txt'):
    m=re.match(r'([\w:äöüß-]+)[|\t](.+)',l.strip())
    if m and m.group(1) in kl: g+=rein([m.group(1),'ma3',m.group(2)])
je['gegenbeispiele']=g
# paires de S2 : phrase, tabulation, classe ; une phrase déjà connue sous une autre classe n'entre pas
p=0; vu={}
for (c,s) in seh: vu.setdefault(s,set()).add(c)
for f in sorted(glob.glob(R+'compte5/reprise-1226/wily-sicher-falsch/PAARE-*.tsv')):
    for l in open(f):
        t=l.rstrip('\n').split('\t')
        if len(t)!=2 or t[1] not in kl: continue
        if vu.get(n(t[0]),set())-{t[1]}: z['streit']=z.get('streit',0)+1; continue
        p+=rein([t[1],'nk',t[0]])
je['paare-S2']=p
z['neu']=len(out)-alt
open(sys.argv[1],'w').write('\n'.join('\t'.join(t) for t in out)+'\n')
print(z,'lignes',len(out),'classes',len({t[0] for t in out})); print('par fichier',{k:v for k,v in je.items() if v}); print('inconnues',unb); print('classes neuves',sorted({t[0] for t in out}-kl))
