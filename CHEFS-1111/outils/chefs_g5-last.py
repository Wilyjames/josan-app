import sys,json,re
# usage: g5-last.py <fichier> [maxchars]  -> dernier texte assistant
t=open(sys.argv[1]).read()
i=t.find('{"ccr"'); 
if i<0: i=t.find('{')
dec=json.JSONDecoder()
obj,_=dec.raw_decode(t[i:])
ev=obj.get('ccr',obj).get('data',[])
texts=[]
def walk(x):
    if isinstance(x,dict):
        if x.get('type')=='text' and isinstance(x.get('text'),str): texts.append(x['text'])
        for v in x.values(): walk(v)
    elif isinstance(x,list):
        for v in x: walk(v)
for e in ev:
    texts.append(None); walk(e)
# dernier événement ayant du texte
out=[];cur=[]
for x in texts:
    if x is None:
        if cur: out.append('\n'.join(cur))
        cur=[]
    else: cur.append(x)
if cur: out.append('\n'.join(cur))
m=int(sys.argv[2]) if len(sys.argv)>2 else 9000
print(len(ev),'evts;',len(out),'textes; dernier =',len(out[-1]) if out else 0,'car.')
k=int(sys.argv[3]) if len(sys.argv)>3 else -1
if k==0: out=[max(out,key=len)]; k=-1
print(out[k][:m] if out else "")
