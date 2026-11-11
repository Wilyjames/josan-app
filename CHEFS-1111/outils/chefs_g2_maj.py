import json,sys
u=json.load(sys.stdin)
d=json.load(open('data.json')); e=json.load(open('etat.json'))
for k,v in u.get('etat',{}).items():
    e[k]['st']=v[0]
    if len(v)>1 and v[1]: e[k]['up']=v[1]
    if len(v)>2: e[k]['ts']=v[2]
for nn,v in u.get('R',{}).items():
    for i,x in enumerate(v):
        if x is not None: d['R'][nn][i]=x
for nn,v in u.get('A',{}).items():
    for i,x in enumerate(v):
        if x is not None: d['A'][nn][i]=x
for f in d['fautes']:
    if f[0] in u.get('fautes',{}):
        v=u['fautes'][f[0]]
        if v[0]: f[3]=v[0]
        f[4]=v[1]
        if len(v)>2: f[5]=v[2]
for f in u.get('fautes_new',[]): d['fautes'].append(f)
d['journal']+=u.get('journal',[])
for k in ('wagons','pret','wagon_pret','archiver','wilfrid'):
    if k in u: d[k]=u[k]
if u.get('passage',1): d['passage']+=1
json.dump(d,open('data.json','w'),ensure_ascii=False); json.dump(e,open('etat.json','w'))
