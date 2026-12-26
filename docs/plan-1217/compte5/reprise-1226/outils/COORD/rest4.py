import subprocess,re
S='/tmp/claude-0/s/982755148180/scratchpad/';P=S+'bus/docs/plan-1217/'
g=lambda *a: subprocess.run(['git','-C','/home/user/josan-app',*a],capture_output=True).stdout.decode('utf8','replace')
lots=open(P+'compte5/reprise-1226/PROMPT-REPRISE.md').read(); sec=lots[lots.index('## 5. Tous'):lots.index('### 5 e')]
sh=set()
for h in set(re.findall(r'\b[0-9a-f]{11}(?:[0-9a-f]{29})?\b',sec)):
    f=g('rev-parse','--verify','-q',h+'^{commit}').strip()
    if f: sh.add(f)
inter=open(P+'compte5/reprise-1226/INTERDITS.md').read(); W=open(S+'prod/warum-nicht.txt').read(); ou=open(P+'compte4/reprise-1224/OUBLIES-1226.md').read()
br={}
import glob
for f in glob.glob(P+'**/BRANCHES.tsv',recursive=True):
    for l in open(f,errors='replace'):
        c=l.rstrip('\n').split('\t'); br[tuple(c[:3])]=c
btx='\n'.join('\t'.join(c) for c in br.values())
args=['for-each-ref','--no-merged=ccdc2727b50a']+['--no-merged='+x for x in sh]+['--sort=-committerdate','--format=%(refname:lstrip=3)|%(objectname:short=11)|%(committerdate:format:%m-%d %H:%M)|%(committerdate:unix)|%(subject)','refs/remotes/origin/c4','refs/remotes/origin/c2']
R=[l.split('|',4) for l in g(*args).splitlines()]
print(len(sh),'offen',len(R))
n=0;c={}
for b,s,d,u,t in R:
    if float(u)<1798066800-0: c['vor 24.12.']=c.get('vor 24.12.',0)+1; continue
    v=''
    if s in inter: v='INTERDITS'
    elif re.search(r'^'+re.escape(b)+r'\|',W,re.M) or s in W: v='WARUM'
    elif s in ou.split('## 5')[1]: v='FERTIG'
    elif s in btx: v='BRANCHES'
    c[v]=c.get(v,0)+1
    if not v: print(b,s,d,t[:130],sep=' | ')
print(c)
print('---')
Z={}
for b,s,d,u,t in R:
    if s in btx and s not in inter:
        c=next((c for c in br.values() if s in ' '.join(c)),None)
        Z.setdefault(c[3][:60] if c and len(c)>3 else '?',[]).append((b,s,(c or [''])[-1][:150]))
for k,v in Z.items(): print(k,len(v)); [print('    ',*x) for x in v[:0]]
print(list(br.values())[:3])
