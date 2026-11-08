import sys,re
# usage: union.py file [blocindex=custom-text-file ...]; default union ours+theirs
p=sys.argv[1]; custom={}
for a in sys.argv[2:]:
    i,f=a.split('=',1); custom[int(i)]=open(f).read()
out=[];st=0;ours=[];theirs=[];n=0
for l in open(p).read().split('\n'):
    if st==0 and l.startswith('<<<<<<< '): st=1; ours=[]; theirs=[]; continue
    if st==1 and l.startswith('||||||| '): st=3; continue
    if st in(1,3) and l=='=======': st=2; continue
    if st==2 and l.startswith('>>>>>>> '):
        out.append(custom[n].rstrip('\n') if n in custom else '\n'.join(ours+theirs)); n+=1; st=0; continue
    if st==1: ours.append(l)
    elif st==2: theirs.append(l)
    elif st==3: pass
    else: out.append(l)
open(p,'w').write('\n'.join(out)); print(p,'blocs',n)
