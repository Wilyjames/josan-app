import json,re,sys
for p in sys.argv[1:]:
  d=json.load(open(p)); print("#####",p.split("/")[-1],d["numPassedTests"],d["numFailedTests"])
  for f in d["testResults"]:
    n=re.split(r"/(?:base|tb2|tb|tc|td|tete)/",f["name"])[1]
    b=[a for a in f["assertionResults"] if a["status"]=="failed"]
    for a in b: print(n,"|",a["title"][:110],"|",re.sub(r"\x1b\[[0-9;]*m","",a["failureMessages"][0]).split("\n")[0][:170])
    if not b and f["status"]=="failed": print(n,"DATEI",f.get("message","")[:200].replace("\n"," "))
