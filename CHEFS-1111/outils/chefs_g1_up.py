import json,sys
# usage: up.py <json file with {"rep":[[a,b],...],"st":{...}}>
u=json.load(open(sys.argv[1])); c=open('corps.md').read()
for a,b in u.get('rep',[]):
    if a not in c: print('ABSENT:',a[:60]); continue
    c=c.replace(a,b)
open('corps.md','w').write(c)
s=json.load(open('state.json')); s.update(u.get('st',{})); json.dump(s,open('state.json','w'),ensure_ascii=False)
