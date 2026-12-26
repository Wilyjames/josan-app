import re,sys
def teile(s): return re.findall(r'import\s+.*?;(?:[ \t]*/\*.*?\*/)?',s)
def eins(a,b):
    mod=lambda x:re.search(r'from\s+(".*?")|import\s+(".*?")',x); out=[];ix={}
    for x in teile(a)+teile(b):
        m=mod(x); k=m[1] or m[2]; n=re.match(r'import\s+\{(.*?)\}\s+from',x)
        if k in ix and n and re.match(r'import\s+\{',out[ix[k]]):
            o=out[ix[k]]; h=re.search(r'\{(.*?)\}',o)[1]; hl=[y.strip() for y in h.split(",") if y.strip()]
            for y in n[1].split(","):
                y=y.strip()
                if y and y not in hl: hl.append(y)
            out[ix[k]]=o.replace("{"+h+"}","{ "+", ".join(hl)+" }",1)
        elif x not in out: out.append(x); ix.setdefault(k,len(out)-1)
    return " ".join(out)+"\n"
p=sys.argv[1];t=open(p).read()
def rein(s): return not re.sub(r'import\s+.*?;(?:[ \t]*/\*.*?\*/)?','',re.sub(r'(?<!:)//.*','',s)).strip()
def f(m):
    if not (rein(m[1]) and rein(m[2])): return m[0]
    a,b=m[1],m[2]; k=[re.findall(r'(?<!:)//.*',x) for x in (a,b)]
    if a.count('\n')==b.count('\n')==1 and k[0] and k[0]==k[1] and len(k[0])==1: return eins(a.replace(k[0][0],''),b.replace(k[0][0],'')).rstrip('\n')+'   '+k[0][0]+'\n'
    if all(re.sub(r'\s*//.*','',l).strip().startswith("import") for l in (a+b).splitlines() if l.strip()) and "//" not in re.sub(r'https?://','',a+b): return eins(a,b)
    return m[0]
open(p,"w").write(re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",f,t,flags=re.S)); print(p,open(p).read().count("<<<<<<<"))
