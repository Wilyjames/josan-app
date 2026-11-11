import sys,re,subprocess,datetime
p='groupe-3.md'; s=open(p).read().split('\n')
n,w,f,e,r=sys.argv[1:6]
s[0]=f"# Groupe 3 (Audit/Revue 18–34) — passage {n}, {datetime.datetime.utcnow():%d.%m.%Y %H:%MZ}"
s[1]=f"Compte : {w} travaillent / {f} finies / {e} en échec / {r} relancées"
open(p,'w').write('\n'.join(s))
