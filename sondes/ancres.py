import json,re,subprocess,sys
wt,lst=sys.argv[1],sys.argv[2]
src=subprocess.run(["git","-C",wt,"grep","-h","-o","-E",r"(data-anker|id)=\{?[\"'`][^\"'`]*",'--','src'],capture_output=True,text=True).stdout
anks=set(re.sub(r'^(data-anker|id)=\{?["\'`]','',l) for l in src.splitlines())
allsrc=None
def existe(a):
    if a in anks: return "lit"
    pre=a.split("${")[0].split("$eingabe")[0]
    if pre!=a and any(x.startswith(pre) for x in anks): return "préfixe"
    global allsrc
    r=subprocess.run(["git","-C",wt,"grep","-F","-q",pre if pre else a,"--","src"])
    return "texte" if r.returncode==0 else None
for f in open(lst).read().split():
    g=json.load(open(f"{wt}/{f}"))
    for s in g["schritte"]:
        for k in ("klick","fuelle","waehle","warte","lies"):
            v=s.get(k)
            if not isinstance(v,str): continue
            toks=re.findall(r'data-anker=\\?"([^"\\]+)',v)+re.findall(r'#([A-Za-z][\w-]*)',v)
            if re.fullmatch(r'[\w.$\{\}-]+',v) and '"' not in v: toks.append(v)
            for t in toks:
                e=existe(t)
                if e!="lit": print(("ABSENT " if not e else e+" ").ljust(9),f.split("/")[-1][:55],k,t)
