import sys,collections
B='/tmp/claude-0/s/830301831333/scratchpad/s7/'
R=[l.rstrip('\n').split('\t') for l in open(B+sys.argv[1]+'.tsv')]
u={}
for r in R: u.setdefault((r[0],r[5]),r)
c=collections.Counter(); g=collections.defaultdict(set); ex={}
for (p,s),r in u.items():
    d,z,art,txt,w,h,f=(r[6:]+['']*7)[:7]
    if art!='karte': st='KEINE KARTE'
    elif d!='-' and z!=d: st='FALSCHE KARTE'
    elif w: st='WACHE'
    elif f: st='FREMD'
    else: st='richtig'+(' (Welt leer)' if h else '')
    c[st]+=1
    if not st.startswith('richtig'): k=(st,r[1],d,z); g[k].add(p); ex.setdefault(k,(s,(h or txt)[:120]))
print(len(u),dict(c))
for k in sorted(g): print(*k,'|',','.join(sorted(g[k])),'|',ex[k][0],'|',ex[k][1])
O=[l.rstrip('\n').split('\t') for l in open(B+sys.argv[1]+'-ohne.tsv')]
m=collections.defaultdict(set)
for p,r,f,w in O:
    if w=='meins': m[(r,f)].add(p)
print('--- meins, ohne geste:',sum(len(v) for v in m.values()))
bz=collections.defaultdict(dict)
for (r,f),v in m.items(): bz[r][f]=len(v)
for r,x in bz.items(): print(r,x)
