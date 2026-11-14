import subprocess,sys
P='origin/coord/train-ecrans-5'
def run(*a): return subprocess.run(a,capture_output=True,text=True,cwd='/home/user/josan-app').stdout
for m in sys.argv[1:]:
    files=[f for f in run('git','diff','--name-only',m+'^1',m).split('\n') if f.startswith('src/') or f.startswith('supabase/')]
    found=None
    for f in files:
        if 'LIENS' in f or f.endswith('.json'): continue
        d=run('git','diff','-U0',m+'^1',m,'--',f)
        for l in d.split('\n'):
            if l.startswith('+') and not l.startswith('+++'):
                t=l[1:].strip()
                if len(t)>30 and len(t)<160:
                    g=run('git','grep','-n','-F','--',t,P,'--',f)
                    if g.strip():
                        found=g.split('\n')[0].replace(P+':','')
                        break
        if found: break
    print(m, len(files), found[:200] if found else 'NONE')
