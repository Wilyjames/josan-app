import re,subprocess,glob,os,sys
R="/home/user/josan-app";base=sys.argv[1] if len(sys.argv)>1 else "e0744362ca"
cache={}
def src(f):
    if f not in cache: cache[f]=subprocess.run(["git","show",f"{base}:{f}"],cwd=R,capture_output=True,text=True).stdout.split("\n")
    return cache[f]
PATH=re.compile(r"((?:src|public|scripts)/[\w/.\-]+\.(?:jsx?|ts|css|mjs))")
NUM=re.compile(r"(?:\bligne\b|\bLIGNE\b|\bl\.|line)\s*:?\s*(\d+)|\|\s*(\d+)\s*$|^\s*(\d+)\s*\|",re.I)
for p in sorted(glob.glob(os.path.expanduser("~/bus/travail/M4/lignes/T4*/*.txt"))+sorted(glob.glob(os.path.expanduser("~/bus/travail/M4/lignes/T39/*.txt")))):
    L=open(p).read().split("\n");f=None;n=None;ok=ko=0;bad=[]
    i=0
    while i<len(L):
        s=L[i]
        m=PATH.search(s)
        if m and not s.lstrip().startswith("#") or (m and f is None): f=m.group(1)
        for mm in NUM.finditer(s):
            v=next(g for g in mm.groups() if g); n=int(v)
        mo=re.match(r"^\s*(?:---\s*)?(?:ancienne?|ANCIENN?E?|old|avant)\b[^:\n]*:?(.*)$",s,re.I)
        if mo and n and f:
            rest=mo.group(1)
            old=rest[1:] if rest.startswith(" ") and rest.strip() and not rest.strip().startswith("(") else None
            if old is None or not old.strip(): old=L[i+1] if i+1<len(L) else ""
            # tolerate leading spaces variants
            real=src(f)[n-1] if n-1<len(src(f)) else None
            if real is not None and (real==old or real.strip()==old.strip()): ok+=1
            else: ko+=1; bad.append(f"{f}:{n}")
            n=None
        i+=1
    print(f"{os.path.relpath(p,os.path.expanduser('~/bus/travail/M4/lignes'))}: {ok} OK, {ko} KO {bad[:4]}{' (format non lu)' if ok+ko==0 else ''}")
