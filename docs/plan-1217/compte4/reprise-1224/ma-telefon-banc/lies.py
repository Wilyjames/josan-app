import os,re,sys
F=sys.argv[1:]
src=[];
for d,ds,fs in os.walk('src'):
    for f in fs:
        if re.search(r'\.(jsx?|mjs)$',f): src.append(os.path.join(d,f))
S=set(src);rev={};txt={}
def res(b,s):
    p=os.path.normpath(os.path.join(os.path.dirname(b),s.split('?')[0])) if s.startswith('.') else ('src/'+s[2:] if s.startswith('@/') else None)
    if not p: return
    for c in (p,p+'.js',p+'.jsx',p+'.mjs',p+'/index.js',p+'/index.jsx'):
        if c in S: return c
for f in src:
    t=open(f,errors='ignore').read(); txt[f]=t
    for m in re.finditer(r'''(?:from|import)\s*\(?\s*["']([^"']+)["']''',t):
        r=res(f,m.group(1))
        if r: rev.setdefault(r,set()).add(f)
seen=set();lvl={f for f in F if f in S}
for _ in range(4):
    seen|=lvl; lvl={y for x in lvl for y in rev.get(x,())}-seen
T={f for f in seen if '.test.' in f}
names=[os.path.basename(f) for f in F]
N={f for f in src if '.test.' in f and any(n in txt[f] for n in names)}
print(len(T),len(N),len(T|N),file=sys.stderr)
print('\n'.join(sorted(T|N)))
