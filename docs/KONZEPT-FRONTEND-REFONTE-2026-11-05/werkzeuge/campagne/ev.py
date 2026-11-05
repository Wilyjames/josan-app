import json,sys,re
p=sys.argv[1]; raw=open(p,encoding='utf-8',errors='replace').read()
# the file may contain the tag wrapper; find first '{'
i=raw.find('{'); j=raw.rfind('}'); 
try:
    d=json.loads(raw[i:j+1])
except Exception as e:
    print("PARSE ERR",e); print(raw[:500]); sys.exit()
ccr=d.get('ccr',d); evs=ccr.get('data',[])
print("events:",len(evs),"has_more:",ccr.get('has_more'),"first:",ccr.get('first_id'))
def text(ev):
    data=ev.get('data',{}) if isinstance(ev,dict) else {}
    out=[]
    for k in ('user','assistant'):
        if k in data:
            m=data[k].get('message',data[k])
            c=m.get('content') if isinstance(m,dict) else m
            if isinstance(c,str): out.append((k,c))
            elif isinstance(c,list):
                for b in c:
                    if isinstance(b,dict) and b.get('type')=='text': out.append((k,b['text']))
                    elif isinstance(b,dict) and b.get('type')=='tool_use': out.append((k+'/tool',json.dumps(b.get('input'))[:300]))
    return out
mode=sys.argv[2] if len(sys.argv)>2 else 'user'
n=0
for ev in evs:
    for k,t in text(ev):
        if mode=='user' and k=='user' and not t.startswith('<') :
            print("=== USER:",t[:1500].replace('\n',' ')); n+=1
        if mode=='assistant' and k=='assistant':
            print("=== ASSISTANT:",t[:1200].replace('\n',' ')); n+=1
        if mode=='tools' and k=='assistant/tool':
            print("=== TOOL:",t[:300]); n+=1
print("count",n)
