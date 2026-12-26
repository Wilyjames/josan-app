import json,sys
d=json.load(open("/tmp/claude-0/s/832450327367/scratchpad/rund-"+sys.argv[1]+".json"))
for z,x in d.items(): print("#",z,(x.get("ort") or "")[:40],x.get("zeichen"),"gesagt",x.get("gesagt"),"lädt",x.get("laedt"),x.get("panne","")[:80],(x.get("pageerror") or "") ,*["\n     "+l[:170] for l in x.get("leer",[])[:12]])
