# Résout un conflit sur la ligne NACH de vertretung-pglite : garde HEAD, insère à leur place triée
# les migrations présentes seulement côté « theirs ». Usage : nach-union.py <fichier> [commentaire]
import re,sys
p=sys.argv[1]; note=sys.argv[2] if len(sys.argv)>2 else None
t=open(p,encoding="utf8").read()
pat=re.compile(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",re.S)
blocks=pat.findall(t); assert len(blocks)==1,len(blocks)
o,th=blocks[0]
tok=lambda s: re.findall(r'"(\d{14}_[^"]+\.sql)"',s)
ho=tok(o); add=[x for x in tok(th) if x not in ho]
r=o
for x in sorted(add):
    prev=[y for y in tok(r) if y<x]
    if prev:
        a='"%s", '%max(prev)
        if r.count(a)==1: r=r.replace(a,a+'"%s", '%x)
        else:
            b='"%s"'%max(prev); assert r.count(b)==1,(b,r.count(b)); r=r.replace(b,b+', "%s"'%x)
    else:
        a='"%s"'%min(tok(r)); r=r.replace(a,'"%s", '%x+a,1)
if note:
    i=r.rstrip("\n").rfind("];"); assert i>=0
    r=r[:i+2]+"   // "+note+r[i+2:]
t=pat.sub(lambda m:r,t,count=1)
assert "<<<<<<<" not in t and ">>>>>>>" not in t
open(p,"w",encoding="utf8").write(t)
all_=tok(r); print("ajoutées:",add); print("trié:", all_==sorted(all_), "n=",len(all_))
