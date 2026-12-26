# namen-scan.py <ordner> : sucht echte Namen in Dateien. Druckt nur Datei und Anzahl, nie einen Namen.
import subprocess,json,sys,os,re
S='/tmp/claude-0/s/982755148180/scratchpad'
q="select (select jsonb_agg(distinct name) from public.profiles where name is not null) as p, (select jsonb_agg(distinct m->>'name') from public.app_state s, jsonb_array_elements(case when jsonb_typeof((s.value::jsonb)->'mitarbeiter')='array' then (s.value::jsonb)->'mitarbeiter' else '[]'::jsonb end) m where s.key='state:stammdaten') as m"
r=subprocess.run(['node',S+'/bus/docs/plan-1217/outils/qfull.mjs','uvtruhrykxkvjutbzkup',q],capture_output=True,text=True).stdout.strip().split('\n')[-1]
try: d=json.loads(r[r.index('['):])[0]
except Exception as e: print('nicht gelesen',r[:80].replace('\n',' ')); sys.exit(1)
N=set(x for x in (d.get('p') or [])+(d.get('m') or []) if x and len(x)>4)
voll=set(); nach=set()
for n in N:
    t=[w for w in re.split(r'[\s,]+',n) if len(w)>2]
    if len(t)>=2: voll.add(n.lower()); voll.add(' '.join(reversed(t)).lower()); nach|={w for w in t if len(w)>=5}
print('Personen',len(N),'Wortteile',len(nach))
STOP={'josan','master','admin','lohn','büro','fuhrpark','verwaltung','einsatz','leiter','teamleiter','test','probe','manager','quality','administrator'}
for w,_,fs in os.walk(sys.argv[1]):
    for f in fs:
        p=os.path.join(w,f)
        try: s=open(p,encoding='utf8').read()
        except Exception: continue
        l=s.lower(); a=sum(1 for n in voll if n in l); wo=set(re.findall(r'[A-Za-zÄÖÜäöüß]{5,}',s)); b=[x for x in wo if x in nach and x.lower() not in STOP]
        if a or b: print(os.path.relpath(p,sys.argv[1]),'· ganze Namen',a,'· Wortteile',len(b))
