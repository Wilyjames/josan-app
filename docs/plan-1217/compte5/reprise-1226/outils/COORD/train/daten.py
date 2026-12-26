import re,json,glob,os,collections
T='/tmp/claude-0/s/982755148180/scratchpad/train/';E=T+'e/';norm=lambda s:' '.join(re.findall(r'\w+',s.lower()))
Z=[l.rstrip('\n').split('\t') for l in open(T+'ml/s5.tsv')]+[l.rstrip('\n').split('\t') for l in open(E+'scripts/wily-trainiert-1225/saetze.tsv')]
P=E+'scripts/wily-trainiert-1225/pruefung-1225/';W=E+'src/__tests__/wily-1224/redeweisen1225/'
kl=collections.defaultdict(set)
for z in Z:
    if len(z)>2 and z[1] in('s5','s5b','s5f'): kl[norm(z[2])].add(z[0])
aus=[];ohne=0;tabu=set()
for art,voll in(('serie1',W),('serie2',W+'serie2/'),('fragen',W+'fragen/')):
    for f in sorted(glob.glob(P+art+'/*.tsv')):
        b=os.path.basename(f);A=collections.defaultdict(set)
        for l in open(voll+b):
            z=l.rstrip('\n').split('\t')
            if len(z)>2: A[z[0]]|=kl.get(norm(z[2]),set())
        for l in open(f):
            z=l.rstrip('\n').split('\t')
            if len(z)<3: continue
            tabu.add(norm(z[2])); k=A[z[0]]
            if not k: ohne+=1; continue
            aus.append({'k':sorted(k)[0],'o':sorted(k),'s':z[2],'q':art,'ma':b.startswith('MA-') or b=='ma.tsv'})
seh=set();R=[]
for z in Z:
    if len(z)<3: continue
    n=norm(z[2])
    if n in tabu or not n or (z[0],n) in seh: continue
    seh.add((z[0],n)); R.append(z[:3])
open(T+'ml/l.tsv','w').write('\n'.join('\t'.join(z) for z in R)+'\n'); json.dump(aus,open(T+'ml/pruef.json','w'),ensure_ascii=False)
print(len(R),'Übung',len({z[0] for z in R}),'Klassen ; Prüfung',collections.Counter(a['q'] for a in aus),'ohne',ohne,'mehrdeutig',sum(len(a['o'])>1 for a in aus))
