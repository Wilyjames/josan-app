# quer.py <journaux…> : je Frage die Antworten aller Profile nebeneinander ; ≠ : ein anderer Satz als bei der Geschäftsführung ; FEHLT : nicht auf dem Schirm
import json,sys,re
S="/tmp/claude-0/s/123241729032/scratchpad/ex/"
R={}
for n in sys.argv[1:]:
    for l in open(S+n+".jsonl"):
        d=json.loads(l); R[d["id"]]=d
def kern(d):
    t=d.get("t","").split("☆",1)[-1]; t=re.sub(r"^\s*W\s+(?:Wily\s+)?(?:\d\d:\d\d\s+)?","",t); t=re.split(r"War das hilfreich|\d\d:\d\d Falsch|\d\d:\d\d Oder",t)[0]; return re.sub(r"Gelesen \S+ \S+ Uhr\.","",t).strip()
G={}
for i,d in R.items(): k,m,_=i.split("-",2); G.setdefault((k,m),[]).append(d)
for (k,m),l in G.items():
    v={}
    for d in l: v.setdefault((kern(d)[:230],d.get("pfad","ohne")if d.get("zahlFehlt") else "", tuple(z for z in d.get("zahlFehlt") or [] if z!="7"), d.get("fehler","")),[]).append(d["drole"][:9])
    print(f"## {k}-{m} {l[0]['satz']}")
    for (t,p,f,e),r in v.items(): print(f"   [{','.join(r)}] {t} {'· FEHLT '+p+' '+str(list(f)) if f else ''}{e}")
