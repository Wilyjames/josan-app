import sys,re,collections,json
S='/tmp/claude-0/s/687327223214/scratchpad/'; K=json.load(open(S+'klassen.json')); alt=set()
for f in ('t-saetze.tsv','t-neu-1225.tsv'):
    for l in open(S+f):
        alt.add(re.sub(r'\W+',' ',l.rstrip('\n').split('\t')[-1].lower()).strip())
out=[];seen={};bad=0
for f in sys.argv[2:]:
    c=None;n=collections.Counter();v=collections.Counter()
    for l in open(S+'tr/'+f+'.txt'):
        l=l.strip()
        if not l: continue
        if l.startswith('# '): c=l[2:]; assert c in K,c; continue
        k=c; s=l
        if l.startswith('>'): k,s=re.match(r'>(\S+?): (.*)',l).groups(); assert k in K,(k,s); assert k!=c,(k,s); v[c]+=1
        else: n[c]+=1
        q=re.sub(r'\W+',' ',s.lower()).strip()
        if q in alt: print('ALT',k,s); bad+=1; continue
        if q in seen: print('DOPPELT',seen[q],k,s); bad+=1; continue
        seen[q]=k; out.append(f'{k}\tZ1\t{s}')
    for c in n: 
        if n[c]!=40 or v[c]!=10: print(c,n[c],v[c])
open(sys.argv[1],'w').write('\n'.join(out)+'\n'); print(len(out),'Zeilen',bad,'weg')
