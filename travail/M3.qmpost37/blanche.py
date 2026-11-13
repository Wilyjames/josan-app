import sys,os,re
root,liste,out_ok,out_nav=sys.argv[1:5]
os.chdir(root)
BAD=re.compile(r'spawnSync|\bspawn\b|(?<![.\w])exec(Sync|File|FileSync)?\s*\(|child_process|chromium|playwright|puppeteer|CHROME_PATH',re.I)
R=re.compile(r"""(?:from|import\(|require\(|new URL\()\s*['"]([^'"]+)['"]""")
memo={}
def res(base,i):
    p=os.path.normpath(os.path.join(os.path.dirname(base),i))
    for c in [p,p+'.js',p+'.mjs',p+'.cjs',p+'.jsx',p+'.ts',p+'/index.js']:
        if os.path.isfile(c): return c
def closure(t):
    seen=set();st=[t]
    while st:
        f=st.pop()
        if f in seen: continue
        seen.add(f)
        try: txt=open(f,errors='ignore').read()
        except: continue
        for i in R.findall(txt):
            if i.startswith('.'):
                c=res(f,i)
                if c and '/node_modules/' not in c: st.append(c)
    return seen
ok=[];nav=[]
for t in open(liste).read().split():
    bad=any(BAD.search(open(f,errors='ignore').read()) for f in closure(t) if os.path.isfile(f))
    (nav if bad else ok).append(t)
open(out_ok,'w').write('\n'.join(ok)+'\n'); open(out_nav,'w').write('\n'.join(nav)+'\n')
print(len(ok),len(nav))
