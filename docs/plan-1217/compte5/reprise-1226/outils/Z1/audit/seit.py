import json,re,sys
t=open(sys.argv[1]).read();d=json.JSONDecoder();old={}
for m in re.finditer(r"^201 (?=\[)",t,re.M):
    r,_=d.raw_decode(t[m.end():])
    for x in r:
        if "queryid" in x and "ms_total" in x: old.setdefault(str(x["queryid"]),x)
print(len(old),next(iter(old.values()),{}).get("quand"))
n={x["q"]:x for x in d.raw_decode(open("a1.json").read())[0]}
for q,x in old.items():
    y=n.get(q)
    if not y or y["c"]-x["calls"]<=0: continue
    c=y["c"]-x["calls"];ms=y["ms"]-float(x["ms_total"]);f=re.search(r'"public"\."(\w+)"(?:\(|\.)|\.(\w+)\(',y["t"]+x["q"])
    print(c,"vorher",round(float(x["ms_total"])/x["calls"],1),"seither",round(ms/c,1),"ms",re.findall(r'"public"\."?(\w+)',x["q"])[:2])
