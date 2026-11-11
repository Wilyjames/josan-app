# usage: g3last.py [cap] [regex]  -> dernier rapport du dernier fichier list_events
import json,sys,glob,os,re
d='/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/'
f=max(glob.glob(d+'mcp-claude-code-remote-list_events-*.txt'),key=os.path.getmtime)
t=open(f).read(); c=json.JSONDecoder().raw_decode(t[t.index('{"ccr"'):])[0]['ccr']
res=[(e['created_at'][11:16],e['result']['internal_anthropic_catchall'].get('result','')) for e in c['data'] if 'result' in e]
print([(a,len(b)) for a,b in res])
r=res[-1][1] if res else ''
cap=int(sys.argv[1]) if len(sys.argv)>1 else 1500
if len(sys.argv)>2:
    for l in r.split('\n'):
        if re.search(sys.argv[2],l): print(l[:400])
else: print(r[:cap])
