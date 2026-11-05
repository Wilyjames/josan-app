import json,sys
p=sys.argv[1]; mode=sys.argv[2]; maxlen=int(sys.argv[3]) if len(sys.argv)>3 else 1500
raw=open(p,encoding='utf-8',errors='replace').read()
i=raw.find('{'); j=raw.rfind('}'); d=json.loads(raw[i:j+1]); ccr=d.get('ccr',d); evs=ccr.get('data',[])
def blocks(node):
    m=node.get('message') if isinstance(node,dict) else None
    if m is None and isinstance(node,dict) and 'internal_anthropic_catchall' in node:
        m=node['internal_anthropic_catchall'].get('message')
    if not isinstance(m,dict): return []
    c=m.get('content')
    if isinstance(c,str): return [('text',c)]
    out=[]
    for b in c or []:
        if not isinstance(b,dict): continue
        t=b.get('type')
        if t=='text': out.append(('text',b.get('text','')))
        elif t=='tool_use': out.append(('tool',json.dumps(b.get('input'))))
        elif t=='tool_result':
            cc=b.get('content'); s=cc if isinstance(cc,str) else json.dumps(cc)
            out.append(('result',s))
    return out
n=0
for ev in evs:
    ts=ev.get('created_at','')[11:19]
    if mode=='user' and 'user' in ev:
        for t,s in blocks(ev['user']):
            if t=='text' and not s.lstrip().startswith('<'): print(f"=== USER {ts}: {s[:maxlen]}"); n+=1
    if mode=='assistant' and 'assistant' in ev:
        for t,s in blocks(ev['assistant']):
            if t=='text': print(f"=== ASSISTANT {ts}: {s[:maxlen]}"); n+=1
print("count",n)
