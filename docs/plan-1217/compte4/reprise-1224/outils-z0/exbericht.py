import json,re,sys,collections,os
X=sys.argv[1].rstrip('/')+'/'; NR=sys.argv[2]
B='/tmp/claude-0/s/542888767230/scratchpad/bus/docs/plan-1217/compte4/reprise-1224/'
N=dict(chefin='Geschäftsführung',master='Administrator',teamleiter='Teamleiter',einsatzleiter='Einsatzleitung',statistiker='Statistiker',verwaltung='Verwaltung',lohn='Lohnbuchhaltung',lnb='LN-Management',kraftstoff='Kraftstoff',fuhrpark='Fuhrpark',material='Materialwirtschaft',unterkunft='Unterkunft',projektmanager='Projektmanager',fahrgemeinschaft='Fahrgemeinschaft',qm='Qualitätsmanagement',ma='Mitarbeiter (téléphone)')
rows=[]
for i in range(1,5):
    m={}
    for l in open(X+f't{i}.txt'):
        x=l.rstrip('\n').split('|')
        if len(x)>=4: m[(x[0].strip(),x[2].strip())]=(x[1],x[3])
    z=[y for y in json.load(open(X+f'r{i}.json')) if 'q' in y]
    for l in open(X+f'noten{i}.txt'):
        x=l.rstrip('\n').split('|')
        if len(x)<5: continue
        k=z[int(x[0])-1]; assert k['p']==x[1],(i,l)
        r=re.sub(r'^W Wily [0-9:]+ ?','',k['r']); note=x[2].strip()
        art,gem=m.get((k['p'],k['q']),('?','?'))
        if NR=='1' and note=='falsch' and re.search(r'gehört nicht zu deinem Bereich|für dein Profil verborgen',r[:330]) and k['art']=='antwort': note='recht'
        rows.append(dict(p=k['p'],q=k['q'],art=art,gem=gem,note=note,teil=x[3].strip(),grund=x[4],r=r[:170],kart=k['art'],ms=k.get('ms')))
T=collections.Counter(r['note'] for r in rows); n=len(rows)
json.dump(rows,open(X+'alles.json','w'),ensure_ascii=False)
NEU=NR!='1'; GEHEIM='--geheim' in sys.argv
C=['richtig','gefragt','recht']+(['ehrlich'] if NEU else [])+['falsch','unverstanden']
o=[f'\n## Passage {NR}\n',f'{n} phrases neuves, {len(set(r["p"] for r in rows))} profils × 60, écrites par quatre agents qui n\'ont pas vu le code ; notées par quatre autres contre la base du banc.','',
'| Profil | juste | demandé | refus (droit) | '+('dit « rien fait » | ' if NEU else '')+'faux | pas compris |','|'+'---|'*(len(C)+1)]
for p in N:
    c=collections.Counter(r['note'] for r in rows if r['p']==p); o.append(f'| {N[p]} | '+' | '.join(str(c[k]) for k in C)+' |')
o.append(f'| **Total** | '+' | '.join(f'**{T[k]}** ({round(100*T[k]/n)} %)' for k in C)+' |')
fr=[r for r in rows if r['art']=='frage'];au=[r for r in rows if r['art']=='auftrag'];fd=[r for r in rows if r['art']=='fremd']
for w,l in (('Questions',fr),('Ordres',au),("Hors du domaine",fd)):
    c=collections.Counter(r['note'] for r in l); o.append(f'| {w} ({len(l)}) | '+' | '.join(str(c[k]) for k in C)+' |')
t=collections.Counter(r['teil'] for r in rows if r['note'] in('falsch','unverstanden'))
o+=['',f'Échecs par part : 1 (répondre) {t["1"]}, 2 (faire) {t["2"]}, 3 (mots) {t["3"]}.']
open(X+'tabelle.md','w').write('\n'.join(o)+'\n'); print('\n'.join(o))
if GEHEIM: sys.exit()
os.makedirs(B+'wily-examen',exist_ok=True)
W={'1':'repondre','2':'faire','3':'mots'}
for k,w in W.items():
    l=[r for r in rows if r['teil']==k and r['note'] in('falsch','unverstanden')]
    f=[f'# Examen {NR}, échecs de la part {k} ({len(l)})','','Une ligne : profil · note · phrase dite · ce qui était voulu · ce que Wily a dit · raison.','']
    for p in N:
        q=[r for r in l if r['p']==p]
        if q: f+=['',f'## {N[p]} ({len(q)})','']+[f'- **{r["note"]}** · « {r["q"]} » · voulu : {r["gem"]} · Wily ({r["kart"]}) : {r["r"][:140]} · {r["grund"]}' for r in q]
    open(B+f'wily-examen/{NR}-part{k}-{w}.md','w').write('\n'.join(f)+'\n')
l=[r for r in rows if r['note']=='recht']
open(B+f'wily-examen/{NR}-refus-droit.md','w').write('\n'.join([f'# Examen {NR}, refus de droit sur une phrase que l\'auteur croyait du domaine ({len(l)})','','Aucun droit ne change sans le mot du Chef.','']+[f'- {N[r["p"]]} · « {r["q"]} » · {r["r"][:150]}' for r in l])+'\n')
