import json,sys,os,statistics as st
sys.path.insert(0,".")
from norm import norm,wer,namen
S=[l.strip() for l in open("saetze.txt",encoding="utf8") if l.strip()]
def lire(x):
    f=f"erg-app-{x}.json"
    if os.path.exists(f) and "--log" not in sys.argv: return json.load(open(f))["erg"]
    return [json.loads(l) for l in open(f"erg-app-{x}.log",encoding="utf8") if l.startswith('{"datei"')]
def bilan(nom,rows):
    rows=[r for r in rows if r["datei"]!="lang.wav"]
    if not rows: return
    ok=e=n=nt=nn=rien=0
    for r in rows:
        ref=S[int(r["datei"][1:3])]; hyp=r["frage"] or ""; rien+=not hyp
        a,b=wer(ref,hyp); e+=a; n+=b; ok+=norm(ref)==norm(hyp); x,y=namen(ref,hyp); nt+=x; nn+=y
    print(f"{nom:34} justes {ok}/{len(rows)} · mots faux {100*e/max(n,1):.0f} % · noms {nt}/{nn} · rien {rien} · temps médian {st.median([r['ms'] for r in rows])/1000:.1f} s")
for x in sys.argv[1:]:
    if x.startswith("-"): continue
    R=lire(x); print("==",x,len(R))
    bilan("propre",[r for r in R if r["datei"][0]=="s"]); bilan("bruit",[r for r in R if r["datei"][0]=="n"])
    Z=[r for r in R if r["zweit"]]; bilan("réécoutées",Z)
    for r in R:
        if r["datei"]=="lang.wav": print("longue:",r["ms"],"ms",r["zweit"],"|",r["frage"])
