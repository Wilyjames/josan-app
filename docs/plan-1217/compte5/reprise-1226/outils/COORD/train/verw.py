import sys,os,json,collections
sys.argv=['x','ml/l4.tsv','x','0'];os.environ['FAEDEN']='3'
ns={};exec(open('lehrer2.py').read().split("if __name__")[0],ns)
t=ns['torch'];o=t.load('ml/'+os.environ.get('L','lehrerD.pt'),weights_only=True);KL=ns['KL'];assert KL==o['kl'];m=ns['M']();m.load_state_dict(o['m'],strict=False)
P=[e for e in json.load(open('ml/pruef.json')) if e['q']=='fragen'];R=ns['klass'](m,[(e['s'],e['ma']) for e in P]);Zw=ns['Zw'];nr=ns['nr']
c=collections.Counter();ex=collections.defaultdict(list);w=[]
for e,p in zip(P,R):
  if e['k']=='-':continue
  q=p@Zw.T;i=int(p.argmax());i=int(q.argmax()) if q.max()>p.max() else i;z=e.get('o') or [e['k']]
  if any(KL[i]==x or (x in nr and Zw[i,nr[x]]) for x in z):continue
  a=(e['k'],KL[i]);c[a]+=1;ex[a].append(e['s']);w.append((e['k'],KL[i],float(p[i]),e['s']))
json.dump(w,open('ml/verw-D.json','w'),ensure_ascii=False);print(len(P),len(w))
for a,n in c.most_common(70):print(n,a[0],'→',a[1],'|',' / '.join(ex[a][:2])[:170])
