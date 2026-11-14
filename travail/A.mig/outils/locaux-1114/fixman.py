import json,subprocess,sys
c=sys.argv[1]; p='supabase/baseline/manifest-abweichungen.json'
sh=lambda r: json.loads(subprocess.check_output(['git','show',f'{r}:{p}']))
o=sh('HEAD'); a=sh(c+'~1'); b=sh(c)
for k,v in b['ausstehend'].items():
    if k not in a['ausstehend'] or a['ausstehend'][k]!=v: o['ausstehend'][k]=v
open(p,'w').write(json.dumps(o,ensure_ascii=False,indent=2)+"\n")
