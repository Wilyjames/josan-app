import json,subprocess
f='docs/schalter/ETAT-CIBLE.json'
def st(n): return subprocess.check_output(['git','show',f':{n}:{f}']).decode()
o=json.loads(st(2)); t=json.loads(st(3))
def lst(d):
    if isinstance(d,list): return d,None
    k=next(k for k,v in d.items() if isinstance(v,list)); return d[k],k
lo,k=lst(o); lt,_=lst(t)
key=lambda x:(x.get('quelle'),x.get('cle'))
have={key(x) for x in lo}; add=[x for x in lt if key(x) not in have]
diff=[x for x in lt if key(x) in have and x!=next(y for y in lo if key(y)==key(x))]
lo.extend(add)
txt=st(2)
indent=1
open(f,'w').write(json.dumps(o,indent=indent,ensure_ascii=False)+'\n')
print(f"ETAT-CIBLE union : +{len(add)} de theirs, {len(diff)} entrées divergentes gardées côté ours")
