import json,sys,re,collections
S="/tmp/claude-0/s/206761601032/scratchpad/"; A,B,wer=sys.argv[1:4]; br=sys.argv[4].split(","); vs=(sys.argv[5] if len(sys.argv)>5 else "finanzen,monat,rentab,defizit,statzuord,statkosten").split(",")
norm=lambda t:re.sub(r"\s+"," ",re.sub(r"-?[\d.,]*\d","#",t)).strip()
for v in vs:
  for b in br:
    try:a=json.load(open(f"{S}schau-{A}/{wer}-{b}-{v}.json"));n=json.load(open(f"{S}schau-{B}/{wer}-{b}-{v}.json"))
    except Exception as e: print(v,b,"manque",e);continue
    print(f"\n######## {v} {b}   höhe {a['ih']} -> {n['ih']}")
    def m(z,s): 
        d=collections.OrderedDict()
        for x in z["aus"]:
            if x["s"]==s: d.setdefault(norm(x["t"]),[]).append(x)
        return d
    ad,nd,nz,nw=m(a,"da"),m(n,"da"),m(n,"zu"),m(n,"weg")
    for t,l in ad.items():
        r=len(nd.get(t,[]))
        if r<len(l):
            wo="ZU" if t in nz else "weg" if t in nw else "FEHLT"
            if wo=="ZU": wo+=" in «"+nz[t][0]["zuVon"][:40]+"»"
            print(f"  {wo:28} {len(l)}->{r} y{l[0]['y']} {l[0]['tag']} «{l[0]['t'][:110]}» {l[0]['k']}")
    # sprünge
    pr=[]
    for t,l in ad.items():
        if t in nd and l[0]["tag"] in("span","h2","h3","th","summary","button",".sec-t") and len(t)>6:
            d=nd[t][0]["y"]-l[0]["y"]
            if abs(d)>250: pr.append((l[0]["y"],nd[t][0]["y"],l[0]["t"][:60]))
    print("  versetzt:",pr[:14])
    print("  neu oben:",[x["t"][:70] for x in n["aus"] if x["s"]=="da" and norm(x["t"]) not in ad][:45])
