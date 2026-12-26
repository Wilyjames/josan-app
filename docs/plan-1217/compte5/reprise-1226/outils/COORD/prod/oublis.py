#!/usr/bin/env python3
# oublis.py : ce qui est programmé et PAS en production. Lots (lignes de FILE-LOTS + branches c4/* du 24.12.) et clés du code ; chaque ligne porte sa raison (warum-nicht.txt), sinon « À FAIRE ».
import subprocess, json, re, datetime, glob, os
S='/tmp/claude-0/s/982755148180/scratchpad'; W=S+'/wt-lot'; L=S+'/prod/lots'; F=S+'/bus/docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md'
def g(*a): return subprocess.run(['git','-C',W,*a],capture_output=True,text=True).stdout.strip()
band=open(L+'/band.txt').read(); prod=re.findall(r'IN PRODUKTION \S+ ([0-9a-f]{11})',band)[-1]
hist=set(g('rev-list',prod).split('\n'))
zeilen=[(os.path.getmtime(f),open(f).read().split('|')[0]) for f in glob.glob(L+'/*-zeile.txt')]
geplant=set()
for t,s in sorted(zeilen)[-6:]: geplant|=set(g('rev-list',s,'^'+prod).split('\n'))
warum={}
for l in open(S+'/prod/warum-nicht.txt'):
    if '|' in l and not l.startswith('#'): k,v=l.rstrip('\n').split('|',1); warum[k.strip()]=v.strip()
kand={}
for l in open(F):
    if re.match(r'\| \d\d:\d\d \|',l): continue
    for m in re.findall(r'\b[0-9a-f]{40}\b',l)[:1]: kand.setdefault(m,('file',l[:0]))
for r in g('for-each-ref','--format=%(objectname)|%(refname:lstrip=3)|%(committerdate:unix)','refs/remotes/origin/c4').split('\n'):
    s,n,u=r.split('|')
    if float(u)>datetime.datetime(2026,12,24,6).timestamp() and not re.search(r'zug\d|-stand|stadt',n): kand[s]=(n,'')
aus={'en production':0,'en route':0,'raison':[],'a faire':[]}; koepfe=[]
for s,(n,_) in kand.items():
    if s in hist: aus['en production']+=1; continue
    if s in geplant: aus['en route']+=1; continue
    i=g('log','-1','--format=%cd|%s','--date=format:%d.%m. %H:%M',s)
    if not i: aus['a faire'].append(('?',n,s[:11],'commit introuvable')); continue
    d,t=i.split('|',1); w=next((v for k,v in warum.items() if s.startswith(k) or k==n),None)
    koepfe.append((d,n,s,t[:110],w))
# un lot contenu dans un autre lot pas posé ne compte qu'une fois
alle={k[2] for k in koepfe}
for d,n,s,t,w in koepfe:
    if not w and any(o!=s and subprocess.run(['git','-C',W,'merge-base','--is-ancestor',s,o]).returncode==0 for o in alle): continue
    aus['raison' if w else 'a faire'].append((d,n,s[:11],w or t))
def sql(q):
    o=subprocess.run(['bash',S+'/prod/sql.sh','uvtruhrykxkvjutbzkup',q],capture_output=True,text=True).stdout; return json.loads(o[o.index('['):])
P=sql("select k,v from public.app_config, jsonb_each_text(value) e(k,v) where key='read_from'"); an={x['k'] for x in P if x['v'] in ('an','ein','on','true')}; da={x['k']:x['v'] for x in P}
def cles(rev):
    t=subprocess.run(['git','-C',W,'grep','-hoE',r"[\"'\`][a-z][a-z0-9_.]*:[a-z0-9_]+_12[0-9]{2}[\"'\`]",rev,'--','src/',':!src/**/__tests__/**',':!src/__tests__/**'],capture_output=True,text=True).stdout.split('\n'); return {x[1:-1] for x in t if x}
code=cles(prod); k=[]
for c in sorted(code-an): k.append((c,'« '+da[c]+' » dans la base' if c in da else 'jamais posée',warum.get(c,'')))
json.dump({'prod':prod,'lots':aus,'cles':k,'cles_an':len(code&an)},open(S+'/oublis.json','w'),ensure_ascii=False)
print(prod,'| lots en production',aus['en production'],'| en route',aus['en route'],'| raison',len(aus['raison']),'| À FAIRE',len(aus['a faire']))
for x in sorted(aus['a faire'],reverse=True): print('  ',*x)
print('clés du code allumées',len(code&an),'| pas allumées',len(k),'dont sans raison',len([x for x in k if not x[2]]))
for x in k:
    if not x[2]: print('  ',x[0],x[1])
