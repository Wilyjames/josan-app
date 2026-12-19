import re,sys
p="src/modules/v2/__tests__/c2-cles-2bis-1219.test.js"; s=open(p).read()
def f(m):
    h,t=m.group(1),m.group(2)
    if '": "' in h and '": "' in t and 'toBe(' not in h+t:   # lignes LECTEUR : union
        import re as _r
        key=lambda l: (_r.match(r'\s*("[^"]+"):',l) or [None,l])[1]
        tl=t.splitlines(True); tk={key(l) for l in tl}
        hl=[l for l in h.splitlines(True) if key(l) not in tk]   # même clé des deux côtés : la ligne entrante gagne
        return "".join(hl)+"".join(tl)
    if 'toBe(' in h and 'toBe(' in t: return h   # compteur : recalculé ci-dessous
    raise SystemExit("CONFLIT NON RECONNU: "+h[:200]+" ||| "+t[:200])
s,n=re.subn(r"<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [0-9a-f]+\n",f,s,flags=re.S)
lect=re.search(r"const LECTEUR = \{\n(.*?)\n\};",s,re.S).group(1)
ks=re.findall(r'^\s*("[^"]+"):\s',lect,re.M)
if len(ks)!=len(set(ks)): raise SystemExit("DOUBLON de clé dans LECTEUR")
k=len(ks)
s,c=re.subn(r"expect\(CLES\.length\)\.toBe\((\d+)\);",f"expect(CLES.length).toBe({k});",s,count=1)
open(p,"w").write(s); print("conflits",n,"cles",k)
