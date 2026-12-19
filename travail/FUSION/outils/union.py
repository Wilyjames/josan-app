import json,subprocess,re,sys
def show(st,p): return subprocess.run(["git","show",f":{st}:{p}"],capture_output=True,text=True,check=True).stdout
def etat(p):
    o=json.loads(show(2,p)); t=json.loads(show(3,p)); b=json.loads(show(1,p))
    def lst(d): return d if isinstance(d,list) else next(v for v in d.values() if isinstance(v,list))
    key=lambda e:(e.get("quelle"),e.get("cle"))
    ok={key(e) for e in lst(o)}; bk={key(e):e for e in lst(b)}
    add=[e for e in lst(t) if key(e) not in ok]
    # entrées modifiées par eux et pas par nous
    for i,e in enumerate(lst(o)):
        k=key(e); te=next((x for x in lst(t) if key(x)==k),None)
        if te is not None and te!=e and bk.get(k)==e: lst(o)[i]=te
    lst(o).extend(add)
    s=show(2,p); ind=1 if '\n "' in s[:200] else 2
    open(p,"w").write(json.dumps(o,ensure_ascii=False,indent=ind)+("\n" if s.endswith("\n") else ""))
    print(p,"+",len(add))
def manifest(p):
    o=json.loads(show(2,p)); t=json.loads(show(3,p))
    n=0
    for sec in ("akzeptiert","ausstehend","jamais"):
        for k,v in t.get(sec,{}).items():
            if k not in o[sec]: o[sec][k]=v; n+=1
            elif o[sec][k]!=v:
                if isinstance(v,list): o[sec][k]=sorted(set(o[sec][k])|set(v)); n+=1
                else: print("DIVERGE",sec,k); sys.exit(2)
    o["ausstehend"]=dict(sorted(o["ausstehend"].items()))
    s=show(2,p); open(p,"w").write(json.dumps(o,ensure_ascii=False,indent=2)+("\n" if s.endswith("\n") else "")); print(p,"+",n)
def nach(p):
    s=open(p).read()
    while "<<<<<<< " in s:
        a=s.index("<<<<<<< "); a2=s.index("\n",a)+1; m=s.index("=======\n",a); b=s.index(">>>>>>> ",m); be=s.index("\n",b)+1
        h=s[a2:m]; t=s[m+8:b]
        rx=r'"(\d{14}_[^"]+\.sql)"'
        H=re.findall(rx,h); T=re.findall(rx,t); U=sorted(set(H)|set(T))
        # reconstruire : on prend la version HEAD, on remplace sa liste par l'union triée, on ajoute les commentaires de T absents
        first=h.index('"'+H[0]+'"'); last=h.index('"'+H[-1]+'"')+len(H[-1])+2
        lines=h[:first]+", ".join('"'+x+'"' for x in U)+h[last:]
        com=[c for c in re.findall(r'//[^\n]*',t)]
        extra=[c for c in t.split("   // ") if c.strip() and ("// "+c.strip()) not in h and not c.strip().startswith('"') and not c.lstrip().startswith("const")]
        tc=t[t.rfind('"'+T[-1]+'"')+len(T[-1])+2:]
        lines=lines.rstrip("\n")
        for seg in tc.split("   // ")[1:]:
            seg=seg.rstrip("\n")
            if seg and seg not in lines: lines+="   // "+seg
        s=s[:a]+lines+"\n"+s[be:]
        print(p,"NACH",len(H),len(T),"->",len(U))
    open(p,"w").write(s)
f=sys.argv[1]
{"etat":etat,"manifest":manifest,"nach":nach}[sys.argv[2]](f)
