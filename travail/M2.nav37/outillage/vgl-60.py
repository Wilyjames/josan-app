import json,sys,glob,os
from PIL import Image,ImageChops
S=sys.argv[1]
def laeufe(f):
    for l in open(f).read().split("\n"):
        if l.startswith("ERGEBNIS "): return json.loads(l[9:])["saetze"][0]["laeufe"]
tot=0;diff=0;defekte=[];rows=[]
for w in (390,1440):
  for sch,h in (("light","hell"),("dark","dunkel")):
    g=laeufe(f"{S}/o-gel-{w}-{sch}.txt");p=laeufe(f"{S}/o-prod-{w}-{sch}.txt")
    pm={x["nr"]:x for x in p}
    for x in g:
        y=pm.get(x["nr"]);tot+=1
        d=[]
        if not x.get("navigiert"): d.append("nav")
        if not x.get("wurzel"): d.append("wurzel")
        if x.get("konsole"): d.append("console%d"%len(x["konsole"]))
        if x.get("fremd"): d.append("fremd%d"%len(x["fremd"]))
        if x.get("restFehler"): d.append("rest%d"%len(x["restFehler"]))
        m=x.get("mass") or {}
        if m.get("kahl"): d.append("kahl%d"%len(m["kahl"]))
        if d: defekte.append((w,sch,x["nr"],d))
        a=f"{S}/gel-{w}-{sch}/{x['tag']}.png";b=f"{S}/prod-{w}-{sch}/{y['tag']}.png" if y else None
        pct=None
        if b and os.path.exists(a) and os.path.exists(b):
            A=Image.open(a).convert("L");B=Image.open(b).convert("L")
            if A.size==B.size:
                D=ImageChops.difference(A,B).point(lambda v:255 if v>24 else 0);n=sum(D.histogram()[255:]);pct=100*n/(A.size[0]*A.size[1])
            else: pct=-1
        if pct is None or pct!=0: diff+=1
        rows.append((w,sch,x["nr"],None if pct is None else round(pct,3)))
print("captures gel:",tot,"| différant de la prod (>24/255):",diff)
print("défauts mesurés:",defekte or "aucun")
for r in rows: print(*r)
