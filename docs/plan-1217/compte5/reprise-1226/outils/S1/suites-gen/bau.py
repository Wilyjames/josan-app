import csv,sys,subprocess,json,os
S='/tmp/claude-0/s/227335531031/scratchpad'
T=S+'/bus/docs/plan-1217/compte5/reprise-1226/outils/S1/messung/folgesaetze-erste-messung.tsv'
Z=[l.rstrip('\n').split('\t') for l in open(T,encoding='utf8')][1:]
WUR={9:'Trag Bruno für Dienstag krank ein',360:'Setz Hanno am Mittwoch in Probeheim ein'}
TYP='anderer_tag andere_person anderer_ort anderes_ding person_korrigieren gleiche_aktion_person tag_dazu wert nur abbrechen warum bezug nichts'.split()
ann={}
for f in sys.argv[2:]:
  for l in open(f,encoding='utf8'):
    if not l.strip(): continue
    n,t,w,g=l.rstrip('\n').split('|'); assert t in TYP,l; assert int(n) not in ann,l; ann[int(n)]=(t,w,g)
aus=[];letzt={};err=0
for i,z in enumerate(Z,1):
  r,g,h,p,v,s=z[:6]; k=(r,g)
  if i not in ann: continue
  assert sys.argv[1]=='halt' or h!='ja',i
  t,w,ganz=ann[i]
  if i in WUR: vv=WUR[i]
  elif v.startswith('['):
    vv=letzt.get(k,(None,None))[1]
    if not vv: print('WURZEL FEHLT',i,z[:6]);err=1;continue
  elif k in letzt and letzt[k][0]==v: vv=letzt[k][1]
  else:
    if k in letzt: print('?kette',i,v,letzt[k])
    vv=v
  letzt[k]=(s,ganz); aus.append([i,f'{r}.{g}',p,vv,s,t,w,ganz])
json.dump(aus,open(f'{S}/fs/{sys.argv[1]}.json','w'),ensure_ascii=False)
from collections import Counter
print(len(aus),Counter(a[5] for a in aus)); sys.exit(err)
