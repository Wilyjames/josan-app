import json,subprocess,sys
f=sys.argv[1]
g=lambda n: json.loads(subprocess.check_output(['git','show',f':{n}:{f}']))
B=sys.argv[3]
b=json.loads(subprocess.check_output(['git','show',f'{B}:{f}']));o,t=g(2),g(3)
def key(x): return json.dumps(x,sort_keys=True)
def m(b,o,t,p):
    if key(o)==key(t): return o
    if key(b)==key(o): return t
    if key(b)==key(t): return o
    if isinstance(o,dict) and isinstance(t,dict):
        b=b if isinstance(b,dict) else {}
        r={}
        for k in list(o)+[k for k in t if k not in o]:
            if k in o and k in t: r[k]=m(b.get(k),o[k],t[k],p+'/'+k)
            elif k in o:
                if k in b and key(b[k])!=key(o[k]): print('CONFLIT supprimé chez eux',p,k)
                elif k in b: continue
                r[k]=o[k]
            else:
                if k in b and key(b[k])!=key(t[k]): print('CONFLIT supprimé chez nous',p,k)
                elif k in b: continue
                r[k]=t[k]
        return r
    if isinstance(o,list) and isinstance(t,list):
        bl=b if isinstance(b,list) else []
        bk={key(x) for x in bl}; ok={key(x) for x in o}; tk={key(x) for x in t}
        r=[x for x in o if not (key(x) in bk and key(x) not in tk)]
        rk={key(x) for x in r}
        for x in t:
            if key(x) not in bk and key(x) not in rk: r.append(x); rk.add(key(x))
        print('liste fusionnée',p,len(bl),len(o),len(t),'->',len(r))
        return r
    print('CONFLIT scalaire',p,repr(o)[:80],repr(t)[:80]); return o
r=m(b,o,t,'')
json.dump(r,open(sys.argv[2],'w'),indent=2,ensure_ascii=False)
