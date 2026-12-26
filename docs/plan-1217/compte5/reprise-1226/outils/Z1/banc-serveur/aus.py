import json,sys,re,collections as C
d=json.load(open(sys.argv[1])); pat=sys.argv[2] if len(sys.argv)>2 else None
for w,L in d.items():
    L=[e for e in L if e['ph']==(sys.argv[3] if len(sys.argv)>3 else 'std')]
    g=C.defaultdict(list)
    for e in L:
        if pat and not re.search(pat,e['n']): continue
        g[(e['m'],e['n'][:230],e['p'][:330])].append(e)
    print('##',w,len(L))
    for (m,n,p),l in sorted(g.items(),key=lambda x:-len(x[1]))[:int(sys.argv[4]) if len(sys.argv)>4 else 40]:
        mm=C.Counter(e['min'] for e in l)
        print(len(l),m,n,p,'| Ko',round(sum(e.get('gz',0) for e in l)/1024,1),'rép',len(set(e.get('h') for e in l)),'min',','.join(f"{a}x{b}" if b>1 else str(a) for a,b in sorted(mm.items()))[:150])
