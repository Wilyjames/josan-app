import sys,re
for p in sys.argv[1:]:
    out=[];st=0;n=0
    for l in open(p).read().split("\n"):
        if l.startswith("<<<<<<< "): st=1;n+=1;continue
        if st==1 and l=="=======": st=2;continue
        if st==2 and l.startswith(">>>>>>> "): st=0;continue
        if st==1: continue
        out.append(l)
    open(p,"w").write("\n".join(out)); print(p,n,"blocs → theirs")
