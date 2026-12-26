# deux côtés gardés ; imports identiques fusionnés
import re,sys
for p in sys.argv[1:]:
    t=open(p).read()
    def f(m):
        a,b=m.group(1),m.group(2);la=a.splitlines();lb=[l for l in b.splitlines() if l not in la]
        return '\n'.join(la+lb)+'\n'
    t,n=re.subn(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',f,t,flags=re.S);open(p,'w').write(t);print(p,n)
