import re,json,sys
H=r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n'
R=r'"[0-9]{14}_[^"]*\.sql"'
def show(p):
    s=open(p).read()
    for m in re.finditer(H,s,re.S): print(p,'| before',repr(s[max(0,m.start()-50):m.start()]),'| O',repr(m.group(1)[:60]),'...',repr(m.group(1)[-40:]),'| T',repr(m.group(2)[:60]),'| after',repr(s[m.end():m.end()+40]))
def etat(p):
    s=open(p).read()
    s2,n=re.subn(H, lambda m: m.group(1)+'  },\n  {\n   "quelle": "read_from",\n'+m.group(2), s, flags=re.S); json.loads(s2); open(p,'w').write(s2); print(p,n)
def manifest(p):
    s=open(p).read()
    s2,n=re.subn(H, lambda m: m.group(1)+'    ],\n'+m.group(2), s, flags=re.S); json.loads(s2); open(p,'w').write(s2); print(p,n)
def vertretung(p):
    s=open(p).read()
    theirs=set(); comments=[]
    def drop(m):
        o,t=m.group(1),m.group(2)
        theirs.update(re.findall(R,o)); theirs.update(re.findall(R,t))
        for l in (o+t).split('\n'):
            if l.strip().startswith('//'): comments.append(l)
        return '\n'
    s=re.sub(H,drop,s,flags=re.S)
    L=s.split('\n')
    i=max(range(len(L)),key=lambda k: len(re.findall(R,L[k])))
    lo=L[i]; avant=set(re.findall(R,lo)); toks=sorted(avant|theirs)
    f=re.search(R,lo); l=list(re.finditer(R,lo))[-1]
    L[i]=lo[:f.start()]+', '.join(toks)+lo[l.end():]
    for c in comments:
        if c not in L: L.insert(i,c); i+=1
    s='\n'.join(L).replace('\n\n  const liste','\n  const liste')
    open(p,'w').write(s); print(p,'nouveaux',sorted(set(toks)-avant))
cmd=sys.argv[1]; globals()[cmd](sys.argv[2])
