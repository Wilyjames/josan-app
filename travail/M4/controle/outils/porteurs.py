import re,glob,sys,os
os.chdir(os.path.expanduser("~/bus"))
rows=[l.rstrip("\n").split(" | ") for l in open("travail/M4/controle/SUIVI.md") if l.startswith("| P")]
src={}
def add(name,path):
    try: src[name]=open(path).read()
    except: pass
for f in glob.glob("travail/M3/fiches/*.md"): add("M3."+os.path.basename(f)[:-3].replace("M3.",""),f)
for f in glob.glob("travail/M4/fen/*.txt"): add("M4."+os.path.basename(f)[:-4],f)
# M4 FENETRES table rows
for l in open("travail/M4/FENETRES.md"):
    if l.startswith("| ") and "session_" in l:
        c=[x.strip() for x in l.split("|")]; src.setdefault("M4."+c[1],"");src["M4."+c[1]]+=" "+l
for l in open("travail/M5/REPARTITION-PROGRAMME.md"):
    if l.startswith("| M"):
        c=[x.strip() for x in l.split("|")]; src.setdefault("M5."+c[1],"");src["M5."+c[1]]+=" "+l
def expand(t):  # MT-01 à MT-09, VW-02 à VW-06
    def r(m):
        p,a,b=m.group(1),int(m.group(2)),int(m.group(4));return " ".join(f"{p}-{i:02d}" for i in range(a,b+1))
    return re.sub(r"\b([A-Z]{2})-(\d\d) (à|…|\.\.\.) [A-Z]{2}-(\d\d)",r,t)
def expand2(t):  # D5–D8, A19–A22
    def r(m):
        p,a,b=m.group(1),int(m.group(2)),int(m.group(3));return " ".join(f"{p}{i}" for i in range(a,b+1))
    return re.sub(r"\b([A-Z])(\d+)\s*[–-]\s*[A-Z]?(\d+)\b",r,t)
src={k:expand2(expand(v)) for k,v in src.items()}
PLAN1={"M3.rech","M3.app37","M3.lohnein","M3.paiea39","M3.lu"}
PLAN3={"M3.plan-a","M3.plan-b","M3.ma-a","M3.ma-b","M3.lnp3"}
out=[];n=0;miss=0
for r in rows:
    it=r[0].strip("| ").strip();tr=r[1];fen=r[3]
    if not re.search(r"4[0-3]",tr) or fen.strip() not in("?",""): continue
    n+=1;plan,code=it.split(" ",1)
    pats=[re.escape(it)]
    if plan in("P2","P4"): pats.append(r"(?<![\w-])"+re.escape(code)+r"(?![\w-])")
    hits=[k for k,v in src.items() if any(re.search(p,v) for p in pats)]
    if not hits and plan in("P1","P3"):
        grp=PLAN1 if plan=="P1" else PLAN3
        hits=[k+"(code nu)" for k,v in src.items() if k in grp and re.search(r"(?<![\w-])\**"+re.escape(code)+r"\**(?![\w-])",v)]
    if not hits: miss+=1
    out.append(f"{it}\t{tr}\t{','.join(hits) or 'INTROUVABLE'}\t{r[7][:60] if len(r)>7 else ''}")
open(sys.argv[1],"w").write("\n".join(out)+"\n")
print(n,"lignes sans fenêtre ;",miss,"introuvables")
