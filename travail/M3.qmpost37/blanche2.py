import sys,os,re,functools
root,liste,out_ok,out_nav=sys.argv[1:5]
os.chdir(root)
BAD=re.compile(r'spawnSync|\bspawn\b|(?<![.\w])exec(Sync|File|FileSync)?\s*\(|child_process|chromium|playwright|puppeteer|CHROME_PATH|p068|p057',re.I)
R=re.compile(r"""(?:from|import\(|require\(|new URL\()\s*['"]([^'"]+)['"]""")
@functools.lru_cache(None)
def info(f):
    try: txt=open(f,errors='ignore').read()
    except: return (False,())
    deps=[]
    for i in R.findall(txt):
        if i.startswith('.'):
            p=os.path.normpath(os.path.join(os.path.dirname(f),i))
            for c in [p,p+'.js',p+'.mjs',p+'.cjs',p+'.jsx',p+'.ts',p+'/index.js']:
                if os.path.isfile(c): deps.append(c); break
    return (bool(BAD.search(txt)) or bool(BAD.search(f)), tuple(deps))
ok=[];nav=[]
for t in open(liste).read().split():
    seen=set();st=[t];bad=False
    while st and not bad:
        f=st.pop()
        if f in seen: continue
        seen.add(f); b,d=info(f)
        if b: bad=True
        st.extend(d)
    (nav if bad else ok).append(t)
open(out_ok,'w').write('\n'.join(ok)+'\n'); open(out_nav,'w').write('\n'.join(nav)+'\n')
print(len(ok),len(nav))
