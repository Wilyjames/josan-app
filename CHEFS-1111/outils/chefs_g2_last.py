import sys,json,glob,os
D='/root/.claude/projects/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/tool-results/'
def find_msg(o):
    if isinstance(o,dict):
        if isinstance(o.get('content'),list) and o.get('role')=='assistant': return o
        for v in o.values():
            r=find_msg(v)
            if r: return r
    return None
def last(path):
    t=open(path).read()
    i=t.index('{"ccr"'); d=json.JSONDecoder().raw_decode(t[i:])[0]['ccr']
    texts=[]
    for e in d.get('data',[]):
        if 'assistant' not in e: continue
        m=find_msg(e['assistant'])
        if not m: continue
        for c in m['content']:
            if c.get('type')=='text' and c.get('text','').strip(): texts.append((e.get('created_at','')[11:19],c['text']))
    return texts
# usage: last.py K [maxchars] [ntexts]  -> K-th most recent list_events file
k=int(sys.argv[1]); mc=int(sys.argv[2]) if len(sys.argv)>2 else 5000; n=int(sys.argv[3]) if len(sys.argv)>3 else 1
fs=sorted(glob.glob(D+'*list_events*'),key=os.path.getmtime)
for ts,x in last(fs[-k])[-n:]:
    print('@',ts); print(x[:mc]); print('=====')
