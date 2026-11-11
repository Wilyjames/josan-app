import re,sys,json,os,glob
d="/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/"
f=max(glob.glob(d+"mcp-claude-code-remote-list_sessions-*.txt"),key=os.path.getmtime)
t=open(f).read()
i=t.find('{"ccr"'); j=t.rfind('}}')
data=json.loads(t[i:j+2])["ccr"]["data"]
prev_p=os.path.dirname(os.path.abspath(sys.argv[0]))+"/prev.json"
prev=json.load(open(prev_p)) if os.path.exists(prev_p) else {}
cur={}
for s in data:
    m=re.match(r"(Audit|Revue) (\d+)",s["title"])
    if not m or not 35<=int(m.group(2))<=50: 
        if not re.search(r"reprise|Correctifs",s["title"]): continue
    st=s["session_status"].replace("SESSION_STATUS_","")+"/"+s["status_bucket"].replace("SESSION_STATUS_BUCKET_","")
    cur[s["id"]]=st
    flag="" if prev.get(s["id"])==st else "  <-- CHANGE (avant: %s)"%prev.get(s["id"])
    print(s["title"][:28].ljust(28),s["id"][-6:],st,(s.get("task_summary") or "")[:70],flag)
json.dump(cur,open(prev_p,"w"))
print(len(cur),os.path.basename(f))
