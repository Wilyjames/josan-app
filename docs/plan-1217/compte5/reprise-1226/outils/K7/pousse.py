import json,sys,glob,re,collections,subprocess,os
S=os.path.dirname(os.path.abspath(__file__));k=json.load(open("/home/user/k7-sp/scripts/wily-trainiert-1225/klassen.json"))
seen={};out=[];bad=0;order=[]
for f in sorted(glob.glob(S+"/[0-9].txt")):
    c=None;main=collections.Counter();nb=collections.Counter()
    for l in open(f):
        l=l.rstrip("\n").strip()
        if not l: continue
        if l.startswith("## "): c=l[3:]; assert c in k,c; order.append(c); continue
        if l.startswith(">"): cl,t=l[1:].split(" ",1); nb[c]+=1
        else: cl,t=c,l; main[c]+=1
        if cl not in k: print("KLASSE?",l);bad=1
        n=re.sub(r"\W+"," ",t.lower()).strip()
        if n in seen: print("DOPPELT",t,seen[n],cl);bad=1
        seen[n]=cl; out.append(f"{cl}\tk7\t{t}")
    for c in main:
        if main[c]!=40 or nb[c]!=10: print("ZAHL",c,main[c],nb[c]);bad=1
print(len(order),"Klassen",len(out),"Sätze")
if bad: sys.exit(1)
d=subprocess.check_output("find /home/user/bus/docs/plan-1217/compte4 -type d -name wily-examen",shell=True,text=True).split()[0]
open(d+"/SAETZE-TRAIN-K7-1226.tsv","w").write("\n".join(out)+"\n");print(d)
