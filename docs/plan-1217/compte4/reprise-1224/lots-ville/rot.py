import re,sys
n=r=0
for z in open(sys.argv[1]):
    m=re.search(r'(\d+)/(\d+)|(\d+) von (\d+)',z); n+=1
    a=[x for x in m.groups() if x] if m else None
    if 'ZEIT' in z or not (z.find('GRÜN')>0 or (a and a[0]==a[1])): r+=1; print(z.strip()[:200])
print(n,'Proben',r,'nicht grün')
