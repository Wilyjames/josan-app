# auf.py <alt> <neu> <depuis> : quelles lignes posées depuis <depuis> et encore dans <alt> manquent dans <neu> ?
import subprocess,sys,re
from collections import Counter
g=lambda *a:subprocess.run(['git',*a],capture_output=True,text=True,errors='replace').stdout
alt,neu,seit=sys.argv[1:4]
geaendert=[f for f in g('diff','--name-only',alt,neu,'--','src','scripts','supabase').split('\n') if f and not re.search(r'__tests__|\.gen\.|fichenIndex|echtzeitKarte',f)]
steps=[l.split(' ',1) for l in g('log','--first-parent','--format=%H %s',f'{seit}..{alt}').strip().split('\n') if l]
n=0
for f in geaendert:
    A=Counter(g('show',f'{alt}:{f}').split('\n'));N=Counter(g('show',f'{neu}:{f}').split('\n'))
    weg={l for l in A if A[l]>N[l] and len(l.strip())>12}
    if not weg: continue
    for h,s in steps:
        d=g('diff','-U0',f'{h}^1',h,'--',f)
        plus={l[1:] for l in d.split('\n') if l.startswith('+') and not l.startswith('+++')}
        for l in sorted(plus&weg): n+=1; print(f'{f} · posée par {h[:10]} {s[:70]}\n     - {l.strip()[:230]}')
print('lignes à regarder :',n)
