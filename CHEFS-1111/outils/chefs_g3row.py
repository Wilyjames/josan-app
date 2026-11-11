#!/usr/bin/env python3
# usage: g3row.py "<prefix of row e.g. | Revue 19 >" "<full new row>"  (replaces the row, or inserts before '| Revues 18' aggregate row)
import sys
p='groupe-3.md'; L=open(p).read().split('\n'); pre,new=sys.argv[1],sys.argv[2]
for i,l in enumerate(L):
    if l.startswith(pre): L[i]=new; break
else:
    for i,l in enumerate(L):
        if l.startswith('| Revues '): L.insert(i,new); break
    else: raise SystemExit('no anchor')
open(p,'w').write('\n'.join(L)); print('ok')
