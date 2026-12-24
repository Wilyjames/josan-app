# neuteilen.py <alt> <neu> : Noten übernehmen, wo die Antwort gleich blieb ; nur der Rest geht in pruefN.md (N=1..4)
import json,re,sys
S='/tmp/claude-0/s/542888767230/scratchpad/'; A,B=[S+x+'/' for x in sys.argv[1:3]]
def norm(y): return y['art']+'|'+re.sub(r'\s+',' ',re.sub(r'\d{1,2}:\d\d Uhr','',re.sub(r'^W Wily \d\d:\d\d ?','',y.get('r',''))))[:1500].strip()
def noten(X):
    d={}
    for i in range(1,5):
        z=[y for y in json.load(open(X+f'r{i}.json')) if 'q' in y]
        for l in open(X+f'noten{i}.txt'):
            x=l.rstrip('\n').split('|',4)
            if len(x)>=5: k=z[int(x[0])-1]; d[(k['p'],k['q'])]=(x[2].strip(),x[3].strip(),x[4],norm(k))
    return d
alt=noten(A); offen=[]; gleich=0
for i in range(1,5):
    t={}
    for l in open(B+f't{i}.txt'):
        x=l.rstrip('\n').split('|')
        if len(x)>=4: t[(x[0].strip(),x[2].strip())]=(x[1],x[3])
    z=[y for y in json.load(open(B+f'r{i}.json')) if 'q' in y]; out=[]
    for n,y in enumerate(z,1):
        a=alt.get((y['p'],y['q']))
        if a and a[3]==norm(y): out.append(f"{n}|{y['p']}|{a[0]}|{a[1]}|{a[2]}"); gleich+=1
        else: art,gem=t.get((y['p'],y['q']),('?','?')); offen.append((i,n,y,art,gem))
    open(B+f'fest{i}.txt','w').write('\n'.join(out)+'\n')
print('gleich',gleich,'neu zu benoten',len(offen))
k=max(1,-(-len(offen)//4))
for j in range(4):
    o=[]
    for (i,n,y,art,gem) in offen[j*k:(j+1)*k]:
        o.append(f"## {i}.{n} | {y['p']} | {art}\nSATZ: {y['q']}\nGEMEINT: {gem}\nWILY ({y['art']}): {re.sub(r'^W Wily [0-9:]+ ?','',y.get('r',''))[:900]}\n")
    open(B+f'pruef{j+1}.md','w').write('\n'.join(o))
