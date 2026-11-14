import json,subprocess,sys
P="docs/schalter/ETAT-CIBLE.json"; base,theirs=sys.argv[1],sys.argv[2]
g=lambda r: subprocess.run(["git","show",f"{r}:{P}"],capture_output=True,text=True).stdout
raw=open(P).read(); O=json.loads(raw); B=json.loads(g(base)); T=json.loads(g(theirs))
for ind in (1,2):
    if json.dumps(O,indent=ind,ensure_ascii=False)+"\n"==raw: break
else: sys.exit("format non reproductible : renvoi")
def walk(o,b,t,path=""):
    if isinstance(t,dict):
        for k in t:
            if k not in o: o[k]=t[k]
            elif isinstance(t[k],(dict,list)) and k in (b or {}): walk(o[k],b.get(k),t[k],path+"/"+k)
            elif t[k]!=(b or {}).get(k) and o[k]==(b or {}).get(k): o[k]=t[k]
            elif t[k]!=(b or {}).get(k) and o[k]!=t[k]: sys.exit(f"conflit de valeur {path}/{k} : renvoi")
    elif isinstance(t,list):
        bl=b or []
        for x in t:
            if x not in bl and x not in o: o.append(x)
        for x in bl:
            if x not in t and x in o: o.remove(x)
walk(O,B,T)
open(P,"w").write(json.dumps(O,indent=ind,ensure_ascii=False)+"\n"); print("ETAT-CIBLE fusionné, indent",ind)
