#!/usr/bin/env python3
# usage: g3tail.py [n] -> n derniers événements (texte court) du dernier fichier list_events
import json,glob,os,sys
d='/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/'
f=max(glob.glob(d+'mcp-claude-code-remote-list_events-*.txt'),key=os.path.getmtime)
t=open(f).read(); c=json.JSONDecoder().raw_decode(t[t.index('{"ccr"'):])[0]['ccr']
n=int(sys.argv[1]) if len(sys.argv)>1 else 5
cap=int(sys.argv[2]) if len(sys.argv)>2 else 400
for e in c['data'][-n:]:
    k=[x for x in e if x!='created_at'][0]; v=e[k]; txt=''
    if k=='result': txt=v['internal_anthropic_catchall'].get('result','')
    else:
        m=v.get('internal_anthropic_catchall',v).get('message',{}); co=m.get('content')
        for b in (co if isinstance(co,list) else [{'type':'text','text':str(co)}]):
            if b.get('type')=='text': txt+=b['text']
            elif b.get('type')=='tool_use': txt+='[tool] '+json.dumps(b.get('input'),ensure_ascii=False)[:200]
            elif b.get('type')=='tool_result': txt+='[res] '+json.dumps(b.get('content'),ensure_ascii=False)[:200]
    print(e['created_at'][11:19],k,'|',txt[:cap].replace('\n',' '))
