import subprocess,os,re,sys
from concurrent.futures import ThreadPoolExecutor
S='/tmp/claude-0/s/982755148180/scratchpad/';R=S+'wt-h94'
nz=lambda l: re.sub(r'\s+',' ',l).strip()
A=set()
for d in ('src','supabase','workers','scripts','public'):
    for r,ds,fs in os.walk(R+'/'+d):
        if 'node_modules' in r: continue
        for f in fs:
            if f.endswith(('.js','.jsx','.mjs','.css','.sql','.ts')) and not f.endswith('.gen.js'):
                try:
                    for l in open(r+'/'+f,errors='replace'):
                        x=nz(l)
                        if len(x)>=12: A.add(hash(x))
                except OSError: pass
B="live-alle-profile-1226 restes-gefahr-1226 k7-start-buero-1225 ma-telefon-zug56b-1225 leben-vorlauf-1225 lohn-regler-beweis-1225 bau-speicher-zug34-1224 dossier-zehn-1225 z0-examen-ki-1224 k7-rouges33-1224 t33-ecrans-1224 k7-cles-1224 wenn-zahl-1224 ma-bester-plan-1224 krank-monat-zu-1224 ma-ruhe-mein-1224 ruhe-app-1224 ma-ruhe-schluessel-1224 paie-leitstand-zug14-1224 lohn-rueckgabe-zeichen-1224 paie-lot3-1224 paie-leitstand-lot2-1224 h98-josan-tag-1224 ma-lohn-wege-1224 brotli-stand-1213 suche-panne-1224 s1-panne-suche-1224 coord-leser-1226 smart3-halb-1226 s5-halb-1226".split()
def f(b):
    try: o=subprocess.run(['git','-C',R,'log','-p','-U0','--no-merges','--format=%x01%h','origin/c4/'+b,'--not','ccdc2727b50a','--','src','supabase','workers',':!*__tests__*',':!*.json',':!*.gen.js',':!*.md'],capture_output=True,timeout=75).stdout.decode('utf8','replace')
    except subprocess.TimeoutExpired: return f'{b} | zu langsam'
    n=0;d=[];fi={};cur='';c=o.count('\x01')
    for l in o.split('\n'):
        if l.startswith('+++ '): cur=l[6:]; continue
        if l[:1]!='+': continue
        x=nz(l[1:])
        if len(x)<12 or x.startswith(('//','*','/*','--')): continue
        n+=1
        if hash(x) not in A: d.append(x); fi[cur]=fi.get(cur,0)+1
    return f"{b} | commits {c} | lignes {n} | absentes {len(d)} | "+', '.join(f'{os.path.basename(k)}:{v}' for k,v in sorted(fi.items(),key=lambda z:-z[1])[:4])
with ThreadPoolExecutor(6) as e:
    for r in e.map(f,B): print(r,flush=True)
