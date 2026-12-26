import subprocess,re
fs=subprocess.run("git diff --name-only --diff-filter=U",shell=True,capture_output=True,text=True).stdout.split()
W=lambda s:re.findall(r'\S+',s)
for p in fs:
    t=open(p).read()
    for a,b in re.findall(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',t,re.S):
        print('==',p,a.count('\n'),b.count('\n'));sa,sb=set(W(a)),set(W(b));print(' nur A',' '.join(w for w in W(a) if w not in sb)[:900]);print(' nur B',' '.join(w for w in W(b) if w not in sa)[:900])
