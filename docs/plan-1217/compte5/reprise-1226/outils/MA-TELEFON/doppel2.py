# Noms de classe définis nus (sans cadre devant) dans deux feuilles de deux modules : python3 doppel2.py <arbre>
import re,glob,collections,os,sys
R=sys.argv[1];own=collections.defaultdict(lambda:collections.defaultdict(dict))
fs=[f for e in("css","js","jsx") for f in glob.glob(R+"/src/**/*."+e,recursive=True) if "__tests__" not in f and ".gen." not in f]
for f in fs:
    t=open(f,encoding="utf8").read()
    if not f.endswith("css"):
        t="\n".join(m for m in re.findall(r"`([^`]*)`",t) if re.search(r"\.[a-z][\w-]*[^{}`]*\{[a-z-]+:",m))
        if not t: continue
    t=re.sub(r"/\*.*?\*/","",t,flags=re.S)
    rel=os.path.relpath(f,R+"/src"); mod="/".join(rel.split("/")[:2]) if rel.startswith("modules") else rel
    for m in re.finditer(r"(?:^|(?<=[{};]))\s*([^{};@]+)\{([^{}]*)\}",t):
        for sel in m[1].split(","):
            sel=sel.strip()
            if re.fullmatch(r"\.[a-z][\w-]*",sel):
                for d in m[2].split(";"):
                    if ":" in d: k,v=d.split(":",1); own[sel][mod].setdefault(k.strip(),(v.strip(),rel))
n=0
for c,mods in sorted(own.items()):
    if len(mods)<2: continue
    konf=[]
    props=collections.defaultdict(list)
    for m,ps in mods.items():
        for k,(v,r) in ps.items(): props[k].append((v,r))
    for k,l in props.items():
        if len({v for v,_ in l})>1: konf.append(k+": "+" | ".join(v[:30] for v,_ in l))
    fr=[m for m in mods]; alle={r for ps in mods.values() for _,r in ps.values()}
    n+=1; print(c,"KONFLIKT" if konf else "nur ergänzt",sorted(alle),"; ".join(konf)[:260])
print(n)
