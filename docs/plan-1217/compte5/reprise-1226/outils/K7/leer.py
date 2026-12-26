import re,sys,json,subprocess
sys.path.insert(0,'.')
t=open("/home/user/k7-sp/src/data/leseTuer1226.js").read()
namen=[m[0] for m in re.findall(r'"([a-z_\-/]+\*?)": "(state:[a-z_:]+)"',t)]
qk={}
for l in subprocess.check_output(r"grep -rhaE 'const [A-Z0-9_]+ ?= ?(Object.freeze\()?\[' src --include=*.js --include=*.jsx",shell=True,text=True).split("\n"):
    m=re.search(r'const ([A-Z0-9_]+) ?= ?(?:Object\.freeze\()?(\[[^\]]*\])',l)
    if m: qk[m[1]]=m[2]
aus={}
for l in open("/tmp/claude-0/s/832450327367/scratchpad/abfragen.tsv"):
    f,z,va,k,fn,e,err=l.rstrip("\n").split("\t")
    k=qk.get(k.split(", select")[0].strip(),k); n="/".join(re.findall(r'"([^"]*)"',k))
    if not n: continue
    hit=n in namen or any(x.endswith("*") and (n+"/").startswith(x[:-1]+"/") for x in namen)
    if hit and e!="E" and f.endswith("x") and "legacy" not in f: aus.setdefault(f,[]).append((z,va,n))
tot=0
for f,q in sorted(aus.items()):
    s=open("/home/user/k7-sp/src/"+f).read().split("\n")
    tr=[(i+1,re.search(r'"([^"]*\b[Kk]ein[e]?\b[^"]*|Noch nichts[^"]*|Nichts [^"]*)"',x)) for i,x in enumerate(s) if not x.strip().startswith("//")]
    tr=[(i,m[1][:80]) for i,m in tr if m]
    if tr: tot+=len(tr);print(f,q);[print("    ",i,m) for i,m in tr[:9]]
print(len(aus),tot)
