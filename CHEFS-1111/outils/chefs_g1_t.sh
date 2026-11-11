#!/bin/bash
# t.sh <passage> <vu> : met à jour passage/heure et la tête de C dans l'état, régénère
D=$(dirname "$0"); cd $D
python3 - "$1" "$2" <<'P'
import json,sys,re
s=json.load(open('state.json')); s['passage']=int(sys.argv[1]); s['vu']=sys.argv[2]
h=dict(l.strip().split('\t')[::-1] for l in open('heads.new') if '\t' in l)
g=lambda b:h.get('refs/heads/'+b,'?')
s['etat']=re.sub(r'Lot C RUNNING \(tête [0-9a-f?]+\)','Lot C RUNNING (tête '+g('a/lot-c-sid-1111')+')',s['etat'])
s['H']=g('a/lot-h-banc-rapide-1111')
json.dump(s,open('state.json','w'),ensure_ascii=False)
P
./run.sh
