import sys,json,os,re,time
D=os.path.dirname(os.path.abspath(__file__))
sp=D+'/groupe-7-state.json'
if os.path.exists(sp): S=json.load(open(sp))
else:
    S={'n':1,'rows':{},'notes':{'fondre':[],'decisions':[],'hors':[],'divers':[]}}
    for l in open(D+'/groupe-7.md'):
        m=re.match(r'\| Parcours (\d+) \| (session_\w+) ',l)
        if m: S['rows'][m[1]]={'id':m[2],'tete':'—','etat':'PENDING','res':'pas encore démarrée','etape':'consigne WIP/push envoyée 22:52Z'}
S['n']+=1
S['notes'].setdefault('wilfrid',[]); S['notes'].setdefault('tete',[])
for a in sys.argv[1:]:
    p=a.split('|')
    if p[0]=='F':
        S.setdefault('fautes',{}); f=S['fautes'].setdefault(p[1],['','','','','']); f[:]=[v or o for v,o in zip(p[2:]+['']*5,f)]; continue
    if p[0] in S['notes']: S['notes'][p[0]].append(p[1]); continue
    r=S['rows'][p[0]]
    for k,v in zip(('etat','res','etape','tete'),p[1:]):
        if v: r[k]=v
json.dump(S,open(sp,'w'),ensure_ascii=False)
c={}
for r in S['rows'].values(): c[r['etat']]=c.get(r['etat'],0)+1
F=S.get('fautes',{})
ouv=sum(1 for f in F.values() if not f[3].startswith(('CORRIG','DÉCISION')))
o=[f"# Groupe 7 — Parcours 071–100 — passage {S['n']} à {time.strftime('%H:%MZ',time.gmtime())}","",f"Rouges ouverts : {ouv}",""]+["**"+x+"**" for x in S['notes'].get('tete',[])]+["",f"Compte : " + f"passage {S['n']} — {time.strftime('%H:%MZ',time.gmtime())} — "+' / '.join(f"{k} {v}" for k,v in sorted(c.items())),"","| titre | id | branche | tête | état | résumé | prochaine étape |","|---|---|---|---|---|---|---|"]
for n,r in sorted(S['rows'].items()):
    o.append(f"| Parcours {n} | {r['id']} | a/parcours-{n}-1111 | {r['tete']} | {r['etat']} | {r['res']} | {r['etape']} |")
N=S['notes']
o+=["","## Fautes","| id | trouvée par | domaine | envoyée à | état | description |","|---|---|---|---|---|---|"]
o+=[f"| {k} | {f[0]} | {f[1]} | {f[2]} | {f[3]} | {f[4]} |" for k,f in sorted(F.items())]
o+=["","## Pour le coordinateur"]
for k,t in (('fondre','Branches prêtes à fondre'),('decisions','Tranché (pour information de Wilfrid)'),('wilfrid','POUR WILFRID (droit retiré, donnée supprimée, paie, interrupteur/migration prod)'),('hors','Fautes hors domaine'),('divers','Divers (reprises, correctifs créés)'),('archiver','À ARCHIVER'),('proprietaires','Fenêtres propriétaires des fautes ouvertes (id de session)'),('outils','OUTILS')):
    N.setdefault(k,[])
    o.append(f"- {t} : "+('aucune.' if not N[k] else ''))
    o+=[f"  - {x}" for x in N[k]]
o.append("- Ids Revue/Audit : chefs/groupe-7-routage.txt")
open(D+'/groupe-7.md','w').write('\n'.join(o)+'\n')
print([x for x in o if x.startswith('Compte')][0])
