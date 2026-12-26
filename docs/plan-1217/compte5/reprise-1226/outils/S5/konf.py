import sys,re,subprocess,difflib
# montre chaque conflit, mots différents seulement
fs=subprocess.run("git diff --name-only --diff-filter=U",shell=True,capture_output=True,text=True).stdout.split()
for f in fs:
    if f.endswith((".gen.js",".json")): continue
    t=open(f).read()
    for i,m in enumerate(re.finditer(r"<<<<<<< [^\n]*\n(.*?)(?:\|\|\|\|\|\|\| [^\n]*\n(.*?))?=======\n(.*?)>>>>>>> [^\n]*\n",t,re.S)):
        a,b=m[1],m[3]; print(f"### {f} #{i} L{t[:m.start()].count(chr(10))+1}")
        A=re.findall(r"\w+|\s+|\W",a);B=re.findall(r"\w+|\s+|\W",b)
        s=difflib.SequenceMatcher(None,A,B,autojunk=False)
        for tag,i1,i2,j1,j2 in s.get_opcodes():
            if tag=="equal": x="".join(A[i1:i2]); print("  = "+(x if len(x)<90 else x[:40]+" … "+x[-45:]).replace("\n","⏎"))
            else: print("  - "+"".join(A[i1:i2]).replace("\n","⏎")[:700]); print("  + "+"".join(B[j1:j2]).replace("\n","⏎")[:700])
