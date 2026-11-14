import subprocess,re,sys
P='origin/coord/train-ecrans-5'; T='origin/a/train39b-1113'
def g(*a): return subprocess.run(['git',*a],capture_output=True,text=True)
def check(s):
    r=g('rev-parse','-q','--verify',s+'^{commit}')
    if r.returncode: return (None,f'{s} introuvable dans le dépôt')
    full=r.stdout.strip()
    if g('merge-base','--is-ancestor',full,P).returncode==0: return (True,f'{s} ancêtre de la prod')
    t=g('merge-base','--is-ancestor',full,T).returncode==0
    mb=g('merge-base',P,full).stdout.strip()
    files=[f for f in g('diff','--name-only',mb,full,'--','src','supabase').stdout.split('\n') if f]
    if len(files)>300 or not files:
        files=[f for f in g('show','--name-only','--format=','--first-parent','-m',full).stdout.split('\n') if f and re.match(r'(src|supabase)/',f)]
    files=sorted(set(files))
    same=0; miss=[]
    for f in files:
        a=g('rev-parse','-q','--verify',f'{full}:{f}').stdout.strip(); b=g('rev-parse','-q','--verify',f'{P}:{f}').stdout.strip()
        if a and a==b: same+=1
        elif not a and not b: same+=1
        else: miss.append(f)
    inprod = files and same==len(files)
    txt=f"{s} pas ancêtre de la prod{' (au train 39)' if t else ''} ; fichiers src/supabase du lot identiques en prod : {same}/{len(files)}"
    if miss: txt+=f" (ex. {miss[0].split('/')[-1]} diffère ou manque)"
    return (bool(inprod),txt)
if __name__=='__main__':
    for s in sys.argv[1:]: print(check(s))
