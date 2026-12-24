S=/tmp/claude-0/s/027200569487/scratchpad
for p in $1; do AN=josan:zwilling_eins_1223 bash $S/chefrun.sh t20-$p $S/t20/${2:-alle}.txt $p >/dev/null; done
python3 - "$1" <<'P'
import json,sys
R={}
for p in sys.argv[1].split():
  for d in json.load(open(f'/tmp/claude-0/s/027200569487/scratchpad/b2/t20-{p}/bericht.json')):
    if 'frage' in d: R.setdefault(d['frage'],{}).setdefault(d['antwort'][14:430].replace('\n',' '),[]).append(p)
    elif 'fehler' in d: print('FEHLER',p,d)
import re
for q,a in R.items():
  print('>>',q); seen={}
  for t,ps in a.items():
    k=re.sub(r'\d\d:\d\d Uhr.*|^ ?Verstanden ','',t); seen.setdefault(k,[]).extend(ps)
  for t,ps in seen.items(): print('   ['+','.join(x[:6] for x in ps)+']',t[:360])
P
