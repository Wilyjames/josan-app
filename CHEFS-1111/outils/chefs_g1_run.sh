#!/bin/bash
D=$(dirname "$0"); python3 "$D/regen.py" && python3 - "$D" <<'P'
import json,sys,os
D=sys.argv[1]; G=os.path.join(D,'..','groupe-1.md'); st=json.load(open(os.path.join(D,'state.json')))
t=open(G).read()
for k in ('H','HRES','JETAT','JRES','V','VETAT'): t=t.replace('@@'+k+'@@',st[k])
open(G,'w').write(t)
P
