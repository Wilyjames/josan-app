import json,time
d=json.load(open('data.json')); e=json.load(open('etat.json'))
def etat(k,fam,nn):
    st=e[k]['st']
    if 'FAIL' in st.upper(): return 'ÉCHEC'
    if st.startswith('PENDING'): return 'EN FILE'
    if st.startswith('RUNNING'): return 'TRAVAILLE'
    return 'FINI' if d[fam][nn][0]!='?' else 'ARRÊTÉE ?'
rows=[];c={}
for nn,nom in d['noms'].items():
    a=etat('A'+nn,'A',nn); r=etat('R'+nn,'R',nn)
    for x in (a,r): c[x]=c.get(x,0)+1
    A=d['A'][nn];R=d['R'][nn]
    rows.append(f"| {nn} {nom} | {e['A'+nn]['id'][-8:]} · {A[0]} · {a} | {e['R'+nn]['id'][-8:]} · {R[0]} · {r} | A: {A[1] or e['A'+nn]['ts'][:50]} / R: {R[1] or e['R'+nn]['ts'][:50]} | A: {A[2]} / R: {R[2]} |")
h=time.strftime('%d.%m %H:%M',time.gmtime())
F=d.get('fautes',[])
ouv=[f for f in F if not f[4].startswith(('CORRIG','DÉCISION'))]
rg=[f[0] for f in ouv if f[5]]
o=[f"# Groupe 2 — Audits/Revues 01-17 — passage {d['passage']}, {h} UTC",""]
if d.get("archiver"): o.append(d["archiver"])
if d.get("wilfrid"): o.append("POUR WILFRID : "+d["wilfrid"])
for w in d.get('wagon_pret',[]): o.append("WAGON PRÊT : "+w)
o+=[f"Rouges ouverts : {len(rg)}"+(f" ({', '.join(rg)} — eslint/bancs existants ; aucun banc *.rouge de parcours dans le groupe)" if rg else "")+f" · fautes ouvertes : {len(ouv)}/{len(F)}","",
f"Compte : 34 fenêtres — travaillent {c.get('TRAVAILLE',0)} · en file (jamais démarrées) {c.get('EN FILE',0)} · finies {c.get('FINI',0)} · en échec {c.get('ÉCHEC',0)} · arrêtées à voir {c.get('ARRÊTÉE ?',0)}","",
"| NN domaine | Audit (id · tête a/mod-…-1111 · état) | Revue (id · tête a/rev-…-1111 · état) | Résumé | Étape donnée |","|---|---|---|---|---|"]+rows
o+=["","## Wagons",""]+["- "+w for w in d.get('wagons',[])]
if d['pret']: o+=["- En attente du wagon suivant (finies, sans rouge) : "+" · ".join(f"a/rev-{d['noms'][n]}-1111 @{d['R'][n][0]}" for n in d['pret'])]
o+=["","## Fautes (suivi jusqu'à correction)","","| id | trouvée par | faute | envoyée à | état |","|---|---|---|---|---|"]+[f"| {f[0]} | {f[1]} | {f[2]} | {f[3]} | {f[4]} |" for f in F]
x=[k for k in e if k.startswith('X-')]
o+=["","Fenêtres hors groupe suivies : "+" · ".join(f"{k[2:]} {e[k]['st'].split('/')[0]}" for k in x),"","## Pour le coordinateur",""]
if d['reprises']: o+=["**Reprises / créations** : "+" ; ".join(d['reprises']),""]
if d['journal']: o+=["**Journal** : "+" ; ".join(d['journal'][-8:]),""]
import os
if os.path.exists('fen.md'): o.insert(o.index('## Wagons'),open('fen.md').read())
o.append(open('coord.md').read())
if os.path.exists('outils.md'): o.append(open('outils.md').read())
open('../groupe-2.md','w').write("\n".join(o))
print(h)
