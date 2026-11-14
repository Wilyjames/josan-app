import re,subprocess,os,sys,glob,datetime
J="/home/user/josan-app"; B=os.path.expanduser("~/bus")
def g(*a,cwd=J): return subprocess.run(a,cwd=cwd,capture_output=True,text=True).stdout
now=datetime.datetime.now(datetime.timezone.utc)
# lines
L=[]
for t in ("40","41","42"):
    for n,l in enumerate(open(f"{B}/travail/M4/plan/registre/TRAIN-{t}.txt"),1):
        if not l.startswith("P"): continue
        c=[x.strip() for x in l.rstrip("\n").split(" | ")]
        plan,ident=c[0].split(" ",1)
        L.append(dict(t=t,n=n,plan=plan,id=ident,desc=c[1] if len(c)>1 else "",couloir=c[3] if len(c)>3 else "",cle=c[4] if len(c)>4 else ""))
def pat(i):
    i=re.escape(i); return re.compile(r"(?<![A-Za-z0-9])"+i+r"(?![0-9A-Za-z])")
# candidate logs
cand={}
for t,base in (("40","e0744362ca"),("41","e0744362ca"),("42","e0744362ca")):
    cand[t]=g("git","log","--format=%h %s%n%b",f"{base}..origin/m4/train{t}-cand-v2-1114")
# branches active today
act=[]
for l in g("git","for-each-ref","--format=%(committerdate:iso-strict) %(refname:short)","refs/remotes/origin").splitlines():
    d,r=l.split(" ",1)
    if d<"2026-11-14T06": continue
    if "cand-v2" in r or r.startswith("origin/coord/"): continue
    for e in g("git","log","--since=2026-11-14T06:00Z","--format=%x1e%h%x1f%cI%x1f%s%n%b",r).split("\x1e")[1:]:
        h,d2,m=e.split("\x1f",2); act.append((r[7:],h,d2,m))
# bus messages: files under travail modified today, with last commit time
busf=[]
for f in g("git","log","--since=2026-11-14T06:00Z","--name-only","--format=",cwd=B).split():
    pass
LD={}
cur=None
for l in g("git","log","--since=2026-11-14T06:00Z","--name-only","--format=@@%cI",cwd=B).splitlines():
    if l.startswith("@@"): cur=l[2:]
    elif l and l not in LD: LD[l]=cur
for f in LD:
    p=f"{B}/{f}"
    if not os.path.isfile(p) or "/plan/" in f or "/controle/" in f or "ETAT" in f or "REPARTITION" in f or "SUIVI" in f or os.path.getsize(p)>30000: continue
    d=LD[f]
    try: busf.append((f,d,open(p,errors="ignore").read()))
    except: pass
def age(d):
    dt=datetime.datetime.fromisoformat(d); return int((now-dt).total_seconds()//60)
TOK=re.compile(r"(?<![A-Za-z0-9])(?:(P\d)\s*)?([A-Za-z0-9][A-Za-z0-9.-]{0,14}[A-Za-z0-9]|[A-Z0-9])(?![0-9A-Za-z])")
def toks(t):
    st=set()
    for m in TOK.finditer(t):
        st.add(m.group(2));
        if m.group(1): st.add(m.group(1)+" "+m.group(2))
    return st
candT={t:[(l.split(" ",1)[0],toks(l)) for l in v.split("\n") if l] for t,v in cand.items()}
actT=[(r,h,d,toks(m)) for r,h,d,m in act]
busT=[(f,d,toks(txt)) for f,d,txt in busf]
out=[]
for x in L:
    P=pat(x["id"]); full=re.compile(r"(?<![A-Za-z0-9])"+re.escape(x["plan"])+r"\s*"+re.escape(x["id"])+r"(?![0-9A-Za-z])")
    short=len(x["id"])<=3  # ambiguous IDs like B8: need plan-prefixed hit or ID in train context
    k1=x["plan"]+" "+x["id"]; k2=x["id"]
    def hit(ts): return k1 in ts or ((not short or x["plan"]=="P1") and k2 in ts)
    inc=[h for h,ts in candT[x["t"]] if hit(ts)]
    br=[(r,h,d) for r,h,d,ts in actT if hit(ts)]
    bf=[(f,d) for f,d,ts in busT if hit(ts)]
    last=max([d for _,_,d in br]+[d for _,d in bf],default=None)
    ANC=globals().setdefault("ANC",{})
    def anc(h,t):
        k=(h,t)
        if k not in ANC: ANC[k]=subprocess.run(["git","merge-base","--is-ancestor",h,f"origin/m4/train{t}-cand-v2-1114"],cwd=J).returncode==0
        return ANC[k]
    if not inc:
        inc=[f"{r}@{h}" for r,h,d in br if anc(h,x["t"])][:1]
    if inc: etat=f"DANS LE CANDIDAT {x['t']} ({inc[0]})"
    elif br: r,h,d=max(br,key=lambda y:y[2]); etat=f"EN COURS {r}@{h}"
    else: etat="—"
    porteur=x["couloir"] if x["couloir"] not in ("","—","-") else ""
    if br and not porteur: porteur=max(br,key=lambda y:y[2])[0].split("/")[0]+"/"+max(br,key=lambda y:y[2])[0].split("/")[1][:20]
    a=age(last) if last else None
    flag=[]
    if not porteur: flag.append("SANS PORTEUR")
    if etat=="—": flag.append("SANS ÉTAT")
    if not inc and (a is None or a>60): flag.append("SANS ACTIVITÉ 60 min")
    out.append((x,porteur,etat,(last[11:16]+"Z" if last else "—") ,a,flag,bf[:2]))
import json
json.dump([[x["t"],x["n"],x["plan"],x["id"],x["desc"][:80],p,e,l,a,f,[b[0] for b in bf]] for x,p,e,l,a,f,bf in out],open(sys.argv[1],"w"),ensure_ascii=False)
for t in ("40","41","42"):
    o=[r for r in out if r[0]["t"]==t]
    print(t,len(o),"dans",sum(1 for r in o if r[2].startswith("DANS")),"encours",sum(1 for r in o if r[2].startswith("EN")),"alerte",sum(1 for r in o if r[5]))
