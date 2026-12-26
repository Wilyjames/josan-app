import subprocess,re,sys,tempfile,os
f='src/__tests__/c2-parcours-1222/_commitsApp1223.js'; t=[]
for i in (2,1,3):
    p=tempfile.mktemp(); open(p,'wb').write(subprocess.run(['git','show',f':{i}:{f}'],capture_output=True,check=True).stdout); t.append(p)
s=subprocess.run(['git','merge-file','--union','-p',*t],capture_output=True).stdout.decode()
o=[];seen=set()
for l in s.split('\n'):
    if 'Object.freeze([' in l: seen=set()
    m=re.match(r'\s*"([0-9a-f]{40})"',l)
    if m:
        if m[1] in seen: continue
        seen.add(m[1])
    o.append(l)
open(f,'w').write('\n'.join(o)); subprocess.run(['git','add',f],check=True); print('commits App.jsx : les deux côtés')
