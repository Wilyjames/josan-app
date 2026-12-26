#!/usr/bin/env python3
# LOTS-RESTES 26.12. : welche Bänke spielt ein Zug ? wahl.py <alt> <neu> <Ausgabe> [Teile]   (im Baum von <neu>)
#  ① geänderte Bänke ② Bänke, die eine geänderte Quelle importieren oder lesen ③ alle wily-1224, wenn Wily sich ändert
#  ⑤ geänderte Hilfsdatei in __tests__ (_patchStand, _komplemente …) : jede Bank, die sie lädt
#  ④ ist src/legacy/App.jsx geändert : JEDE Bank, die App.jsx liest, auch über eine Hilfsdatei (26.12., 12 Wächter fehlten im 67b)
import os,re,subprocess,sys
alt,neu,aus=sys.argv[1:4];T=int(sys.argv[4]) if len(sys.argv)>4 else 3
C=subprocess.run(['git','diff','--name-only',alt,neu],capture_output=True,text=True).stdout.split()
F=subprocess.run(['git','ls-files'],capture_output=True,text=True).stdout.split('\n')
ist=lambda f:re.search(r'\.(test|spec)\.(m?jsx?|tsx?)$',f)
cache={}
def lies(f):
    if f not in cache:
        try: cache[f]=open(f,errors='replace').read()
        except OSError: cache[f]=''
    return cache[f]
B=[f for f in F if ist(f)]
H=[f for f in F if not ist(f) and re.search(r'\.(m?js|jsx|cjs)$',f) and ('__tests__' in f or f.startswith(('scripts/','tests/','docs/')))]
app='src/legacy/App.jsx' in C
liest=lambda s:'App.jsx' in s and re.search(r'readFile|git|appQuelle|lies\(|lire\(|quelle\(',s)
pick=set(f for f in C if ist(f) and os.path.exists(f))
if app:
    helfer={os.path.basename(h) for h in H if liest(lies(h))}
    for t in B:
        s=lies(t)
        if liest(s) or any(re.search(r'/'+re.escape(h)+r'["\'`]',s) for h in re.findall(r'[\w.-]+\.(?:m?js|jsx|cjs)',s) if h in helfer): pick.add(t)
    nApp=len(pick)
hilf=[os.path.basename(c) for c in C if '__tests__' in c and not ist(c)]
for t in B:
    if hilf and any(h in lies(t) for h in hilf): pick.add(t)
src=[c for c in C if c.startswith(('src/','supabase/','scripts/')) and '__tests__' not in c and '.gen.' not in c and not c.endswith(('.json','.md','.sql')) and c!='src/legacy/App.jsx' and not ist(c)]
P=[re.sub(r'\.(m?jsx?|ts)$','',c).split('/') for c in src]
R=[(re.compile(re.escape(p[-2])+'/'+re.escape(p[-1])+r'(\.\w+)?["\'`]'),re.compile(r'\.\./'+re.escape(p[-1])+r'(\.\w+)?["\'`]'),'/'.join(p[:-1])) for p in P if len(p)>1]
for t in B:
    s=lies(t);d=os.path.dirname(t).replace('/__tests__','')
    if any(a.search(s) or (d==o and b.search(s)) for a,b,o in R): pick.add(t)
if any('assistent' in c for c in src): pick|={t for t in B if '/wily-1224/' in t}
l=sorted(pick);open(aus,'w').write('\n'.join(l)+'\n')
for i in range(T): open(f'{aus}.{i+1}','w').write('\n'.join(l[i::T])+'\n')
if '-v' in sys.argv:
    from collections import Counter
    z=Counter()
    for t in l:
        s=lies(t);d=os.path.dirname(t).replace('/__tests__','')
        for (a,b,o),c in zip(R,[c for c in src if '/' in c]):
            if a.search(s) or (d==o and b.search(s)): z[c]+=1
    print(z.most_common(8))
print('geändert',len(C),'Quellen',len(src),'App.jsx',app,'Bänke',len(l),'davon über App.jsx',nApp if app else 0)
