import re,sys,json
def parse(path, deffile="src/legacy/App.jsx"):
    L=open(path,encoding="utf-8").read().split("\n")
    jet=set(re.findall(r"src/(?:legacy/App\.jsx|styles\.js|lib/roles\.js|lib/backup\.js)"," ".join(l for l in L if l.startswith("#"))))
    if len(jet)==1: deffile=jet.pop()
    recs=[]; cur={"file":deffile}; i=0; want=None
    def flush():
        if all(k in cur for k in("line","old","new")):
            recs.append(dict(cur))
        for k in("line","old","new"): cur.pop(k,None)
    while i<len(L):
        s=L[i]
        if want:  # valeur sur la ligne suivante
            cur[want]=s; want=None
            if "new" in cur and "old" in cur: flush()
            i+=1; continue
        m=None
        if s.startswith("#"): i+=1; continue
        parts=s.split(" · ")
        if re.match(r"^src/\S+ · \d+ · ",s):
            if len(parts)!=4: raise SystemExit(f"{path}: ligne ambiguë (séparateur « · » dans le texte) : {s[:80]}")
            flush(); recs.append({"file":parts[0],"line":int(parts[1]),"old":parts[2],"new":parts[3]}); i+=1; continue
        if re.match(r"^--- ancienne.*LIGNE VIDE",s): cur["old"]=""; i+=1; continue
        if (m:=re.match(r"^== (src/\S+) · ligne (\d+)\s*$",s)): flush(); cur["file"]=m[1]; cur["line"]=int(m[2])
        elif (m:=re.match(r"^(src/\S+) \| (\d+)\s*$",s)): flush(); cur["file"]=m[1]; cur["line"]=int(m[2])
        elif (m:=re.match(r"^--- (?:(src/\S+) )?LIGNE (\d+)",s)): flush(); cur["file"]=m[1] or cur["file"]; cur["line"]=int(m[2])
        elif (m:=re.match(r"^(?:FICHIER|fichier)\s*:\s*(\S+)",s)): flush(); cur["file"]=m[1]
        elif (m:=re.match(r"^(?:LIGNE|ligne)\s*:\s*(\d+)",s)): cur["line"]=int(m[1])
        elif re.match(r"^(ANCIEN|ANCIENNE)\s*:\s*$|^ancienne ligne EXACTE.*:\s*$|^--- ancienne.*:\s*$|^--- ANCIENNE|^ancienne\s*:\s*$",s): want="old"
        elif re.match(r"^(NOUVEAU|NOUVELLE)\s*:\s*$|^nouvelle ligne\s*:\s*$|^--- nouvelle.*:\s*$|^\+\+\+ NOUVELLE|^nouvelle\s*:\s*$",s): want="new"
        elif (m:=re.match(r"^(?:ANCIENNE|ancienne)\s*: (.*)$",s)): cur["old"]=m[1]
        elif (m:=re.match(r"^(?:NOUVELLE|nouvelle)\s*: (.*)$",s)): cur["new"]=m[1]; flush()
        i+=1
    return recs
if __name__=="__main__":
    for p in sys.argv[1:]:
        r=parse(p); 
        print(p.split("/")[-1], len(r), sorted(set((x["file"].split("/")[-1]) for x in r)), [x["line"] for x in r])
