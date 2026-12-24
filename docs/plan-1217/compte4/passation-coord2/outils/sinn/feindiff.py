#!/usr/bin/env python3
# feindiff.py <repo> <alt-rev:pfad> <neu-rev:pfad> : der Unterschied Stück für Stück (die Zeilen sind sehr lang)
import re,subprocess,sys,difflib
r,a,b=sys.argv[1:4]; K=int(sys.argv[4]) if len(sys.argv)>4 else 3
g=lambda x: subprocess.run(['git','-C',r,'show',x],capture_output=True,text=True).stdout
z=lambda t:[s.replace('\n','⏎') for s in re.findall(r'[^;,>)}\s]*[;,>)}\s]|[^;,>)}\s]+$',t)]
A,B=z(g(a)),z(g(b)); m=difflib.SequenceMatcher(None,A,B,autojunk=False)
for t,i1,i2,j1,j2 in m.get_opcodes():
    if t=='equal': continue
    print('… '+''.join(A[max(0,i1-K*4):i1])[-160:]); print('  - '+''.join(A[i1:i2])[:1400]); print('  + '+''.join(B[j1:j2])[:1800]); print('  … '+''.join(A[i2:i2+K*2])[:90]); print()
