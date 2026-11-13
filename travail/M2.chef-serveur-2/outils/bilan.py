import json,sys,glob,os
pref=sys.argv[1]; import os; W=os.environ.get("W","/home/user/wt-71c")+"/"
prevus=[l.strip() for l in open(f"/home/user/s71c/{sys.argv[2]}") if l.strip()]
joues=set(); rouges=[]; tot={"passed":0,"failed":0,"other":0}
for j in sorted(glob.glob(f"/home/user/s71c/runs/{pref}-lot-*.json")):
    d=json.load(open(j))
    for r in d["testResults"]:
        n=os.path.relpath(r["name"],W); joues.add(n)
        f=[a["fullName"] for a in r["assertionResults"] if a["status"]=="failed"]
        for a in r["assertionResults"]:
            tot[a["status"] if a["status"] in tot else "other"]+=1
        if r["status"]!="passed": rouges.append((n,r["status"],f[:3],(r.get("message") or "")[:200]))
manq=[p for p in prevus if p not in joues]
print(f"{pref}: prévus {len(prevus)} joués {len(set(prevus)&joues)} manquants {len(manq)} tests {tot}")
for m in manq[:20]: print(" MANQUE",m)
for r in rouges: print(" ROUGE",r)
