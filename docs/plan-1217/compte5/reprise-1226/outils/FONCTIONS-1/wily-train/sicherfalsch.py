import sys,os,json,torch,collections
P=sys.argv[1]; S=os.getcwd()+'/'; os.environ['GROSS']='e5b'; os.environ['FAEDEN']='1'; ns={}; sys.argv=['x',S+'ml/l6.tsv','x','0']; exec(open('lehrer3.py').read().split("if __name__")[0],ns)
o=torch.load(P,weights_only=True); KL=ns['KL']; assert KL==o['kl']; m=ns['M'](); m.load_state_dict(o['m'],strict=False); Zw=ns['Zw']; nr=ns['nr']
E=[e for e in json.load(open('ml/pruef.json')) if e['q']=='fragen' and e['k']!='-']
with torch.autocast('cpu',torch.bfloat16): R=ns['klass'](m,[(e['s'],e['ma']) for e in E])
T=json.load(open('e/scripts/wily-trainiert-1225/klassen.json')); out=[]
for e,p in zip(E,R):
    p=p@Zw.T; i=int(p.argmax()); z=e.get('o') or [e['k']]
    if p[i]>=.8 and not any(KL[i]==x or (x in nr and Zw[i,nr[x]]) for x in z): out.append([e['ma'],z,KL[i],round(float(p[i]),2),e['s']])
print(len(E),len(out)); json.dump(out,open('ml/sicherfalsch.json','w'),ensure_ascii=False)
for x in sorted(out,key=lambda x:(x[1][0],x[2])): print('MA' if x[0] else 'B','/'.join(x[1]),f"({T.get(x[1][0],'')[:50]})",'->',x[2],f"({T.get(x[2],'')[:50]})",x[3],'|',x[4])
