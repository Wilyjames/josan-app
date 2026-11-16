import json,sys
a=json.load(open(sys.argv[1]));b=json.load(open(sys.argv[2]))
def walk(x,y,p):
    if type(x)!=type(y): print(p,'TYPE');return
    if isinstance(x,dict):
        for k in sorted(set(x)|set(y)):
            if k not in x: print(p+'/'+k,'ADDED',str(y[k])[:120])
            elif k not in y: print(p+'/'+k,'REMOVED',str(x[k])[:120])
            else: walk(x[k],y[k],p+'/'+k)
    elif isinstance(x,list):
        if len(x)!=len(y): print(p,'LEN',len(x),len(y))
        for i,(u,v) in enumerate(zip(x,y)): walk(u,v,f'{p}[{i}]')
    elif x!=y: print(p,repr(x)[:90],'→',repr(y)[:90])
walk(a,b,'')
