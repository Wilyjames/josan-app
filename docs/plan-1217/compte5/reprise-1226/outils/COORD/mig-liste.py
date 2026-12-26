import re,sys
p=sys.argv[1]; t=open(p,encoding='utf-8').read()
def f(m):
    a,b=m.group(1),m.group(2)
    na=re.findall(r'"(\d{14}_[^"]+)"',a); nb=re.findall(r'"(\d{14}_[^"]+)"',b)
    for x in nb:
        if x in na: continue
        vor=[y for y in na if y<x][-1]
        a=a.replace('"%s"'%vor,'"%s", "%s"'%(vor,x),1); na.insert(na.index(vor)+1,x); print('+',x)
    return a
t=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',f,t,flags=re.S)
open(p,'w',encoding='utf-8').write(t)
