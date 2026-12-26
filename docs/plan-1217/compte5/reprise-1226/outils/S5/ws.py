# conflits où seules les espaces diffèrent : prendre a
import re,subprocess
for f in subprocess.run("git diff --name-only --diff-filter=U",shell=True,capture_output=True,text=True).stdout.split():
    t=open(f).read(); n=[0]
    def g(m):
        if re.sub(r"\s","",m[1])==re.sub(r"\s","",m[2]): return m[1]
        n[0]+=1; return m[0]
    u=re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",g,t,flags=re.S)
    if u!=t: open(f,"w").write(u)
    if n[0]: print(f,n[0])
