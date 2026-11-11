import sys,time
p="/tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/chefs/groupe-4.md"
t=open(p).read()
now=time.strftime("%H:%M",time.gmtime())
if len(sys.argv)>2 and sys.argv[2]:
    ls=t.split("\n"); ls[1]=sys.argv[2]; t="\n".join(ls)
t+="- %s : %s\n"%(now,sys.argv[1])
open(p,"w").write(t)
