#!/usr/bin/env python3
# usage: g3hdr.py <fichier d'en-tête>  -> remplace tout ce qui précède la ligne « | titre | » de groupe-3.md par ce fichier (1re ligne = titre avec heure UTC auto)
import sys,re,datetime
p='groupe-3.md'; L=open(p).read().split('\n')
i=next(k for k,l in enumerate(L) if l.startswith('| titre |'))
m=re.search(r'passage (\d+)',L[0]); n=int(m.group(1))+1
h=open(sys.argv[1]).read().rstrip('\n').split('\n')
t=f"# Groupe 3 (Audit/Revue 18–34) — passage {n}, {datetime.datetime.now(datetime.UTC):%d.%m.%Y %H:%M:%SZ}"
open(p,'w').write('\n'.join([t]+h+['']+L[i:])); print('ok',n)
