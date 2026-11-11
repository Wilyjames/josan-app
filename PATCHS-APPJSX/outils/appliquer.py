import json,sys
src,dst,pj=sys.argv[1:4]; nur=sys.argv[4:] 
L=open(src,encoding="utf8").read().split("\n"); n=len(L)
for p in json.load(open(pj,encoding="utf8")):
    if nur and p["faute"] not in nur: continue
    i=p["ligne"]-1
    if L[i]!=p["avant"]:
        tr=[k+1 for k,x in enumerate(L) if x==p["avant"]]
        assert len(tr)==1,(p["faute"],p["ligne"],"AVANT introuvable/non unique",tr)
        i=tr[0]-1; print("deplace",p["faute"],p["ligne"],"->",i+1)
    assert "\n" not in p["apres"]; L[i]=p["apres"]
assert len(L)==n
open(dst,"w",encoding="utf8").write("\n".join(L)); print("ok",dst,n-1,"lignes (wc -l)")
