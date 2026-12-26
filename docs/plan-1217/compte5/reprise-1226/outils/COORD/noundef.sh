#!/bin/bash
# noundef.sh <arbre> <base> : noms jamais définis dans les fichiers de l'app changés depuis <base>
S=/tmp/claude-0/s/982755148180/scratchpad; cd $1; git diff --name-only --diff-filter=AM $2 -- 'src/*.js' 'src/*.jsx' 'supabase/functions/**/*.js' | grep -vE '__tests__|\.gen\.js|\.test\.' > $S/nu-$$.txt; wc -l < $S/nu-$$.txt
split -n l/2 -d $S/nu-$$.txt $S/nu-$$-; for p in 00 01; do cp $S/noundef.config.mjs ./.noundef-$$.config.mjs 2>/dev/null; (timeout 100 node $S/nm26/node_modules/eslint/bin/eslint.js --no-config-lookup -c ./.noundef-$$.config.mjs --no-warn-ignored -f json $(cat $S/nu-$$-$p) > $S/nu-$$-$p.txt 2>&1) & done; wait; rm -f ./.noundef-$$.config.mjs; python3 - $1 $S/nu-$$-00.txt $S/nu-$$-01.txt <<'P'
import json,sys
n=0
for f in sys.argv[2:]:
    t=open(f).read()
    try: d=json.loads(t[t.index('['):])
    except Exception as e: print('LEER',f,t[:300]); continue
    for x in d:
        n+=1
        for m in x['messages']:
            if m['severity']==2 or m.get('fatal'): print(x['filePath'].replace(sys.argv[1]+'/',''),m['line'],m['message'][:140])
print('geprüft',n)
P
