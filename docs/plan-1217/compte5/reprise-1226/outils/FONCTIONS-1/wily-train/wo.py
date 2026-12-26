# où sont, dans les dossiers de Z0, les phrases interdites déjà apprises ? noms de fichiers et nombres seulement
import re,json,hashlib,os
n=lambda s:' '.join(re.findall(r'\w+',s.lower())); H=lambda s:hashlib.sha256(n(s).encode()).hexdigest()[:24]
W=json.load(open('ml/sperre.json'));Z=set(W['Z0-examen'])
L={H(l.rstrip('\n').split('\t')[2]):i for i,l in enumerate(open('ml/l6.tsv'),1)}
T=Z&L.keys(); l5={H(l.split('\t')[2].rstrip('\n')) for l in open('ml/l5.tsv')}
print('touchées',len(T),'aussi dans l5',len(T&l5),'lignes l6',sorted(L[t] for t in T))
for d,_,fs in os.walk('../bus/docs/plan-1217/compte5/reprise-1226/outils/Z0/examen'):
    for f in fs:
        if f.endswith('.b64'): continue
        x=open(d+'/'+f,errors='replace').read(); a={H(y) for l in x.split('\n') for y in re.split(r'[|\t]',l)}|{H(y) for y in re.findall(r'"((?:[^"\\]|\\.){8,400})"',x)}
        if a&T: print(d.split('Z0/')[1]+'/'+f,len(a&T))
