import json,sys,re
# usage: g3rep.py file  -> prints last result text rows that are not CORRIGÉ + sections after "Décisions"/"Hors"
t=open(sys.argv[1]).read()
c=json.JSONDecoder().raw_decode(t[t.index('{"ccr"'):])[0]['ccr']
res=[e['result']['internal_anthropic_catchall'].get('result','') for e in c['data'] if 'result' in e]
r=max(res[-3:],key=len) if res else ''
full='-f' in sys.argv
print('LEN',len(r))
for l in r.split('\n'):
    if full or (l.startswith('|') and 'CORRIG' not in l and '---' not in l) or re.search(r'hors p|Hors p|HORS|non corrig|rouge|Tête|tête|Décision',l):
        print(l[:700])
