import json,sys,re,difflib
from norm import norm,wer,namen,NAMEN
HAUS=["Enno Sandmark","Alba Testmann","Arvid Brachfeld","Cleo Musterfeld","Dario Beispiel","Joris Fernbach","Linus Tannreich","Falk Demowski","Ida Fantasius","Jaro Erfunden","Elif Übungsberg","Bruno Probst","Musterstadt","Probeheim","Testdorf","Beispielhausen","Gesa Platzhalter","Hanno Scheinbar","Kira Vorlage","Nico Versuch","Oda Skizze","Piet Entwurf","Romy Kulisse","Silas Szenario","Sverre Morgental"]
W=sorted({w.lower() for n in HAUS for w in n.split()})
def laut(s):
    s=s.lower().replace("ß","ss").replace("ph","f").replace("th","t").replace("dt","t").replace("tt","t").replace("ck","k").replace("v","f").replace("w","f").replace("ä","e").replace("ai","ei").replace("y","i").replace("z","s").replace("d","t").replace("b","p").replace("g","k")
    return re.sub(r"(.)\1",r"\1",s)
def aehn(a,b): return difflib.SequenceMatcher(None,laut(a),laut(b)).ratio()
DEUTSCH=set("der die das ein eine und ist in am im für von bis um nach mir mich morgen heute wer wie wo wann was welche hat haben den dem noch nicht als auf zu mit diese dieser woche uhr stunden schicht plan viele alle".split())
def richten(text):
    t=re.findall(r"[\wäöüÄÖÜß]+|[^\w\s]+|\s+",text); wi=[i for i,x in enumerate(t) if re.match(r"[\wäöüÄÖÜß]+$",x)]
    k=0
    while k<len(wi):
        best=None
        for n in (3,2,1):
            if k+n>len(wi): continue
            stueck="".join(t[i] for i in wi[k:k+n])
            if n==1 and (stueck.lower() in DEUTSCH or len(stueck)<4): continue
            for w in W:
                if stueck.lower()==w: best=(1.0,n,w); break
                r=aehn(stueck,w); schwelle=0.74 if n==1 else 0.8
                if r>=schwelle and (best is None or r>best[0]): best=(r,n,w)
            if best and best[1]==n: break
        if best:
            t[wi[k]]=best[2].capitalize()
            for i in wi[k+1:k+best[1]]: t[i]=""
            for i in range(wi[k]+1,wi[k+best[1]-1]+1 if best[1]>1 else wi[k]+1):
                if t[i].isspace(): t[i]=""
            k+=best[1]
        else: k+=1
    return re.sub(r"\s+"," ","".join(t)).strip()
if __name__=="__main__":
    for f in sys.argv[1:]:
        d=json.load(open(f)); P=d["P"] if isinstance(d,dict) else d
        for art in ("s","n"):
            Q=[(r,h,richten(h)) for a,r,h in P if a==art]
            v=sum(norm(r)==norm(h) for r,h,_ in Q); n=sum(norm(r)==norm(x) for r,_,x in Q)
            nv=sum(namen(r,h)[0] for r,h,_ in Q); nn=sum(namen(r,x)[0] for r,_,x in Q); tot=sum(namen(r,h)[1] for r,h,_ in Q)
            wv=sum(wer(r,h)[0] for r,h,_ in Q)/sum(wer(r,h)[1] for r,h,_ in Q); wn=sum(wer(r,x)[0] for r,_,x in Q)/sum(wer(r,x)[1] for r,_,x in Q)
            print(f"{f[:26]:26} {'propre' if art=='s' else 'bruit'}: phrases {v}→{n}/40 · noms {nv}→{nn}/{tot} · mots faux {100*wv:.0f}→{100*wn:.0f} %")
        # par voix (propre)
        Q=[(i,r,h) for i,(a,r,h) in enumerate(P) if a=="s"]
        print("   par voix (propre, sans rapprochement):",{["thorsten-medium","kerstin-low","eva-x_low","karlsson-low"][v]:f"{sum(norm(r)==norm(h) for i,r,h in Q if i%4==v)}/10" for v in range(4)})
