#!/usr/bin/env python3
"""wm.py <fichier…> : réunion mot par mot d'un fichier en conflit (stades 1,2,3 de git)."""
import sys,re,subprocess,tempfile,os
def st(n,f): return subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,check=True).stdout.decode()
NL='\u241e'
def tok(t): return '\n'.join(x for x in re.findall(r'\n|\w+|[^\S\n]+|[^\w\s]',t) for x in [x.replace('\n',NL)])+'\n'
for f in sys.argv[1:]:
    d=tempfile.mkdtemp(); p=[]
    for n,k in((2,'o'),(1,'b'),(3,'t')):
        q=os.path.join(d,k); open(q,'w').write(tok(st(n,f))); p.append(q)
    r=subprocess.run(['git','merge-file','-p','--diff3']+p,capture_output=True); out=r.stdout.decode()
    if r.returncode==0:
        open(f,'w').write(out.replace('\n','').replace(NL,'\n')); print('ok',f); continue
    print('RESTE',r.returncode,f)
    for m in re.finditer(r'<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',out,re.S):
        g=[x.replace('\n','').replace(NL,'⏎\n') for x in m.groups()]; print('  O:',g[0][:700]);print('  B:',g[1][:500]);print('  T:',g[2][:700]); print('  avant:',out[max(0,m.start()-160):m.start()].replace('\n','')[-90:])
