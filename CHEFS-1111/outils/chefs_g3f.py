#!/usr/bin/env python3
# usage: g3f.py "<prefixe de ligne de faute, ex. | F90 >" "<nouvel état>"  -> remplace la dernière cellule
import sys
p='groupe-3.md'; L=open(p).read().split('\n'); pre,new=sys.argv[1],sys.argv[2]
for i,l in enumerate(L):
    if l.startswith(pre):
        c=l.rstrip().rstrip('|').split(' | '); c[-1]=new; L[i]=' | '.join(c)+' |'; print('ok'); break
else: print('absent',pre)
open(p,'w').write('\n'.join(L))
