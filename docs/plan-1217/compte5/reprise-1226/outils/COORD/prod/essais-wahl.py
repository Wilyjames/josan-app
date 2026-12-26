import subprocess,sys,re,os
wt,base,out=sys.argv[1:4]; g=lambda *a: subprocess.run(['git','-C',wt,*a],capture_output=True,text=True).stdout.split('\n')
ch=[x for x in g('diff','--name-only','--diff-filter=d',base,'HEAD') if x]
T=re.compile(r'\.test\.(js|jsx|mjs)$'); tests={x for x in ch if T.search(x) and x.startswith('src/')}
src=[x for x in ch if x.startswith('src/') and re.search(r'\.(js|jsx)$',x) and '__tests__' not in x]
imp={}
for f in [x for x in g('ls-files','src') if T.search(x)]:
    try: s=open(os.path.join(wt,f),encoding='utf8').read()
    except: continue
    d=os.path.dirname(f)
    for m in re.findall(r'''(?:from|import\(|import|mock\()\s*["'](\.[^"']+)["']''',s): imp.setdefault(os.path.normpath(os.path.join(d,m)),set()).add(f)
    for m in re.findall(r'''["'`/](src/[\w./-]+\.jsx?|[\w-]+\.jsx)''',s): imp.setdefault('N:'+os.path.basename(m),set()).add(f)
for x in src:
    a=imp.get(x,set())|imp.get(re.sub(r'\.jsx?$','',x),set()); b=imp.get('N:'+os.path.basename(x),set())
    if len(a)<=60: tests|=a
    else: print('viele',x,len(a))
    if len(b)<=25: tests|=b
    else: print('Name viele',x,len(b))
open(out,'w').write('\n'.join(sorted(tests))+'\n'); print(len(tests),'fichiers')
