import sys,re
F=sys.argv[1]; pairs=[a.split("=",1) for a in sys.argv[2:]]
L=open(F,encoding="utf8").read().split("\n"); d=dict(pairs); done=0
for k,l in enumerate(L):
    m=re.match(r"^\| (\d+[a-z]?) \|",l)
    if m and m.group(1) in d:
        p=l.rstrip().rstrip("|").rstrip(); j=p.rfind(" | ")
        L[k]=p[:j+3]+d[m.group(1)]+" — avant : "+p[j+3:]+" |"; done+=1
open(F,"w",encoding="utf8").write("\n".join(L)); print(done)
