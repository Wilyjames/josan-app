import json,sys,collections,re
z=json.load(open(sys.argv[1])); seiten=sys.argv[2].split(","); sts=sys.argv[3].split(",") if len(sys.argv)>3 else ["parti","fermé","autre onglet"]
g=collections.defaultdict(set)
for k,ort,st,art,txt,y,fs,zz in z:
    if k[2] not in seiten or st not in sts: continue
    g[(k[2],ort[:20],st,art,re.sub(r"\d+","#",txt[:100]),zz[:40])].add(k[1])
for (s,ort,st,art,txt,zz),w in sorted(g.items()):
    print(f"{s}|{ort}|{st}|{art}|{txt}|{zz}|{','.join(map(str,sorted(w)))}")
