import re,glob,os
S='/tmp/claude-0/s/169143086338/scratchpad/'
def lies(p):
    d={}
    for z in open(p,encoding='utf8'):
        f=[x.strip() for x in z.split('|')]
        if len(f)>=8 and f[4] in('daneben','nichts','gefahr','gefangen','gehalten','weiter','panne'): d[(f[1],f[3])]=(f[4],f[5][:110],f[6])
    return d
for p in sorted(glob.glob(S+'d_dieb_*.md')):
    m=os.path.basename(p)[7:-3]; q=S+f'd_pruef_{m}.md'
    if not os.path.exists(q): continue
    a,b=lies(q),lies(p); neu=[k for k in b if k not in a]; gut=[k for k in a if k not in b]; schl=[k for k in b if k in a and b[k][0]=='gefahr' and a[k][0]!='gefahr']
    k=lambda f:re.search(r'^## (.*)$',open(f,encoding='utf8').read(),re.M).group(1)
    print('==',m,'| ohne:',k(q),'| mit:',k(p),'| neu falsch',len(neu),'besser',len(gut),'gefahr neu',len(schl))
    for x in neu: print('   -',x[0],'|',x[1],'→',b[x])
    for x in schl: print('   !',x[0],'|',x[1],'→',b[x])
