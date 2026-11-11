import sys,re,json,time
p='groupe-6.md'; s=open(p).read().split('\n')
n=int(sys.argv[1]); t=time.strftime('%H:%MZ',time.gmtime())
s[0]=f'# Groupe 6 — Parcours 036 à 070 — passage {n} — {t} (chef de relève)'
s='\n'.join(s)
for a,b in json.loads(sys.argv[2]) if len(sys.argv)>2 else []:
    if a not in s: print('MANQUE:',a[:60])
    s=s.replace(a,b)
open(p,'w').write(s); print(t)
