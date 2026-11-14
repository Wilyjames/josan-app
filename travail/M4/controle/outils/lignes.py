import re,sys,subprocess,glob,os
R="/home/user/josan-app";base="e0744362ca"
cache={}
def src(f):
    if f not in cache: cache[f]=subprocess.run(["git","show",f"{base}:{f}"],cwd=R,capture_output=True,text=True).stdout.split("\n")
    return cache[f]
for p in sorted(glob.glob(os.path.expanduser("~/bus/travail/M4/lignes/T4*/*.txt"))):
    t=open(p).read();ok=ko=0;notes=[]
    fdef=re.search(r"(src/[\w/.-]+\.(?:jsx?|ts))",t);fdef=fdef.group(1) if fdef else None
    # format A
    for m in re.finditer(r"fichier\s*:\s*(\S+)\s*\nligne\s*:\s*(\d+)\s*\nancienne\s*:\s*\n(.*?)\nnouvelle",t,re.S):
        f,n,a=m.group(1),int(m.group(2)),m.group(3)
        (ok:=ok+1) if src(f)[n-1]==a else (ko:=ko+1, notes.append(f"{f}:{n}"))
    # format B
    for m in re.finditer(r"--- LIGNE (\d+)\s*\nANCIEN:\s*\n(.*?)\nNOUVEAU",t,re.S):
        n,a=int(m.group(1)),m.group(2)
        (ok:=ok+1) if src(fdef)[n-1]==a else (ko:=ko+1, notes.append(f"{fdef}:{n}"))
    print(f"{os.path.relpath(p,os.path.expanduser('~/bus/travail/M4/lignes'))}: {ok} OK, {ko} KO {notes} {'(format non lu)' if ok+ko==0 else ''}")
