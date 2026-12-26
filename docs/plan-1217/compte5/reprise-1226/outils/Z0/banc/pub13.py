import json,subprocess,collections
S='/tmp/claude-0/s/542888767230/scratchpad/'; B=S+'bus/docs/plan-1217/compte4/reprise-1224/'
def n(p):
    d={}
    for f in p:
        for l in open(S+f):
            q=l.rstrip('\n').split('|')
            if len(q)>=5:d[q[0].strip()]=q[1:]
    return d
a=n(['f14/noten1.txt','f14/noten2.txt']);b=n(['f15/noten2.txt'])
A={x['id']:x for x in json.load(open(S+'f15/alles.json'))}
K={'y1':('plan-f1','S2'),'y2':('plan-f6','S2'),'y3':('plan-f2','S2'),'y6':('plan-f50','S2'),'y7':('plan-f50','S2'),'y8':('plan-f8','A1'),'y9':('plan-f8','A1'),'y10':('plan-f50','S2'),'y13':('plan-f8','A1'),'y14':('pers-f5','A1'),'y20':('pro-f2','A4'),'y21':('pro-f1','A4'),'y23':('plan-f6','S2'),'y24':('pro-f6','A4'),'y25':('wi-f30','Z2'),'y26':('wi-f8','Z2'),'y27':('wi-f14','Z2'),'y28':('wi-f30','Z2'),'y31':('wi-f10','Z2'),'y34':('fz-f3','Z1'),'y37':('pers-f33','A1'),'y38':('lohn-f4','A6'),'y39':('koo-f1','SMART-1'),'y40':('mat-f9','Z1'),'z1':('plan-f1','S2'),'z8':('plan-f22','A6'),'z9':('pers-f32','A1'),'z10':('plan-f44','S2'),'z12':('lohn-f8','A6'),'z20':('pro-f2','A4'),'z23':('plan-f44','S2'),'z25':('wi-f30','Z2'),'z26':('wi-f10','Z2'),'z29':('wi-f1','Z2'),'z31':('lohn-f30','Z2'),'z34':('fz-f1','Z1'),'z36':('unt-f8','A4'),'z38':('mat-f9','Z1'),'z39':('koo-f1','SMART-1'),'z40':('lohn-f4','A6')}
unsicher={'y14','y20','y21','y34','z20','z36','z39','y38'}
rat=[i for i in A if b[i][0]!='richtig']; assert set(rat)==set(K),set(rat)^set(K)
g=lambda s:s.replace('|','/'); c=lambda d,p:collections.Counter(v[0] for i,v in d.items() if i[0] in p)
z=lambda t,k,n:f"| {t} | {k['richtig']} sur {n} | {k['gefragt']} | {k['daneben']} | {k['schirm']} | {k['nichts']} |"
now=subprocess.check_output(['bash','-c','TZ=Europe/Berlin date "+%d.%m.%Y, %H:%M"']).decode().strip()
o=["# Examen 13 : 80 questions neuves de la direction, jouées deux fois","",f"Z0, {now}. Mêmes 80 phrases, clé du lecteur entraîné allumée, sans IA, dans l'app montée. Chaque fois deux correcteurs qui ne connaissent pas le code ; chaque valeur est comparée à la base inventée. Au deuxième passage ils ont noté les 80 chacun, et ne diffèrent que sur trois phrases (toutes ratées pour les deux).","",
"| passage | juste | bonne question | à côté | écran | rien |","|---|---|---|---|---|---|",z('1er, train 62 (e18c2a09b3c)',c(a,'yz'),80),z('**2e, train 64 de S5 (9b46c9364cf)**',c(b,'yz'),80),z('2e, tapées',c(b,'y'),40),z('2e, comme le micro',c(b,'z'),40),"",
"**40 justes sur 80 (50 %), 43 avec les bonnes questions (54 %).** Avant : 36 et 38. Cinq gagnées, aucune perdue. C'est loin du but (95 sur 100).","",
"Les phrases ratées du premier passage n'avaient été montrées à personne : le gain vient des réparations générales, pas de ces phrases.","",
"## Ce qui manque","",
f"- **{sum(b[i][1]=='lesen' for i in rat)} fois la phrase n'est pas comprise** (étage `lesen`) : la réponse existe presque toujours dans l'app.",
f"- **{sum(b[i][1]=='daten' for i in rat)} fois le mauvais jour, la mauvaise semaine ou la mauvaise personne** : « donnerstag » dit le jeudi soir (y3), « Zweite Januarwoche » (y9), « Oktoberumsatz » (y26), « nächste woche » (z23), « ich » = la personne qui parle (y39).",
f"- **{sum(b[i][1]=='wert' for i in rat)} fois la valeur** : le client d'une facture ne se trouve que par le projet (y25, z25), le stock d'un article qui n'existe pas (y40), le compte d'heures (z12), les heures d'hier (z40).",
"- **Une question a ouvert une carte** : z29 (« lohnt sich das ») a donné la carte de la durée du chantier. Rien n'est écrit sans « Ja ».","",
"Pas encore mesuré : ces 80 phrases avec les nouveaux poids et la clé `josan:wily_leser_vorn_1226`. **Elles sont maintenant vues** : elles servent à réparer, plus à noter.","",
"## Les ratés, par fenêtre","","| n° | qui répare | classe | métier | question | voulu | étage | ce qui ne va pas, et la vraie valeur |","|---|---|---|---|---|---|---|---|"]
for i in sorted(rat,key=lambda i:(K[i][1],i[0],int(i[1:]))): o.append(f"| {i} | {K[i][1]} | {K[i][0]}{' ?' if i in unsicher else ''} | {A[i]['p']} | {g(A[i]['q'])} | {g(A[i]['soll'])} | {b[i][1] if b[i][0]!='gefragt' else 'demandé'} | {g(b[i][3])} |")
o+=["","« ? » = classe à vérifier par la fenêtre.",""]
fn='wily-fehler/FRAGEN-LEITUNG-13-9b46c9364cf.md'; open(B+fn,'w').write('\n'.join(o))
f=open(B+'wily-examen/GESEHEN-1225.jsonl','a')
for i in A: f.write(json.dumps({"quelle":"Leitung 13","nr":i,"profil":A[i]['p'],"art":"frage","satz":A[i]['q'],"gemeint":A[i]['soll'],"note":b[i][0]},ensure_ascii=False)+'\n')
m=max(int(json.loads(l)['nr']) for l in open(B+'wily-examen/RATEES-KLASSE-1225.jsonl')); f=open(B+'wily-examen/RATEES-KLASSE-1225.jsonl','a')
for i in rat:
    if b[i][0]=='gefragt': continue
    m+=1; f.write(json.dumps({"k":K[i][0],"s":A[i]['q'],"q":"Leitung 13 "+i,"p":A[i]['p'],"art":"frage","gem":A[i]['soll'],"nr":str(m),**({"unsicher":True} if i in unsicher else {})},ensure_ascii=False)+'\n')
print('\n'.join(o[:26])); print(collections.Counter(K[i][1] for i in rat))
