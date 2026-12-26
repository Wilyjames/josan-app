# zitate.py base — les renvois « fichier:ligne » de kontrollen.mjs de la base, portés sur HEAD par le texte de la ligne (sinon par le bloc le plus proche)
import re,subprocess,sys,difflib
B=sys.argv[1];K='scripts/v10/lauf4/kontrollen.mjs'
show=lambda f:subprocess.run(['git','show',f'{B}:{f}'],capture_output=True,text=True,check=True).stdout
geaendert=set(subprocess.run(['git','diff','--name-only','--diff-filter=M',B,'--','src'],capture_output=True,text=True).stdout.split())
s=show(K);cache={};n=0
def karte(f):
    a=show(f).split('\n');b=open(f,encoding='utf8').read().split('\n');m={}
    for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        for i in range(i1,i2):
            if t=='equal':m[i+1]=j1+i-i1+1
            else:
                r=[(difflib.SequenceMatcher(None,a[i].strip(),b[j].strip()).ratio(),j) for j in range(max(0,j1-6),min(len(b),j2+12))]
                m[i+1]=max(r)[1]+1 if r else j1+1
    return m
def f(x):
    global n
    p,l=x.group(1),int(x.group(2))
    if p not in geaendert:return x.group(0)
    if p not in cache:cache[p]=karte(p)
    q=cache[p].get(l,l);n+=q!=l;return f'{p}:{q}'
s=re.sub(r'(src/[\w./-]+\.jsx?):(\d+)',f,s);open(K,'w',encoding='utf8').write(s);print(n,'renvois portés')
