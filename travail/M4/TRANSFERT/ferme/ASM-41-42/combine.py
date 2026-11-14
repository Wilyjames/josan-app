# combine des conflits où chaque côté n'a fait qu'INSÉRER du texte dans les mêmes lignes de base, à des endroits distincts
import re,sys,difflib,subprocess
p,baserev=sys.argv[1],sys.argv[2]
B=subprocess.run(["git","show",f"{baserev}:{p}"],capture_output=True,text=True).stdout.split("\n")
s=open(p).read()
def comb(m):
    O=m.group(1).split("\n")[:-1]; T=m.group(2).split("\n")[:-1]
    if len(O)!=len(T): sys.exit("nombre de lignes différent : renvoi")
    out=[]
    sup=lambda a,b: all(op in("equal","insert") for op,*_ in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes())
    if all(sup(o,t) for o,t in zip(O,T)): return "\n".join(T)+"\n"
    if all(sup(t,o) for o,t in zip(O,T)): return "\n".join(O)+"\n"
    for o,t in zip(O,T):
        # ligne de base = la plus longue sous-séquence commune présente dans B
        cands=[b for b in B if all(op in("equal","insert") for op,*_ in difflib.SequenceMatcher(None,b,o,autojunk=False).get_opcodes()) and all(op in("equal","insert") for op,*_ in difflib.SequenceMatcher(None,b,t,autojunk=False).get_opcodes())]
        if not cands: sys.exit("pas de ligne de base commune : renvoi")
        b=max(cands,key=len); ins=[]
        for x in (o,t):
            for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,b,x,autojunk=False).get_opcodes():
                if op=="insert": ins.append((i1,x[j1:j2]))
        pos=[i for i,_ in ins]
        if len(set(pos))!=len(pos): sys.exit("insertions au même endroit : renvoi")
        c=b
        for i,txt in sorted(ins,reverse=True): c=c[:i]+txt+c[i:]
        out.append(c)
    return "\n".join(out)+"\n"
s,n=re.subn(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',comb,s,flags=re.S)
assert "<<<<<<<" not in s; open(p,"w").write(s); print(p,"conflits combinés :",n)
