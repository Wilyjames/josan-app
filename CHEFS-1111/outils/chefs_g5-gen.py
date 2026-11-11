import json,sys,time,os
# usage: g5-gen.py <passage> '<json {NNN:[etat,resume,etape]}>' ; notes coordinateur dans g5-coord.md
d=os.path.dirname(os.path.abspath(__file__))
sp=os.path.join(d,'g5-state.json')
st=json.load(open(sp)) if os.path.exists(sp) else {}
ids=dict(l.split() for l in open(os.path.join(d,'g5-ids.txt')))
up=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
for n in ids:
    st.setdefault(n,{'etat':'TRAVAILLE','resume':'en file','etape':'consigne WIP/push envoyée (passage 1)','tete':'?'})
for n,v in up.items():
    for k,x in zip(('etat','resume','etape','tete'),v):
        if x is not None: st[n][k]=x
json.dump(st,open(sp,'w'),ensure_ascii=False)
c=lambda e:sum(1 for v in st.values() if v['etat'].startswith(e))
o=[f"# Groupe 5 — Parcours 001–035 — passage {sys.argv[1]} à {time.strftime('%H:%MZ',time.gmtime())}",'',
f"Compte : {c('TRAVAILLE')} travaillent / {c('FINI')} finies / {c('ÉCHEC')} en échec / {c('RELANCÉE')} relancées / {c('ATTEND')} attendent décision / {c('PENDING')} PENDING jamais démarrées / {c('FINI — ARCH')} archivées (comptées dans finies)",'',
"| titre | id | branche | tête | état | rapport poussé (docs/PARCOURS-1111/NNN.md sur origin) | peut encore pousser | résumé | prochaine étape |","|---|---|---|---|---|---|---|---|---|"]
import subprocess
def rap(n):
    r=subprocess.run(['git','-C','/home/user/josan-app','ls-tree','--name-only','origin/a/parcours-%s-1111'%n,'docs/PARCOURS-1111/%s.md'%n],capture_output=True,text=True).stdout.strip()
    return 'oui' if r else 'non'
def tete(n,v):
    r=subprocess.run(['git','-C','/home/user/josan-app','log','-1','--format=%h','origin/a/parcours-%s-1111'%n],capture_output=True,text=True).stdout.strip()
    return r or v['tete']
for n in sorted(ids):
    v=st[n]; o.append(f"| Parcours {n} | {ids[n]} | a/parcours-{n}-1111 | {tete(n,v)} | {v['etat']} | {rap(n)} | {'non (archivée)' if 'ARCH' in v['etat'] else 'oui (vivante)'} | {v['resume']} | {v['etape']} |")
fp=os.path.join(d,'g5-fautes.tsv')
fa=[l.rstrip('\n').split('|') for l in open(fp)] if os.path.exists(fp) else []
ro=sum(1 for f in fa if not f[4].startswith(('CORRIGÉE','DÉCISION')))
o.insert(2,f"**Rouges ouverts : {ro}** (fautes suivies : {len(fa)})")
w=os.path.join(d,'g5-wilfrid.txt')
o.insert(4,"Rouges ouverts : %d"%ro)
o.insert(5,"WAGON PRÊT : aucun — les branches de parcours ne montent pas en wagon (avenant 4) ; leurs fautes montent par les branches des propriétaires")
o.insert(6,"POUR WILFRID : "+(open(w).read().strip() if os.path.exists(w) else 'rien'))
t=os.path.join(d,'g5-tete.txt')
if os.path.exists(t): o.insert(2,open(t).read().strip())
o+=['','## Fautes','| id | trouvée par | domaine | envoyée à | état | faute |','|---|---|---|---|---|---|']+['| '+' | '.join(f)+' |' for f in fa]
o+=['','## Pour le coordinateur']
p=os.path.join(d,'g5-coord.md')
o.append(open(p).read() if os.path.exists(p) else '- rien encore')
open(os.path.join(d,'groupe-5.md'),'w').write('\n'.join(o)+'\n')
print(o[0],o[2],o[3])
