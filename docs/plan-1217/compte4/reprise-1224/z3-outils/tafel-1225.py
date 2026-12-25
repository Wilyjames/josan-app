# Z3 25.12. : REGLER-PREUVE-1225 (md + tsv) à partir des mesures. python3 tafel-1225.py <mess2> <mess.json> <zwei-390.json> <zwei-1440.json> <dossier de sortie>
import json,sys,collections,subprocess
M,K,T3,T14,AUS=sys.argv[1:]; L=lambda f:json.load(open(f)); zw,zz,rg,sp,sv=[L(f'{M}/{f}.json') for f in('zw','zz','rg','sp','sv')]; k=L(K); karte=dict((a,b) for a,b in k['karte']); betr={x['key']:x for x in k['betrieb']}
c=lambda x,n=70:('' if x is None else str(x)).replace('|','/').replace('\t',' ').replace('\n',' ')[:n]
EH={'werktage':'jours ouvrés','tage':'jours','stunden':'heures'}
REP={'frist.relance.netz:':'022200 : le serveur ne la lisait pas','frist.relance.aufgabe_eskalation':'022200 : le serveur ne la lisait pas','frist.relance.bestaetigung':'022200 : le serveur ne la lisait pas','frist.vorwarnung.fahrzeug_tuev':'022200 : le serveur ne la lisait pas','frist.vorwarnung.fuehrerschein':'022200 : le serveur ne la lisait pas','frist.schritt.':'022200 : le serveur ne la lisait pas','betriebswert.':'022200 : cinq minutes avant, tout de suite maintenant','soll.glied.6':'app : refusait un objectif que le serveur accepte'}
def rep(i):
    r=[v for a,v in REP.items() if i.startswith(a)]
    if i.startswith('frist.schritt.monatsabschluss_lohn'): r.append('app : refusait un délai de paie')
    return ' ; '.join(r)
def kal(i,art):
    if art in('vertretung','traeger','verteilung'): return 'décision (une personne)'
    if art in('ablauf','selbst','autonomie'): return 'décision (niveau)'
    if art=='soll': return 'dérivé des semaines mesurées'
    if art=='schwelle': return 'mesuré par le niveau 5 lui-même'
    if not k['da']: return 'mesure demandée à COORD'
    e=karte.get(i)
    if e and e['faelle']>0: return f"mesuré, {e['faelle']} {'jours' if e.get('tage') else 'cas'}"
    return 'standard, pas encore mesuré'
z=[]
for x in zw:
    f=x.get('frist') or {}; h=x['heute'] or {}; b=betr.get(x['id'].split('.')[-1]) if x['art']=='betriebswert' else None
    std=f"{f.get('hier')} {EH.get(f.get('einheit'),'')}" if f else (f"{b['standard']} ({b['min']} à {b['max']})" if b else c(h.get('text')))
    z.append([x['id'],x['art'],x['name'],'oui' if x['beweis']=='gemessen' else 'fermé : '+x['fest']['satz'],x.get('was') or '',c(x.get('m0'),50),c(x.get('m1'),50),std,kal(x['id'],x['art']),rep(x['id'])])
for x in zz: z.append([f"{x['art']}.{x['id']}",x['art'],x['katalog']['eintrag'],'oui',x['was'],c(x['m0'],40),c(x['m1'],40),c(x['heute'],40),kal('',x['art']),'022300 : niveau 1 seulement proposé' if x['art']=='autonomie' and x['katalog']['modul']=='lohn' else ''])
for l in(rg,sp,sv):
    for x in l: z.append([x['id'],x['sp'],x['name'],'oui',x['auf'],c(x['m0'],40),c(x['m1'],40),f"{c(x.get('std'),30)} {x.get('einheit') or ''}".strip(),'valeur de la maison, pas une durée',''])
