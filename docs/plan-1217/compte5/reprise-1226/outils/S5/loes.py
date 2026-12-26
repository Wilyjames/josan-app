# loes.py datei idx a|b [alt=>neu ...]  : eine Seite des Konflikts nehmen
import sys,re
f,i,s=sys.argv[1],int(sys.argv[2]),sys.argv[3]; t=open(f).read()
ms=list(re.finditer(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",t,re.S)); m=ms[i]; x={"a":m[1],"b":m[2],"ab":m[1]+m[2],"0":""}[s]
for r in sys.argv[4:]:
    a,b=r.split("=>>",1); assert x.count(a)==1,(a,x.count(a)); x=x.replace(a,b)
open(f,"w").write(t[:m.start()]+x+t[m.end():])
