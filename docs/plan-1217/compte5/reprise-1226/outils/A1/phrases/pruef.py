import json,re,sys,glob
S='/tmp/claude-0/s/265598599156/scratchpad/'
K=json.load(open(S+'leicht/scripts/wily-trainiert-1225/klassen.json'))
n=lambda s:re.sub(r'[^\w]+',' ',s.lower()).strip()
alt=set()
for f in glob.glob(S+'leicht/scripts/wily-trainiert-1225/*.tsv')+glob.glob(S+'bus/docs/plan-1217/compte4/reprise-1224/wily-examen/SAETZE-*.tsv'):
  if 'TRAIN-A1' in f: continue
  for l in open(f):
    r=l.rstrip('\n').split('\t'); alt.add(n(r[-1]))
out=[l for l in open(S+'bus/docs/plan-1217/compte4/reprise-1224/wily-examen/SAETZE-TRAIN-A1-1226.tsv').read().split('\n') if l]
da={n(l.split('\t')[2]) for l in out}; neu=0
for t in sys.argv[1:]:
  c=None; cnt={}
  for l in open(S+f'lern/t{t}.txt'):
    l=l.strip()
    if not l: continue
    if l[0]=='#': c=l[1:]; assert c in K,c; cnt[c]=0; continue
    if n(l) in alt or n(l) in da: print('schon da',c,l); continue
    da.add(n(l)); out.append(f'{c}\ta1\t{l}'); cnt[c]+=1; neu+=1
  print({k:v for k,v in cnt.items() if v!=40},len(cnt))
  for l in open(S+f'lern/n{t}.txt'):
    l=l.strip()
    if not l: continue
    c,x=l.split('|',1); assert c in K,c
    if n(x) in alt or n(x) in da: print('N schon da',l); continue
    da.add(n(x)); out.append(f'{c}\ta1\t{x}'); neu+=1
open(S+'bus/docs/plan-1217/compte4/reprise-1224/wily-examen/SAETZE-TRAIN-A1-1226.tsv','w').write('\n'.join(out)+'\n'); print('neu',neu,'gesamt',len(out))
