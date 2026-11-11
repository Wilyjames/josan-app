import re,sys,json,os,glob,time
d="/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/"
B="/tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/chefs/"
f=d+"mcp-claude-code-remote-list_sessions-%s.txt"%sys.argv[1]
t=open(f).read()
data=json.loads(t[t.find('{"ccr"'):t.rfind('}}')+2])["ccr"]["data"]
pp=B+"g4tools/prev.json"
prev=json.load(open(pp)) if os.path.exists(pp) else {}
cur={};rows=[];chg=[]
for s in data:
    m=re.match(r"(Audit|Revue) (\d+)",s["title"])
    if not (m and 35<=int(m.group(2))<=50): continue
    st=s["session_status"].replace("SESSION_STATUS_","")+"/"+s["status_bucket"].replace("SESSION_STATUS_BUCKET_","")
    key=s["title"][:8]+"|"+s["id"]
    if st.startswith("ARCHIVED") and any(k.startswith(s["title"][:8]+"|") and not v.startswith("ARCHIVED") for k,v in cur.items()): continue
    cur[key]=st
    rows.append((s["title"],s["id"],st,(s.get("task_summary") or "")[:90]))
    if prev.get(key)!=st: chg.append("%s %s : %s -> %s"%(s["title"][:24],s["id"][-6:],prev.get(key),st))
json.dump(cur,open(pp,"w"))
now=time.strftime("%H:%M:%S",time.gmtime())
n=lambda x:sum(1 for r in rows if x in r[2])
live="<!--LIVE-->\n**État vivant %s UTC** — RUNNING %d · IDLE %d · PENDING %d · ARCHIVED %d\n\n| fenêtre | id | état | activité |\n|---|---|---|---|\n"%(now,n("RUNNING"),n("IDLE"),n("PENDING"),n("ARCHIVED"))
for r in sorted(rows): live+="| %s | …%s | %s | %s |\n"%(r[0][:30],r[1][-6:],r[2],r[3].replace("|","/"))
live+="<!--/LIVE-->\n"
g=open(B+"groupe-4.md").read()
ls=g.split("\n"); ls[0]=re.sub(r"— .*$","— relevé %s UTC (10.11→11.11)"%now,ls[0]); g="\n".join(ls)
if "<!--LIVE-->" in g: g=re.sub(r"<!--LIVE-->.*?<!--/LIVE-->\n",lambda m:live,g,flags=re.S)
else:
    k=g.find("\n",g.find("\n")+1)+1; g=g[:k]+live+g[k:]
open(B+"groupe-4.md","w").write(g)
print(now,"R%d I%d P%d A%d"%(n("RUNNING"),n("IDLE"),n("PENDING"),n("ARCHIVED")))
for c in chg: print(" ",c)
