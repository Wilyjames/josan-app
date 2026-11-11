import sys,re,time
p="/tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/chefs/groupe-4.md"
t=open(p).read()
n=int(sys.argv[1]); head=sys.argv[2]; note=sys.argv[3]
now=time.strftime("%H:%M",time.gmtime())
lines=t.split("\n")
lines[0]="# Groupe 4 (Audit/Revue 35–50) — passage %d, %s UTC"%(n,now)
lines[1]=head
t="\n".join(lines)
if "## Journal des passages" not in t: t+="\n## Journal des passages\n"
t+="- p%d %s : %s\n"%(n,now,note)
open(p,"w").write(t)
