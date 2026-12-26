import sys,re
f,mode=sys.argv[1:3]; s=open(f,encoding='utf8').read()
def r(m):
    a,b=m[1],m[2]
    if mode=='ours': return a
    if mode=='bandbeide':
        assert "return FEHLER; } }, [rechne, daten]); useBefundMelden(anker, b);" in b
        t=b[b.index(' useBefundMelden(anker, b);'):]
        return a.rstrip('\n')+t
    if mode=='stunden':
        A=a.split('\n');B=b.split('\n')
        return '\n'.join([next(x for x in B if x.startswith('| Stunden'))]+[x for x in A if not x.startswith('| Stunden')])
n,c=re.subn(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',r,s,flags=re.S); open(f,'w',encoding='utf8').write(n); print(f,c)
