# fusion à trois côtés, mot par mot, de chaque conflit ; ce qui se touche vraiment reste en conflit (affiché)
import re,subprocess,sys,tempfile,os
fs=sys.argv[1:] or subprocess.run("git diff --name-only --diff-filter=U",shell=True,capture_output=True,text=True).stdout.split()
tok=lambda s:re.findall(r"\w+|[^\S\n]+|\n|[^\w\s]",s)
enc=lambda s:"".join(t.replace("\\","\\\\").replace("\n","\\n")+"\n" for t in tok(s))
dec=lambda s:"".join(re.sub(r"\\(.)",lambda m:"\n" if m[1]=="n" else m[1],l) for l in s.split("\n"))
for f in fs:
    if f.endswith((".json",".gen.js")): print("GENERE",f); continue
    subprocess.run(["git","checkout","--conflict=diff3","--",f],check=True,capture_output=True)
    t=open(f,encoding="utf8").read(); rest=0; n=0
    def g(m):
        global rest,n
        n+=1; d=tempfile.mkdtemp(); p=[]
        for k,x in zip("abo",(m[1],m[3],m[2])):
            open(f"{d}/{k}","w",encoding="utf8").write(enc(x)); p.append(f"{d}/{k}")
        r=subprocess.run(["git","merge-file","-p","--diff3",p[0],p[2],p[1]],capture_output=True,text=True)
        if r.returncode==0: return dec(r.stdout)
        rest+=1; print(f"--- {f} : conflit {n}, {r.returncode} endroits")
        for c in re.finditer(r"<<<<<<< .*?\n(.*?)\|\|\|\|\|\|\| .*?\n(.*?)=======\n(.*?)>>>>>>> ",r.stdout,re.S):
            v=dec(r.stdout[max(0,c.start()-400):c.start()].split("\n",1)[-1])[-160:]
            print("  avant :",v); print("  OURS  :",dec(c[1])[:1500]); print("  BASE  :",dec(c[2])[:1500]); print("  THEIRS:",dec(c[3])[:1500])
        return m[0]
    u=re.sub(r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",g,t,flags=re.S)
    open(f,"w",encoding="utf8").write(u); print(f"{f} : {n} conflits, {n-rest} réglés, {rest} restent")
