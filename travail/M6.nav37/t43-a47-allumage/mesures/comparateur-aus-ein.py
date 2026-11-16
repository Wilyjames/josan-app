import json, sys, io, re
BRUIT = {".lesungen.appStateAller", ".lesungen.appStateOktett", ".lesungen.schwersterAller",
         ".serverSah.fuhrparkLesungen", ".texte"}
IGNORE = {"vignette","bild","datei","ms","dauer","zeit","basis","cleWert","tag","cle"}
PORT = re.compile(r"localhost:\d+")
def norm(x):
    if isinstance(x,str): return PORT.sub("localhost:PORT",x)
    if isinstance(x,dict): return {k:norm(v) for k,v in x.items() if k not in IGNORE}
    if isinstance(x,list): return [norm(v) for v in x]
    return x
def diff(a,b,ch=""):
    r=[]
    if type(a)!=type(b): return [(ch,a,b)]
    if isinstance(a,dict):
        for k in sorted(set(a)|set(b)): r+=diff(a.get(k),b.get(k),ch+"."+str(k))
    elif isinstance(a,list):
        if len(a)!=len(b): return [(ch+".len",len(a),len(b))]
        for i,(x,y) in enumerate(zip(a,b)): r+=diff(x,y,ch+"[%d]"%i)
    elif a!=b: r.append((ch,a,b))
    return r
t=io.open(sys.argv[1],encoding="utf-8").read(); i=t.rindex("ERGEBNIS ")
d=json.loads(t[i+9:].strip().split("\n")[0])
aus,ein={},{}
for s in d["saetze"]:
    for l in s.get("laeufe",[]):
        k=(str(l.get("nr")), str(l.get("breite")), str(l.get("schema") or l.get("thema")))
        (ein if l.get("cleWert") else aus)[k]=norm({kk:vv for kk,vv in l.items() if kk not in IGNORE})
tot=0
print("# %s : CLE ETEINTE contre CLE ALLUMEE, banc par banc (bruit exclu : %s)" % (sys.argv[1].split('/')[-1], ", ".join(sorted(BRUIT))))
for k in sorted(set(aus)&set(ein), key=str):
    dd=[x for x in diff(aus[k],ein[k]) if x[0] not in BRUIT]
    tot+=len(dd)
    print("  %-62s %s" % (str(k), "identique" if not dd else "%d ecart(s)"%len(dd)))
    for ch,x,y in dd: print("      %-40s %r -> %r" % (ch, str(x)[:48], str(y)[:48]))
print("TOTAL ECARTS HORS BRUIT =", tot)
