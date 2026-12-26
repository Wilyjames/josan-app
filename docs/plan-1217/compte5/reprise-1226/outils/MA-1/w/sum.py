import re,collections
c=collections.Counter();t=g=0
for l in open('/tmp/claude-0/s/181550115543/scratchpad/ma3a.md'):
    m=re.match(r'## (\S+): (\d+) von (\d+) \((.*)\)',l)
    if m:
        g+=int(m[2]);t+=int(m[3])
        for x in m[4].split(', '):
            k,n=x.rsplit(' ',1);c[k]+=int(n)
print(g,t,round(100*g/t,1),dict(c))
