import os,re,sys,json,collections
B='/tmp/claude-0/s/431028195639/scratchpad/passation/graph/'
RX=re.compile(r'''(?:\bfrom\s*|\bimport\s*\(\s*(?:/\*.*?\*/\s*)?|\bimport\s*|\bnew URL\(\s*|\brequire\(\s*)["'`]([^"'`\n]+?)["'`]''')
GL=re.compile(r'''import\.meta\.glob\(\s*(\[[^\]]*\]|["'`][^"'`]+["'`])''')
def lade(v):
    D={}
    for r,ds,fs in os.walk(B+v+'/src'):
        for f in fs:
            if re.search(r'\.(js|jsx|mjs|css|ts|tsx)$',f): p=os.path.relpath(os.path.join(r,f),B+v); D[p]=open(os.path.join(r,f),encoding='utf-8',errors='replace').read()
    return D
def test(p): return bool(re.search(r'__tests__|\.test\.|(^|/)(test|tests|recette|banc|baenke)/',p))
def graph(v):
    D=lade(v); K={}
    def loes(von,z):
        z=z.split('?')[0]
        if z.startswith('.'): p=os.path.normpath(os.path.join(os.path.dirname(von),z))
        elif z.startswith('/src/'): p=z[1:]
        elif z.startswith('@/'): p='src/'+z[2:]
        else: return None
        for e in ('','.js','.jsx','.mjs','.ts','.tsx','/index.js','/index.jsx'):
            if p+e in D: return p+e
        return None
    for p,t in D.items():
        s={loes(p,z) for z in RX.findall(t)}
        for g in GL.findall(t):
            for m in re.findall(r'''["'`]([^"'`]+)["'`]''',g if g.startswith('[') else g):
                b=os.path.normpath(os.path.join(os.path.dirname(p),m)) if m.startswith('.') else m.lstrip('/'); r=re.compile('^'+re.escape(b).replace(r'\*\*/','(?:.*/)?').replace(r'\*\*','.*').replace(r'\*','[^/]*')+'$'); s|={q for q in D if r.match(q)}
        K[p]=s-{None}
    start=[]
    for r,ds,fs in os.walk(B+v):
        if '/src' in r: continue
        for f in fs:
            if f.endswith('.html') or f.startswith('vite.config'): start+=[x for x in re.findall(r'(src/[\w./-]+\.(?:jsx?|mjs|tsx?))',open(os.path.join(r,f),errors='replace').read()) if x in D and not test(x)]
    start+=[p for p in D if re.search(r'(worker|Worker)\.(js|mjs)$',p) and not test(p)]
    seen=set(start); st=list(seen)
    while st:
        for q in K[st.pop()]:
            if q not in seen: seen.add(q); st.append(q)
    return D,K,seen,start
N=graph('neu'); A=graph('alt'); print('départ',sorted(set(N[3]))[:8]); print('22.12. fichiers',len(A[0]),'atteints',len(A[2]),'| h176',len(N[0]),'atteints',len(N[2]))
nt=lambda p: not test(p) and not p.endswith('.css')
tot=[p for p in N[0] if nt(p) and p not in N[2]]; weg=[p for p in tot if p in A[2]]; neu=[p for p in tot if p not in A[0]]; alt=[p for p in tot if p in A[0] and p not in A[2]]; gel=[p for p in A[2] if nt(p) and p not in N[0]]
print('pas atteints',len(tot),'| atteints le 22.12., plus aujourd’hui',len(weg),'| neufs jamais branchés',len(neu),'| déjà pas atteints le 22.12.',len(alt),'| effacés depuis',len(gel))
json.dump({'weg':weg,'neu':neu,'alt':alt,'gel':gel},open(B+'erg.json','w')); mo=lambda p: '/'.join(p.split('/')[1:3]) if p.startswith('src/modules') else '/'.join(p.split('/')[1:2])
print(collections.Counter(mo(p) for p in tot).most_common(14)); print('WEG',weg[:40]); print('GEL',gel[:40]); print('JSX neuf',[p for p in neu if p.endswith('jsx')][:30])
D,K,seen,_=N
# exportés mais utilisés nulle part hors essais : composants (.jsx) dont le nom exporté n'apparaît dans aucun fichier atteint
print('--- liste par module, .jsx seulement'); 
for p in sorted(x for x in tot if x.endswith('.jsx')): print(('NEUF ' if p in neu else 'WEG ' if p in weg else 'ALT '),p,len(D[p].split('\n')))
