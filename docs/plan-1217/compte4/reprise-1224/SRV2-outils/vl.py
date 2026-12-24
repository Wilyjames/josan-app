import re,sys,os
V=sys.argv[1]
t=open(V,encoding='utf-8').read()
t=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n.*?>>>>>>> [^\n]*\n',r'\1',t,flags=re.S)
L=t.split('\n')
i=max(range(len(L)),key=lambda k:len(re.findall(r'"\d{14}_[^"]*\.sql"',L[k])))
have=re.findall(r'"(\d{14}_[^"]*\.sql)"',L[i])
for f in sys.argv[2:]:
    if f in have: continue
    k=max(n for n,x in enumerate(have) if x<f)
    a='"%s"'%have[k]; assert L[i].count(a)==1
    L[i]=L[i].replace(a,a+', "%s"'%f); have.insert(k+1,f)
open(V,'w',encoding='utf-8').write('\n'.join(L))
print(len(have),have[-14:],have==sorted(have))
