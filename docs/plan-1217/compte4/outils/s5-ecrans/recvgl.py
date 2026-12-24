import json,re
S='/tmp/claude-0/s/376444473252/scratchpad/'
T={}
import glob
for f in glob.glob(S+'inv/rep/*.json')+glob.glob(S+'inv/start/*.json'):
    d=json.load(open(f)); T[f.split('/')[-1][:-5]]=(' '.join(d['text'].split())+' '+' '.join(x[1] for x in d['aus'] if x[2])).lower()
al=' '.join(T.values())
for l in open(S+'rec.txt'):
    c=[x.strip() for x in l.strip().strip('|').split('|')]
    if len(c)<5 or c[0] in('Page','---'): continue
    if c[0] not in('lage','start'): continue
    pat=re.escape(c[1].lower()).replace(r'\#',r'[\d.,:]+').replace('#',r'[\d.,:]+')
    if not re.search(pat,al): print(' | '.join(c))
