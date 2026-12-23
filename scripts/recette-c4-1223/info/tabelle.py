import json,sys
from zaehl import F,lade,S
n=sys.argv[1]; K=['Was','Wen','Wann','Warum','Folge','Tun','Woher']
kl={json.loads(l)['modul']:json.loads(l) for l in open(S+n+'/klick.jsonl')}
R=[]
for d in lade(n):
    P=[[k for k in F if F[k](t)] for r,t in d['wahl']]; m=len(P)
    R.append((sum(len([k for k in p if k!='Wer']) for p in P)/m if m else -1,d,P))
R.sort(key=lambda x:x[0]); tot=[0]*8; N=0
print('| Module (profil) | Lignes tirées / cas trouvés | '+' | '.join(['Was','Wen','Seit/bis wann','Warum','Folge','Was tun','(dran: wer)','Woher'])+' | Moyenne sur 7 |'); print('|---|---|'+'---|'*9)
for a,d,P in R:
    c=[sum(k in p for p in P) for k in K[:6]+['Wer','Woher']]; tot=[x+y for x,y in zip(tot,c)]; N+=len(P)
    print(f"| **{d['modul']}** ({d['rolle']}, {d['breite']}) | {len(P)} / {d['pool']} | "+' | '.join(map(str,c))+f" | {'–' if a<0 else f'{a:.1f}'.replace('.',',')} |")
print(f"| **Total** | {N} | "+' | '.join(map(str,tot))+f" | **{sum(tot[:6]+tot[7:])/N:.1f}** |".replace('.',','))
print('\nKLICK\n'); print('| Module (profil) | Clics jusqu\'au module | Fonctions trouvées | 0–1 clic | 2 clics | 3 clics | Plus bas que le premier écran (900 px) |'); print('|---|---|---|---|---|---|---|')
for x in sorted(kl.values(),key=lambda x:-sum(f['k']>2 for f in x['funk'])/len(x['funk'])):
    f=x['funk']; print(f"| **{x['modul']}** ({x['rolle']}) | {min(a[1] for a in x['ans'])} | {len(f)} | {sum(q['k']<2 for q in f)} | {sum(q['k']==2 for q in f)} | {sum(q['k']>2 for q in f)} | {sum(q['y']>900 for q in f)} ({round(100*sum(q['y']>900 for q in f)/len(f))} %) |")
print('\nHOEHE\n')
for a,d,P in R: print(d['modul'],' ; '.join(f"{s['route']} {s['hoehe']/900:.1f}".replace('.',',') for s in d['sicht']))
