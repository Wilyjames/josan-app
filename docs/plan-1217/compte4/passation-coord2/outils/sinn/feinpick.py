#!/usr/bin/env python3
# feinpick.py <commit des Bus> [datei…] : im Arbeitsordner des kleinen Gits. Nimmt NUR die Änderung dieses Commits an seite/ (Stück für Stück, die Zeilen sind sehr lang) und legt sie auf den Stand hier.
import re, subprocess, sys, tempfile, os
BUS='/tmp/claude-0/s/431028195639/scratchpad/bus'; P='docs/plan-1217/planspiel-direkt-1223/seite/'; NL='\u2028'; C=sys.argv[1]; NUR=set(sys.argv[2:])
z=lambda t:''.join(s.replace('\n',NL)+'\n' for s in re.findall(r'[^;,>)}\s]*[;,>)}\s]|[^;,>)}\s]+$',t)); f=lambda t:t.replace('\n','').replace(NL,'\n')
g=lambda *a: subprocess.run(['git','-C',BUS,*a],capture_output=True,text=True)
for n in g('show','--name-only','--format=',C,'--',P).stdout.split():
    k=n[len(P):]
    if NUR and k not in NUR: continue
    alt,neu=g('show',f'{C}~1:{n}'),g('show',f'{C}:{n}')
    if alt.returncode or not os.path.exists(k): print(k,': neu oder hier nicht da, übersprungen'); continue
    d=tempfile.mkdtemp(); p=[]
    for q,t in (('hier',open(k,encoding='utf-8').read()),('alt',alt.stdout),('neu',neu.stdout)):
        x=os.path.join(d,q); open(x,'w',encoding='utf-8').write(z(t)); p.append(x)
    r=subprocess.run(['git','merge-file','-p','--diff3',*p],capture_output=True,text=True)
    if r.returncode==0: open(k,'w',encoding='utf-8').write(f(r.stdout)); print(k,': geht auf')
    else:
        print(k,':',r.returncode,'strittige Stellen'); b=None
        for l in r.stdout.split('\n'):
            if l.startswith('<<<<<<<'): b=['HIER ','']
            elif l.startswith('|||||||'): print('  ',b[0],b[1].replace(NL,'⏎')[:600]); b=['ALT  ','']
            elif l=='=======' and b: print('  ',b[0],b[1].replace(NL,'⏎')[:600]); b=['NEU  ','']
            elif l.startswith('>>>>>>>'): print('  ',b[0],b[1].replace(NL,'⏎')[:600]); print('   --'); b=None
            elif b: b[1]+=l
