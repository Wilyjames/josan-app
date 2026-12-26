import sys,os
f=sys.argv[1]; ab=int(sys.argv[2]) if len(sys.argv)>2 else 0
for b in open(f).read().split("§ ")[1+ab:]:
    L=b.split("\n"); print("§",L[0])
    for l in L[1:]:
        t=l.strip()
        if t: print("   ",t[:330] if not t.startswith("BASIS") else t[:180])
