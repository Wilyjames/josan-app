import subprocess,os,sys
J="/home/user/josan-app"
def g(*a): return subprocess.run(a,cwd=J,capture_output=True,text=True,errors="ignore").stdout
cache={}
def show(c,f):
    k=(c,f)
    if k not in cache: cache[k]=set(x.strip() for x in g("git","show",f"{c}:{f}").splitlines())
    return cache[k]
for l in open(sys.argv[1]):
    p=l.split()
    if p[3]!="cherry" and p[3]!="ANCETRE": continue
    t,n,i=p[0],p[1],p[2]; sha=p[-1]
    if p[3]=="ANCETRE": print(t,n,i,"DANS (ancêtre)",sha); continue
    cand=f"origin/m4/train{t}-cand-v2-1114"
    mb=g("git","merge-base",cand,sha).strip()
    d=g("git","diff","--unified=0",mb,sha,"--",".",":!src/__tests__",":!**/__tests__/**",":!docs",":!*.md",":!*.json")
    f=None;tot=0;hit=0
    for x in d.splitlines():
        if x.startswith("+++ "): f=x[6:] if x.startswith("+++ b/") else None
        elif x.startswith("+") and f:
            s=x[1:].strip()
            if len(s)<30: continue
            tot+=1; hit+= s in show(cand,f)
    pct=round(100*hit/tot) if tot else -1
    print(t,n,i,f"contenu {hit}/{tot} = {pct}%",sha)
