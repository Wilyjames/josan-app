# namen.py : lädt die echten Namen (nur im Speicher) ; Funktionen treffer(text), maske(text). Druckt nie einen Namen.
import subprocess,json,re
S='/tmp/claude-0/s/431028195639/scratchpad'
def lade():
    q="select (select jsonb_agg(distinct name) from public.profiles where name is not null) as p, (select jsonb_agg(distinct name) from public.mitarbeiter where name is not null) as m"
    r=subprocess.run(['bash','-c','source '+S+'/prod/umgebung-pose.sh >/dev/null 2>&1; node '+S+'/bus/docs/plan-1217/outils/qfull.mjs uvtruhrykxkvjutbzkup "$0"',q],capture_output=True,text=True,timeout=60).stdout.strip().split('\n')[-1]
    d=json.loads(r[r.index('['):])[0]; N=set(x.strip() for x in (d.get('p') or [])+(d.get('m') or []) if x and len(x.strip())>3)
    voll=set(); teil=set()
    STOP={'josan','master','admin','lohn','büro','buero','fuhrpark','verwaltung','einsatz','leiter','teamleiter','test','probe','manager','quality','administrator','einsatzleiter','einsatzleitung','chefin','chef','geschäftsführung','geschaeftsfuehrung','disposition','projekt','projektmanager','management','leistungsnachweise','statistiker','mitarbeiter','qualität','personal','support','system','konto','demo','staging','nutzer','lager','material','technik'}
    for n in N:
        t=[w for w in re.split(r'[\s,./()-]+',n) if len(w)>2 and w.lower() not in STOP]
        if len(t)>=2: voll.add(' '.join(t).lower()); voll.add(' '.join(reversed(t)).lower()); voll.add(n.lower())
        teil|={w.lower() for w in t if len(w)>=4}
    return N,voll,teil-STOP
N,VOLL,TEIL=lade()
W=re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿ]{4,}")
def treffer(s):
    l=s.lower(); return sum(1 for n in VOLL if n in l), sorted({w for w in W.findall(s) if w.lower() in TEIL and w[0].isupper()})
def maske(s,extra=()):
    n=0
    for v in sorted(VOLL,key=len,reverse=True):
        s,k=re.subn(re.escape(v),'[Name]',s,flags=re.I); n+=k
    def f(m):
        nonlocal n
        if m.group(0).lower() in TEIL or m.group(0).lower() in extra: n+=1; return '[Name]'
        return m.group(0)
    return W.sub(f,s),n
if __name__=='__main__': print('Personen',len(N),'ganze Formen',len(VOLL),'Wortteile',len(TEIL))
