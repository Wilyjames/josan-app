p='src/i18n.auto.js'; out=[];st=0;o=[];t=[];n=0
for l in open(p).read().split('\n'):
    if st==0 and l.startswith('<<<<<<< '): st=1;o=[];t=[];continue
    if st==1 and l=='=======': st=2;continue
    if st==2 and l.startswith('>>>>>>> '):
        if o and t and not o[-1].rstrip().endswith(','): o[-1]=o[-1].rstrip()+','
        seen=set(); merged=[]
        for x in o+t:
            k=x.strip().split('":')[0]
            if k in seen and x.strip(): continue
            seen.add(k); merged.append(x)
        out+=merged; n+=1; st=0; continue
    (o if st==1 else t if st==2 else out).append(l)
open(p,'w').write('\n'.join(out)); print('i18n blocs',n)
