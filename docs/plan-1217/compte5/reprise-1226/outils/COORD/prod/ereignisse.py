# ereignisse.py <gespeicherte antwort von list_events> [zeichen] : nur Texte, Werkzeugaufrufe kurz
import json,sys
t=open(sys.argv[1],encoding='utf-8').read(); n=int(sys.argv[2]) if len(sys.argv)>2 else 600
i=t.find('{'); d=json.JSONDecoder().raw_decode(t[i:])[0]; d=d.get('ccr',d); L=d.get('data',[])
def teile(o,aus):
    if isinstance(o,dict):
        ty=o.get('type')
        if ty=='text' and isinstance(o.get('text'),str): aus.append(('T',o['text'])); return
        if ty=='tool_use': aus.append(('U',o.get('name','')+' '+json.dumps(o.get('input',{}),ensure_ascii=False)[:220])); return
        if ty=='tool_result': return
        for v in o.values(): teile(v,aus)
    elif isinstance(o,list):
        for v in o: teile(v,aus)
for e in L:
    a=[]; teile({k:v for k,v in e.items() if k!='created_at'},a); art=[k for k in e if k!='created_at']
    if not a and 'result' in e: a.append(('E',json.dumps(e['result'],ensure_ascii=False)[:300]))
    for x,b in a: print(e['created_at'][11:19],','.join(art),x,b[:n].replace('\n',' '))
