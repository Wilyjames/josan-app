import re
Z={"null":"0","eins":"1","ein":"1","zwei":"2","drei":"3","vier":"4","fünf":"5","sechs":"6","sieben":"7","acht":"8","neun":"9","zehn":"10","elf":"11","zwölf":"12","vierzehn":"14","fünfzehn":"15","zweiundzwanzig":"22","zweiundfünfzig":"52","vierten":"4","achten":"8"}
def norm(s):
    s=s.lower().replace("ß","ss"); s=re.sub(r"(\d+)[.:](\d\d)\b",r"\1 \2",s); s=re.sub(r"(\d+)\.",r"\1",s)
    s=re.sub(r"[^a-zäöü0-9 ]+"," ",s); w=[Z.get(x,x) for x in s.split()]
    w=[x for x in w if x not in("uhr","00")]
    return " ".join(w).replace("güterbahnhof","gbf").replace("bahnhof","bf")
def wer(ref,hyp):
    r,h=norm(ref).split(),norm(hyp).split(); d=list(range(len(h)+1))
    for i in range(1,len(r)+1):
        p=d[:]; d[0]=i
        for j in range(1,len(h)+1): d[j]=min(p[j]+1,d[j-1]+1,p[j-1]+(r[i-1]!=h[j-1]))
    return d[-1],len(r)
NAMEN="sandmark testmann brachfeld musterfeld beispiel fernbach tannreich demowski fantasius erfunden übungsberg probst musterstadt probeheim testdorf beispielhausen enno alba arvid cleo dario joris linus falk ida jaro elif bruno".split()
def namen(ref,hyp):
    h=norm(hyp).split(); r=[x for x in norm(ref).split() if x in NAMEN]; return sum(1 for x in r if x in h),len(r)
def bericht(name,paare,sek):
    import json
    for art in ("s","n"):
        P=[p for p in paare if p[0]==art]; e=sum(wer(r,h)[0] for _,r,h in P); n=sum(wer(r,h)[1] for _,r,h in P)
        ok=sum(1 for _,r,h in P if norm(r)==norm(h)); nt=sum(namen(r,h)[0] for _,r,h in P); nn=sum(namen(r,h)[1] for _,r,h in P)
        print(f"{name:22} {'propre' if art=='s' else 'bruit ':6} phrases justes {ok}/{len(P)} · mots faux {100*e/n:.1f} % · noms justes {nt}/{nn}")
    print(f"{name:22} secondes par phrase {sek:.2f}")
    json.dump(paare,open(f"erg-{name}.json","w"),ensure_ascii=False,indent=0)
