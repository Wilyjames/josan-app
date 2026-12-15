import sys
p,mode=sys.argv[1],sys.argv[2]
L=open(p).read().split("\n")
out=[];i=0;n=0
while i<len(L):
    if L[i].startswith("<<<<<<< "):
        m=next(j for j in range(i,len(L)) if L[j]=="=======")
        e=next(j for j in range(m,len(L)) if L[j].startswith(">>>>>>> "))
        ours=L[i+1:m]; theirs=L[m+1:e]
        if mode=="etat":
            k=len(out)-1
            while out[k].strip()!="{": k-=1
            prefix=out[k+1:]           # lignes communes de l'élément avant le conflit
            join=["  },","  {"]+prefix
        elif mode=="manifest":
            join=["    ],"]
        else: raise SystemExit("mode?")
        out+=ours+join+theirs; i=e+1; n+=1
    else:
        out.append(L[i]); i+=1
open(p,"w").write("\n".join(out)); print(p,"hunks",n)
