import sys,json,os
D=os.path.dirname(os.path.abspath(__file__))+"/"
# usage: upd.py fichier.json  -> {"tete":{"préfixe":"ligne neuve"},"etats":{...},"corps":{...}} ; remplace la 1re ligne commençant par le préfixe (ou l'ajoute)
spec=json.load(open(sys.argv[1]))
for f,m in spec.items():
    p=D+f+".md"; ls=open(p).read().split("\n")
    for pre,new in m.items():
        for i,l in enumerate(ls):
            if l.startswith(pre): ls[i]=new; break
        else: ls.append(new)
    open(p,"w").write("\n".join(ls))
