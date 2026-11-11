import re,json,sys,glob,os
d='/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/'
f=max(glob.glob(d+'mcp-claude-code-remote-list_sessions-*.txt'),key=os.path.getmtime)
t=open(f).read()
i=t.index('{"ccr"'); c=json.JSONDecoder().raw_decode(t[i:])[0]['ccr']
for s in c['data']:
    m=re.match(r'(Audit|Revue) (\d+)',s['title'])
    if not m or not 18<=int(m.group(2))<=34: continue
    if m.group(1)=='Audit' and '-a' not in sys.argv: continue
    print(m.group(1)[0]+m.group(2),s['id'][-6:],s['session_status'][15:],s['status_bucket'][22:],s['updated_at'][11:16],'|',s.get('task_summary','')[:90])
