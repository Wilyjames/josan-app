# Compte, sans rien montrer, combien de phrases interdites sont dans des fichiers d'entraînement. usage : sperre.py f1.tsv [f2 …] ; écrit ml/sperre.json (empreintes seulement)
import sys,io,re,json,base64,tarfile,hashlib,glob,os
R=os.environ['BUS']+'/docs/plan-1217/'; D5=R+'compte5/reprise-1226/'
norm=lambda s:' '.join(re.findall(r'\w+',s.lower())); H=lambda s:hashlib.sha256(norm(s).encode()).hexdigest()[:24]
def felder(t):
    for l in t.split('\n'):
        for x in re.split(r'[|\t]',l):
            x=x.strip().strip('"\' «»'); 
            if len(norm(x).split())>=3: yield x
def tar(p):
    b=tarfile.open(fileobj=io.BytesIO(base64.b64decode(open(p).read())),mode='r:gz')
    return {f.name:b.extractfile(f).read().decode('utf8','replace') for f in b if f.isfile()}
Q={}
for n,p in {'S5-GEHEIM':R+'compte4/reprise-1224/wily-examen/S5-GEHEIM-1225.tar.gz.b64','Z1-GEHEIM':R+'compte4/reprise-1224/wily-examen/Z1-GEHEIM-1226.tar.gz.b64','Z0-208':D5+'outils/Z0/examen/GEHEIM-LEHRER-E-208.tar.gz.b64','A1-40':D5+'outils/A1/messungen/A1-GEHEIM-40.tar.gz.b64'}.items():
    T=tar(p); Q[n]={H(x) for f,t in T.items() if not f.lower().endswith('.md') for x in felder(t)}; print(n,'fichiers',[(os.path.splitext(f)[1],t.count('\n')) for f,t in T.items()],'champs',len(Q[n]))
for n,p in {'suites-gardees':D5+'suites/gardees-NE-PAS-ENTRAINER/*.tsv','suites-juge-Z0':D5+'suites/juge-Z0-NE-PAS-ENTRAINER/*.tsv'}.items(): Q[n]={H(x) for f in glob.glob(p) for x in felder(open(f).read())}
# tout ce que Z0 garde pour juger (examen/, vm/) : chaque champ de trois mots ou plus
for n in('examen','vm'):
    Q['Z0-'+n]={H(x) for d,_,fs in os.walk(D5+'outils/Z0/'+n) for f in fs if not f.endswith(('.md','.mjs','.js','.sh','.py','.png','.b64','.json')) for x in felder(open(d+'/'+f,errors='replace').read())}
    for d,_,fs in os.walk(D5+'outils/Z0/'+n):
        for f in fs:
            if f.endswith(('.json','.jsonl')): Q['Z0-'+n]|={H(x) for x in re.findall(r'"((?:[^"\\\\]|\\\\.){8,400})"',open(d+'/'+f,errors='replace').read()) if len(norm(x).split())>=3}
Q['richter-nur-z0']={H(x) for f in glob.glob(D5+'saetze-vier-apps/richter-nur-z0/*') for x in felder(open(f).read())}|{H(l.split('|',1)[-1]) for f in glob.glob(D5+'saetze-vier-apps/richter-nur-z0/*') for l in open(f)}
Q['Z0-320']={l.strip()[:24] for l in open(D5+'outils/Z0/geheimF-abdruck.txt') if re.fullmatch(r'[0-9a-f]{64}',l.strip())}   # seulement des empreintes, même formule
for n in('pruef.json','pruef-z0.json'):
    Q[n]={H(d['s'] if isinstance(d,dict) else (d[2] if len(d)>2 else d[0])) for d in json.load(open('ml/'+n))}
# q855, neu0/1/2/o et schwelle-1226 sont en grande partie déjà apprises (vues par l5) : elles ne jugent plus, on garde les phrases connues ; tout le reste de Z0 est interdit
G=D5+'outils/Z0/'; bek=set()
for f in glob.glob(G+'vm/neu*')+glob.glob(G+'vm/q855*')+glob.glob(G+'examen/q855*')+glob.glob(G+'examen/schwelle-1226/*'):
    x=open(f,errors='replace').read(); bek|={H(y) for y in (re.findall(r'"((?:[^"\\\\]|\\\\.){8,400})"',x) if '.json' in f else felder(x))}
alt={H(l.rstrip('\n').split('\t')[2]) for l in open('ml/l5.tsv')}; klein=set()
for f in glob.glob(G+'examen/frage80*')+glob.glob(G+'examen/q6*')+glob.glob(G+'examen/app*/*')+glob.glob(G+'vm/q208*'):
    x=open(f,errors='replace').read(); klein|={H(y) for y in (re.findall(r'"((?:[^"\\\\]|\\\\.){8,400})"',x) if '.json' in f else felder(x))}
frei=(bek&alt)-klein
for n in('Z0-examen','Z0-vm'): Q[n]-=frei
print('déjà apprises, gardées :',len(frei))
json.dump({k:sorted(v) for k,v in Q.items()},open('ml/sperre.json','w'))
print({k:len(v) for k,v in Q.items()})
for f in sys.argv[1:]:
    X={}
    for l in open(f):
        t=l.rstrip('\n').split('\t'); s=t[2] if len(t)>2 and not t[1] in('b','ma') else t[0]; X[H(s)]=t[1]
    print(f,len(X),{k:len(v&X.keys()) for k,v in Q.items()})
