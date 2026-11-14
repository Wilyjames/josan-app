import sys,os; sys.path.insert(0,os.path.expanduser('~/ferme')); from lignes import parse
from collections import defaultdict
wt,ldir=sys.argv[1],sys.argv[2]; order=sys.argv[3].split(",")
files={}; journal=defaultdict(list); erreurs=[]; combine={}
def get(f):
    if f not in files: files[f]=open(os.path.join(wt,f),encoding="utf-8").read().split("\n")
    return files[f]
for spec in order:
    spec,_,force=spec.partition("#")
    item,_,keep=spec.partition("@")
    r=parse(os.path.join(ldir,item))
    if force:
        for x in r: x["file"]=force
    if keep: r=[x for x in r if str(x["line"]) in keep.split("+")]
    if item=="P55.txt":
        for x in r[11:]: combine[(x["file"],x["line"])]=x["new"]
        r=r[:11]
    for x in r:
        L=get(x["file"]); n=x["line"]-1; cur=L[n]
        if cur==x["old"]: L[n]=x["new"]; journal[x["file"]].append(f"{item}:{x['line']}")
        elif cur==x["new"]: journal[x["file"]].append(f"{item}:{x['line']}(déjà)")
        elif (x["file"],x["line"]) in combine:
            L[n]=combine[(x["file"],x["line"])]; journal[x["file"]].append(f"{item}:{x['line']}(combinée P55+P56)")
        else:
            import difflib
            b=x["old"]; ins=[]; ok=True
            for y in (cur,x["new"]):
                for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,b,y,autojunk=False).get_opcodes():
                    if op=="equal": continue
                    if op!="insert": ok=False; break
                    ins.append((i1,y[j1:j2]))
            if ok and len(set(i for i,_ in ins))==len(ins):
                c=b
                for i,t in sorted(ins,reverse=True): c=c[:i]+t+c[i:]
                L[n]=c; journal[x["file"]].append(f"{item}:{x['line']}(COMBINÉE)")
            else: erreurs.append((item,x["file"],x["line"],cur[:120],x["old"][:120]))
for e in erreurs: print("DIFFERE",e)
if erreurs and "--force" not in sys.argv: print("RIEN ÉCRIT"); sys.exit(1)
for f,L in files.items():
    open(os.path.join(wt,f),"w",encoding="utf-8").write("\n".join(L))
for f,j in journal.items(): print(f,len(j),"lignes :"," ".join(j))
