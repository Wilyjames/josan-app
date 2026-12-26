import re,glob,os,sys
S="/tmp/claude-0/s/911395055093/scratchpad/"
def l(n):
    r={}
    for f in glob.glob(S+f"rw-{n}/*.md"):
        t=open(f).read().split("### Richtige Karte")[0]; m=os.path.basename(f)[:-3]; r.setdefault(m,{})
        for z in t.split("\n"):
            c=[x.strip() for x in z.strip("| ").split(" | ")]
            if len(c)==6 and c[3] in("gefahr","daneben","nichts","gehalten","gefangen","weiter","panne"): r[m][(c[0],c[2])]=c[3]
    return r
a,b=l("l65"),l("l67"); M=sorted(set(a)&set(b)); print(M)
A={(m,)+k:v for m in M for k,v in a[m].items()}; B={(m,)+k:v for m in M for k,v in b[m].items()}
g=lambda d:sum(v=="gefahr" for v in d.values())
n=[k for k in B if k not in A]
print("ratées",len(A),"→",len(B),"| fausses cartes",g(A),"→",g(B),"| passaient avant",len(n),"dont fausse carte",sum(B[k]=="gefahr" for k in n),"| ratées avant autrement, fausse carte maintenant",sum(v=="gefahr" and k in A and A[k]!="gefahr" for k,v in B.items()),"| réparées",sum(k not in B for k in A))
