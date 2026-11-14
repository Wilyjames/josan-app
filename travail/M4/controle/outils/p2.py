import re,subprocess,os
J="/home/user/josan-app";B=os.path.expanduser("~/bus")
def g(*a): return subprocess.run(a,cwd=J,capture_output=True,text=True).stdout.strip()
src={}
for l in open(f"{B}/travail/M4/plan/PLAN-2-DROITS-SERVEUR.md"):
    c=[x.strip() for x in l.split("|")]
    if len(c)>4 and re.fullmatch(r"[A-L]\d+",c[1]): 
        m=re.search(r"@([0-9a-f]{7,40})",c[3]); src[c[1]]=(c[3][:60],m.group(1) if m else None)
cand={t:g("git","rev-parse",f"origin/m4/train{t}-cand-v2-1114") for t in ("40","41","42")}
for t in ("40","41","42"):
    for n,l in enumerate(open(f"{B}/travail/M4/plan/registre/TRAIN-{t}.txt"),1):
        if not l.startswith("P2 "): continue
        i=l.split(" | ")[0].split()[1]; s,sha=src.get(i,("?",None))
        if not sha: print(t,n,i,"SANS-SHA",s); continue
        if not g("git","cat-file","-t",sha): print(t,n,i,"SHA-INCONNU",sha); continue
        if subprocess.run(["git","merge-base","--is-ancestor",sha,cand[t]],cwd=J).returncode==0: print(t,n,i,"ANCETRE",sha[:10]); continue
        mb=g("git","merge-base",cand[t],sha)
        ch=g("git","cherry",cand[t],sha,mb).split("\n") if mb else []
        ch=[x for x in ch if x]
        p=sum(x.startswith("+") for x in ch); m=sum(x.startswith("-") for x in ch)
        print(t,n,i,f"cherry +{p} -{m}",sha[:10])
