import json,re,sys,glob,collections
S='/tmp/claude-0/s/129357222990/scratchpad/'
soll={}
for f in sorted(glob.glob(S+'ng6-neu/t?.txt')):
    for l in open(f):
        c=l.rstrip('\n').split('|')
        if len(c)>=4: soll[(c[0],c[2].strip())]=(c[1],c[3])
def lade(d):
    r={}; w=[]
    for i in '1234':
        for x in json.load(open(S+f'{d}/r{i}.json')):
            if x.get('q'): r[(x['p'],x['q'])]=x
            else: w.append(x)
    return r,w
A,wa=lade(sys.argv[1]); B,wb=lade(sys.argv[2]); n=lambda r:re.sub(r'\W+',' ',re.sub(r'\d\d:\d\d( Uhr)?','',r or '')).strip()
print(len(A),len(B),collections.Counter(x['art'] for x in A.values()),collections.Counter(x['art'] for x in B.values()),'geschrieben',len(wa),len(wb))
k=0
for q in A:
    a,b=A[q],B.get(q)
    if b and (a['art']!=b['art'] or n(a['r'])!=n(b['r'])):
        k+=1; print(f"\n#{k} {q[0]} | {q[1]}\n  SOLL {soll.get(q)}\n  AUS {a['art']}: {a['r'][:420]}\n  AN  {b['art']}: {b['r'][:420]}")
