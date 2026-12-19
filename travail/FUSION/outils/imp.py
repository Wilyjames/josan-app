import re,os,sys
S=sys.argv[1]
chg=set(l.strip() for l in open(S+"/srcchg.txt"))
chgnoext={os.path.splitext(c)[0]:c for c in chg}
out=[]
rx=re.compile(r'''(?:from\s+|import\s*\(\s*|require\(\s*|vi\.mock\(\s*|import\s+)["']([^"']+)["']''')
for t in open(S+"/alltests.txt"):
  t=t.strip()
  try: s=open(t,errors="ignore").read()
  except: continue
  for m in rx.findall(s):
    if not m.startswith("."): continue
    p=os.path.normpath(os.path.join(os.path.dirname(t),m))
    if p in chg or p in chgnoext or os.path.splitext(p)[0] in chgnoext or p+"/index" in chgnoext:
      out.append(t);break
print("\n".join(out))
