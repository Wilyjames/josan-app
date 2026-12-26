import json,re,collections
S='/tmp/claude-0/s/687327223214/scratchpad/'
j=json.load(open(S+'klassen.json'));A=collections.defaultdict(list);c=None
for l in open(S+'tr/alt.txt'):
    l=l.rstrip('\n')
    if l.startswith('## '):c=l[3:]
    elif l:A[c].append(l)
out=[];seen={}
for l in open(S+'tr/k.txt'):
    l=l.rstrip('\n')
    if l.startswith('# '):
        _,o,n=l.split(' ',2)
        if n!='-' and n not in j: print('KLASSE?',n)
        continue
    if l[0]=='~': m=[p for p in A[o] if re.search(l[1:],p)]
    elif l[-1]=='*': 
        m=[p for p in A[o] if p.startswith(l[:-1])]
        if len(m)!=1: print('MEHR',o,l,m)
    else: m=[p for p in A[o] if p==l]
    if not m: print('FEHLT',o,l)
    for p in m:
        if (o,p) in seen: print('DOPPELT',o,p)
        seen[o,p]=n; out.append((o,n,p))
open(S+'tr/KORREKTUR-Z1-1226.tsv','w').write(''.join('\t'.join(x)+'\n' for x in out))
print(sum(map(len,A.values())),len(out),sum(x[1]=='-' for x in out)); 
r=collections.Counter(x[0] for x in out);print({k:(len(A[k]),r[k],len(A[k])-r[k]) for k in A})
