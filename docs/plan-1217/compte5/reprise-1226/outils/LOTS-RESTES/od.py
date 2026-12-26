import re,subprocess,difflib
tk=lambda s:re.findall(r"\w+|\s+|.",s,re.S)
for f in subprocess.run("git diff --name-only --diff-filter=U",shell=True,capture_output=True,text=True).stdout.split():
    t=open(f).read(); print("=====",f)
    for m in re.finditer(r"^<<<<<<< [^\n]*\n(.*?)(?:^\|\|\|\|\|\|\| .*?)?^=======\n(.*?)^>>>>>>> [^\n]*\n",t,re.S|re.M):
        A,B=map(tk,m.groups()); print("--- hunk MOI -> STAND")
        for op in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
            if op[0]!="equal": print("  …"+"".join(A[max(0,op[1]-10):op[1]]),"|| MOI:","".join(A[op[1]:op[2]])[:900],"|| STAND:","".join(B[op[3]:op[4]])[:900])
