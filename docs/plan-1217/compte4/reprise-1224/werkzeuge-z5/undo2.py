import subprocess,sys
def g(*a): return subprocess.run(['git',*a],capture_output=True,text=True,errors='replace').stdout
cs=g('log','--first-parent','--reverse','--format=%h %s','7fdd89b51ca..HEAD').split('\n')
cache={}
def L(c,f):
    k=(c,f)
    if k not in cache: cache[k]=set(x.strip() for x in g('show',f'{c}:{f}').split('\n'))
    return cache[k]
for l in cs:
    if not l: continue
    c=l.split()[0]; lot=l.split()[-1]; p1=c+'^1'; par=g('rev-list','--parents','-n1',c).split()[1:]
    if len(par)<2: print(c,lot[:11],'PAS DE 2e PARENT'); p2=lot
    else: p2=par[1]
    mb=g('merge-base',p1,p2).strip()
    files=[f for f in g('diff','--name-only',p1,c,'--','src','supabase','scripts','public').split('\n') if f and '__tests__' not in f and not f.endswith(('.json','.gen.js')) and 'css-kritisch' not in f]
    n=0
    for f in files:
        a,b,m,o=L(p1,f),L(c,f),L(mb,f),L(p2,f)
        if not a or a=={''}: continue
        for x in a-b:
            if len(x)<12: continue
            if x not in m:      # ligne apportée par la chaîne après la base du lot, perdue à la réunion
                n+=1; print(f'{c} {lot[:11]} PERDUE {f} :: {x[:170]}')
        for x in o-b:
            if len(x)>=12 and x not in m: n+=1; print(f'{c} {lot[:11]} LOT-PAS-PRIS {f} :: {x[:170]}')
    print(c,lot[:11],'fichiers',len(files),'lignes',n)
