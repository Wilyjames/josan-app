#!/bin/bash
# usage: g3pass.sh <nb de fichiers list récents à lire>
cd /tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/chefs
python3 g3watch.py ${1:-1} | tee g3last.txt
python3 - <<'P'
import re,datetime,json
p='groupe-3.md'; L=open(p).read().split('\n')
m=re.search(r'passage (\d+)',L[0]); n=int(m.group(1))+1
L[0]=f"# Groupe 3 (Audit/Revue 18–34) — passage {n}, {datetime.datetime.now(datetime.UTC):%d.%m.%Y %H:%M:%SZ}"
s=json.load(open('g3state.json'))
live=' · '.join(f"{k}:{v[0][:4]}" for k,v in sorted(s.items()) if v[0] in('RUNNING',) )
pend=' '.join(k for k,v in sorted(s.items()) if v[0]=='PENDING')
ch=open('g3last.txt').read().strip().split('\n')[:-1]
mark='État vivant (auto) : '
L=[x for x in L if not x.startswith(mark)]
L.insert(1,mark+'TOURNENT → '+(live or '—')+' | PENDING → '+(pend or '—')+' | changements de ce passage → '+('; '.join(c[:60] for c in ch) or 'aucun'))
open(p,'w').write('\n'.join(L))
P
grep -c AVENANT BRIEF.md; date -u +%H:%M:%SZ
