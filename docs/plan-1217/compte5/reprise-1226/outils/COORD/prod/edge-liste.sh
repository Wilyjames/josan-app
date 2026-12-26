#!/bin/bash
S=/tmp/claude-0/s/982755148180/scratchpad; $S/sbcli/node_modules/.bin/supabase functions list --project-ref $1 -o json 2>/dev/null | python3 -I -c "import json,sys;n=json.load(sys.stdin);n=n if isinstance(n,list) else n['functions'];a=json.load(open('$S/edge-$1.json'));a=a if isinstance(a,list) else a['functions'];A={f['slug']:f for f in a}
for f in n:
  o=A.get(f['slug'])
  if not o or o['version']!=f['version'] or o['verify_jwt']!=f['verify_jwt']: print(f['slug'],o and o['version'],'->',f['version'],'jwt',o and o['verify_jwt'],'->',f['verify_jwt'])"
