import json,sys
d,seite,b=sys.argv[1],sys.argv[2],int(sys.argv[3]); was=sys.argv[4] if len(sys.argv)>4 else "zu"
for l in open(f"inv/{d}/stand.jsonl"):
    x=json.loads(l)
    if x["seite"]==seite and x["b"]==b:
        for a,t,y,fs,fw in sorted(x[was]["v"],key=lambda e:e[2]): print(y,a,t[:110])
