import re,sys,glob,os
S="/tmp/claude-0/s/169228805995/scratchpad/"
def l(n):
    r={}
    for f in glob.glob(S+f"rw-{n}/*.md"):
        t=open(f).read().split("### Richtige Karte")[0]; m=os.path.basename(f)[:-3]
        for z in t.split("\n"):
            c=[x.strip() for x in z.strip("| ").split(" | ")]
            if len(c)==6 and c[3] in("gefahr","daneben","nichts","gehalten","gefangen","weiter","panne"): r[(m,c[0],c[2])]=(c[3],c[4],c[5])
    return r
a,b=l(sys.argv[1]),l(sys.argv[2]); only=sys.argv[3].split(",") if len(sys.argv)>3 else None
mods={k[0] for k in a}&{k[0] for k in b}
neu=[k for k in b if k not in a and k[0] in mods]; weg=[k for k in a if k not in b and k[0] in mods]
for m in sorted(mods): print(m,"falsch vorher",sum(k[0]==m for k in a),"jetzt",sum(k[0]==m for k in b),"neu falsch",sum(k[0]==m for k in neu),"repariert",sum(k[0]==m for k in weg),"| gefahr",sum(k[0]==m and v[0]=="gefahr" for k,v in a.items()),"→",sum(k[0]==m and v[0]=="gefahr" for k,v in b.items()))
gneu=[k for k in b if b[k][0]=="gefahr" and (a.get(k,("",))[0]!="gefahr") and k[0] in mods]
print("GEFAHR NEU",len(gneu))
for k in sorted(neu,key=lambda k:(b[k][0]!="gefahr",k)):
    if not only or k[0] in only: print(k[0],"|",k[1],"|",k[2][:120],"|",b[k][0],"|",b[k][1][:90],"|",b[k][2])