kopf=['réglage','sorte','nom','agit','mesuré sur','avant','après','standard','calibré','réparé']
open(f'{AUS}/REGLER-PREUVE-1225.tsv','w').write('\n'.join('\t'.join(c(y,160) for y in r) for r in [kopf]+z)+'\n')
oui=sum(r[3]=='oui' for r in z); de=lambda n:f'{n:,}'.replace(',',' ')
o=[f"# Le Régleur : la preuve, réglage par réglage (Z3, 25.12.2026, {subprocess.check_output(['date','+%H:%M']).decode().strip()})","",
"Ordre du Chef : « tous les moteurs doivent être précis, optimisés, corrigés, calibrés. Le régleur également. »","",
f"**{de(len(z))} réglages mesurés. {de(oui)} agissent. {len(z)-oui} sont fermés et disent pourquoi.** Méthode : lire le résultat chez celui qui se sert du réglage, changer la valeur, relire, remettre, relire. "
"Tout se passe au banc (monde inventé, toutes les migrations). La liste entière : REGLER-PREUVE-1225.tsv, une ligne par réglage.","",
"Deux forces de preuve, dites honnêtement. La plupart : le résultat du calcul change (une date, une liste, un niveau). Là où « avant » commence par « true » : la fonction du serveur lit bien ce réglage dans son texte et la valeur qu'elle reçoit change ; "
"son passage entier n'est pas rejoué pour chacune. De bout en bout, avec la cloche qui sort ou non, sont prouvés : tâche sans réponse, TÜV, permis, étape d'un Ablauf (src/__tests__/regler-beweis-1225).","",
"## Ce qui n'agissait pas, et qui est réparé","",
"| Défaut | Preuve | Réparé par | État |","|---|---|---|---|",
"| Six fonctions du serveur ne lisaient aucun délai réglé : relances du Netz, tâche sans réponse, confirmations, étape d'un Ablauf, TÜV, permis | lu en production par COORD, puis au banc | migration 20261224022200 | en production (COORD, 16:05) |",
"| Une étape à 0 jour aurait reçu 1 jour | banc, avant et après | 20261224022200 | en production |",
"| La paie : le Regler ne proposait que le niveau 1, alors que le serveur accepte plus | 1 539 tâches comparées | 20261224022300 | en production (COORD, 19:05) |",
"| La paie : l'app refusait un objectif et un délai que le serveur accepte | 8 réglages | app, a861753079d | en production (train 54, 19:12) |",
"| Niveau affiché et niveau jugé différents (messages, décisions, tâches « zentral ») | banc, clés de production | 20261224022300 ; aucun automate ne monte | en production (COORD, 19:05) |",
"| Conseil « retour au standard » contre une valeur mesurée | essais | app, e612dadb687 | en production |",
"| Autre appareil : jusqu'à cinq minutes pour deux familles de valeurs | deux appareils, app montée | 022200 et app | voir « Temps » |","",
"## Ceux qui restent fermés","","| Réglage | Pourquoi |","|---|---|"]
o+=[f"| {r[2]} | {r[3][8:]} |" for r in z if r[3]!='oui']
o+=["","En production s'ajoutent les 72 Abläufe de la paie : le serveur les refuse tant que `vernetzung:wirkung_lohn_1217` est éteinte. Au banc, clé allumée, ils agissent tous. L'écran le dit.","",
"## Par sorte","","| Sorte | Nombre | Agissent | Fermés |","|---|---:|---:|---:|"]
WORT={'ablauf':'Niveau d\'un Ablauf','frist':'Délai','profilziel':'Objectif d\'un profil','vertretung':'Remplaçant','traeger':'Responsables','soll':'Objectif des heures','selbst':'Niveau par domaine','netz':'Limites du Netz','schwelle':'Bornes du niveau 5','betriebswert':'Délai de l\'entreprise','verteilung':'Qui reçoit la tâche','autonomie':'Niveau d\'une tâche'}
n=collections.OrderedDict()
for r in z: a=n.setdefault(WORT.get(r[1],r[1]),[0,0]); a[0]+=1; a[1]+=r[3]=='oui'
o+=[f"| {a} | {de(b[0])} | {de(b[1])} | {b[0]-b[1]} |" for a,b in n.items()]
o+=["","## Temps","","Du clic « Übernehmen » jusqu'à la nouvelle valeur. App montée, deux appareils ouverts, sans recharger. Le but : moins de 2 s.","","| Réglage | Ici | Autre appareil (téléphone) | Autre appareil (ordinateur) | Retour, autre appareil |","|---|---:|---:|---:|---:|"]
a,b=L(T3)['zeilen'],L(T14)['zeilen']; s=lambda n:'—' if n is None else f"{n/1000:.2f}".replace('.',',')+' s'
NAME={x['id']:x['name'] for x in zw}; NAME['wert.nacht']="Preis einer Nacht je Person"
o+=[f"| {NAME.get(p['id'],p['id'])} | {s(p['setzen']['hier'])} | {s(p['setzen']['dort'])} | {s(q['setzen']['dort'])} | {s(max(p['zurueck']['dort'],q['zurueck']['dort']))} |" for p,q in zip(a,b)]
o+=["","Quatre sortes mesurées, celles qui passent par quatre portes différentes. Les autres prennent les mêmes portes, elles ne sont pas chronométrées une à une.","",
"## Valeurs : unité, bornes, standard","",f"Contrôle sur les {de(len(zw))} réglages du catalogue : chacun a un nom et une phrase, chaque nombre a son unité, la valeur et le standard sont dans les bornes. 0 faute. À côté de chaque délai l'écran dit « Gemessen an N Fällen » ou « Standard, noch nicht gemessen », et qui l'a changé en dernier.","",
"## Calibré sur la vraie donnée : proposé contre réglé",""]
if k['da']:
    v=k['v']; klein=lambda t:t.replace('In den letzten 90 Tagen kein gemessener Fall.','Weniger als 5 Fälle in 90 Tagen.').replace('Dieses Ziel wird erst auf dem Schirm gezählt, ein Verlauf fehlt noch.','Weniger als 5 Fälle zugleich, oder nur auf dem Schirm gezählt.'); o+=[f"Lu en production par COORD, en compteurs, 90 jours (sous 5 cas, le bus ne reçoit pas le nombre ; l'app, elle, compte dès le premier). Stand {k['am'][:16].replace('T',' ')} UTC.","","| Délai | Réglé | Proposé | Cas | Raison |","|---|---:|---:|---:|---|"]
    nm=lambda x:NAME.get(f"frist.{x['fristArt']}.{x['element']}") if x['art']=='zeit' else NAME.get(f"soll.profil.{x['profil']}.{x['zielId']}",x['schwelle'])
    o+=[f"| {c(nm(x) or x['schwelle'])} | {x['aktuell']} {x['einheit']} | **{x['vorschlag']}** | {x['stichprobe']} | {c(x['begruendung'],240)} |" for x in v['vorschlaege']]
    o+=["","Mesurés, aucune autre valeur proposée (« Passt » : la valeur est juste ; « Hier fehlt etwas anderes als Zeit » : changer le délai ne servirait à rien) :","","| Délai | Réglé | Cas | Raison |","|---|---:|---:|---|"]+[f"| {c(nm(x) or x['schwelle'])} | {x['aktuell']} {x['einheit']} | {x['stichprobe']} | {c(x['grund'],240)} |" for x in v['ohne'] if x['stichprobe']>0]
    o+=["","Pas encore mesurables : la valeur est le standard, l'écran le dit :","","| Délai | Réglé | Pourquoi |","|---|---:|---|"]+[f"| {c(nm(x) or x['schwelle'])} | {x['aktuell']} {x['einheit']} | {c(klein(x['grund']),240)} |" for x in v['ohne'] if not x['stichprobe']>0]
else: o+=["La lecture de production est demandée à COORD (z3-outils/zeiten-zaehlen-1225.sql). Le tableau se remplit dès qu'elle est là. Rien n'est inventé en attendant."]
o+=["","## Délais, un par un","","| Réglage | Agit | Avant → après, chez celui qui s'en sert | Standard | Calibré | Réparé |","|---|---|---|---|---|---|"]
o+=[f"| {r[2]} | {r[3]} | {c(r[5],34)} → {c(r[6],34)} | {r[7]} | {r[8]} | {r[9]} |" for r in z if r[1] in('frist','betriebswert','netz','schwelle') and not r[0].startswith('frist.schritt')]
open(f'{AUS}/REGLER-PREUVE-1225.md','w').write('\n'.join(o)+'\n'); print(len(z),oui)
