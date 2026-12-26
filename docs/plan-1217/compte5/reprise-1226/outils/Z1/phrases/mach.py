import re,json,glob,collections
S='/tmp/claude-0/s/687327223214/scratchpad/';K=json.load(open(S+'klassen.json'))
n=lambda s:re.sub(r'\W+',' ',s.lower()).strip()
T={}
for f in [S+'t-saetze.tsv',S+'t-neu-1225.tsv']+glob.glob(S+'tr/fremd-*.tsv')+[S+'w28/scripts/wily-trainiert-1225/saetze.tsv',S+'w28/scripts/wily-trainiert-1225/neu-1225.tsv',S+'w28/scripts/wily-trainiert-1225/saetze-s2-1225.tsv']:
    for l in open(f):
        p=l.rstrip('\n').split('\t')
        if len(p)>1: T[n(p[-1])]=p[0]
for k,v in K.items(): T[n(v)]=k
G=lambda s:{(' '+s+' ')[i:i+3] for i in range(len(s))}
TG=[(G(t),t,k) for t,k in T.items() if len(t)>5]
idx=collections.defaultdict(list)
for i,(g,_,_) in enumerate(TG):
    for x in g: idx[x].append(i)
prof=None;out=[];c=collections.Counter();bad=[]
for l in open('q.txt'):
    l=l.rstrip('\n')
    if l.startswith('# '): prof=l[2:];continue
    k,a,s=l.split('|'); 
    for x in [k]+[y for y in a.split(',') if y]: assert x in K,x
    c[prof]+=1;i=len(out)+1;out.append((i,prof,k,a,s))
    if n(s) in T: bad.append((i,'GLEICH',T[n(s)],1.0));continue
    g=G(n(s));z=collections.Counter()
    for x in g:
        for t in idx[x]: z[t]+=1
    t,m=max(((t,m/len(g|TG[t][0])) for t,m in z.most_common(400)),key=lambda x:x[1])
    if m>0.6: bad.append((i,TG[t][1],TG[t][2],round(m,2)))
print(len(T),len(out),dict(c),len({o[2] for o in out}),'Klassen');print(*bad,sep='\n')
open('z1-geheim-1226/fragen.tsv','w').write('nr\tprofil\tklasse\tauch\tfrage\n'+''.join('\t'.join(map(str,o))+'\n' for o in out))
