import json,sys
r=json.JSONDecoder().raw_decode(open(sys.argv[1]).read())[0];k=lambda x:(x["q"],x["u"],x["tl"])
if len(sys.argv)>2:
    b={k(x):x for x in json.JSONDecoder().raw_decode(open(sys.argv[2]).read())[0]}
    n=[]
    for x in b.values():
        a={k(y):y for y in r}.get(k(x),{"c":0,"ms":0,"tb":0}) if False else None
        n.append(x)
    A={k(y):y for y in r}
    r=[dict(x,c=x["c"]-A.get(k(x),{"c":0})["c"],ms=x["ms"]-A.get(k(x),{"ms":0})["ms"],tb=x["tb"]-A.get(k(x),{"tb":0})["tb"]) for x in n]
    r=[x for x in r if x["c"]>0]
print(r[0]["q0"],len(r),"total s",round(sum(x["ms"] for x in r if x["tl"])/1000))
r.sort(key=lambda x:-x["ms"])
for x in r[:28]: print(x["c"],round(x["ms"]/1000,1),"s",round(x["ms"]/x["c"],1),"ms max",round(x["mx"]),"tmpGo",round(x["tb"]*8/1048576,1),"T" if x["tl"] else "-",(x["t"] or "")[:125])
