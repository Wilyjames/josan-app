# réunit la liste de vertretung-pglite.test.js en conflit : les deux côtés, dans l'ordre
import re
p='src/modules/tagesbericht/__tests__/vertretung-pglite.test.js'; s=open(p,encoding='utf8').read(); T=re.compile(r'"(\d{14}_[^"]*\.sql)"')
def r(m):
    a,b=m[1],m[2]
    for f in sorted(x for x in T.findall(b) if x not in T.findall(a)):
        t=T.findall(a); n=[x for x in t if x>f]
        a=a.replace('"%s"'%min(n),'"%s", "%s"'%(f,min(n)),1) if n else a.replace('"%s"'%max(t),'"%s", "%s"'%(max(t),f),1); print('+',f)
    return a
s,k=re.subn(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',r,s,flags=re.S); assert k; open(p,'w',encoding='utf8').write(s)
