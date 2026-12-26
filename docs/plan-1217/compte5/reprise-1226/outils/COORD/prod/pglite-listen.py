# Löst den Konflikt der beiden PGlite-Listen: Vereinigung beider Seiten, Zahlen neu gezählt. Aufruf im Worktree, während der Fusion.
import subprocess,re,json
T='docs/c3/garde-pglite-1219-bancs.txt'; J='scripts/pglite-ausschluss-1219.json'
def seite(n,f): return subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,text=True).stdout
def teile(t):
    kopf,ab=[],{}; akt=None; reihe=[]
    for z in t.split('\n'):
        if z.startswith('## '): akt=z; ab[akt]=[]; reihe.append(akt); continue
        if akt is None: kopf.append(z)
        elif z.strip(): ab[akt].append(z)
    return kopf,ab,reihe
a,b,basis=[teile(seite(n,T)) for n in (2,3,1)]
aus={}
for s in a[2]:
    A,B,O=set(a[1][s]),set(b[1].get(s,[])),set(basis[1].get(s,[]))
    aus[s]=sorted((A|B)-((O-A)|(O-B)))
n=[len(aus[s]) for s in a[2]]
kopf=[re.sub(r'direct : \d+, via une aide : \d+, via un processus ou un import calculé : \d+',f'direct : {n[0]}, via une aide : {n[1]}, via un processus ou un import calculé : {n[2]}',z) for z in a[0]]
open(T,'w',encoding='utf-8').write('\n'.join(kopf)+'\n'+'\n'.join(s+'\n'+'\n'.join(aus[s]) for s in a[2])+'\n')
ja,jb,jo=[json.loads(seite(k,J)) for k in (2,3,1)]
A,B,O=set(ja['pfade']),set(jb['pfade']),set(jo['pfade'])
ja['pfade']=sorted((A|B)-((O-A)|(O-B))); ja['anzahl']=len(ja['pfade'])
roh=seite(2,J); ein=re.search(r'\n( +)"regel"',roh).group(1)
open(J,'w',encoding='utf-8').write(json.dumps(ja,ensure_ascii=False,indent=len(ein))+('\n' if roh.endswith('\n') else ''))
print(n,sum(n),ja['anzahl'])
