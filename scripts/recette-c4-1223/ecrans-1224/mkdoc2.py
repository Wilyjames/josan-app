import json,re,collections
S='/tmp/claude-0/s/626725422917/scratchpad/'
import sys
z=json.load(open(S+(sys.argv[1] if len(sys.argv)>1 else 'inv25.md.json')))
W=[("A1 · Wochenplan, Koordination",["plan","koord","quartal"]),("A5 · Lohn",["lohn","lohnmonat","lohnauto","loehne"]),("A6 · Durchführung, Stunden, Abwesenheit, Urlaub, Anträge",["durchfuehrung","abwesenheiten","urlaubverw","antr","unbest","bestaetigungen"]),
("A4 · Kraftstoff",["fuel","kosten"]),("LOTS-RESTES · Leistungsnachweise",["ln"]),("P1 · Projekte, Projektierung",["projekte","projektierung"]),("S2 · Team, Baustellen-Postfach",["postfach","msgs","showroom"]),("S5 · Lage, cockpits",["lage","start","gfcockpit","cockpit","monat","ueberwachung","entscheidungen"]),
("Z0 · Mein digitaler Zwilling",["mein_zwilling"]),("Z1 · Leitwerk",["tagesberichte_team","ziele","berichte","todosall","todos"]),("Z2 · Wirtschaft, Rentabilität, Statistik",["finanzen","rentab","defizit","bilanz","statzuord","statkosten"]),
("Z3 · Fuhrpark",["fzliste","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten","fzzuord","fzprotokoll"]),("Z4 · Material, PSA",["material","matverfolgung","psakleidung","wa"]),("Z5 · Personal, Nachweise",["dokumente","schulungen","medizinisch","notation"]),
("S2 · Unterkunft, Fahrgemeinschaft",["unterkunft","fahrgemeinschaft"]),("S1 · Assistent",["assistent"]),("MA-1, 2, 3, MA-TELEFON · App Mitarbeiter",None),("S2, ABNAHME-2 · Stammdaten, Dateien, Konten",["stamm","datencenter","dokumentation","konto","speicher","diagnose"]),("ABNAHME-3 · Quality, Audit",["qmcockpit","abweichungen","auditmappe"]),("RECETTE · Verlauf",["verlauf"])]
fen={}
for n,l in W:
    for s in l or []: fen[s]=n
MA="MA-1, 2, 3, MA-TELEFON · App Mitarbeiter"
NAMEN=re.compile(r"Kira Vorlage|Lasse Attrappe|Modellmann|Schablone|Kulisse|Szenario$|Brachfeld|Musterfeld|Beispiel\b|Übungsberg|Sandmark|Demowski|Platzhalter|Scheinbar|Fantasius|Erfunden|Fernbach|Tannreich|Morgental|Testmann|Probst|Versuch|Entwurf\b|Skizze|Musterstadt|Testdorf|Probeheim|Modellingen|Übungstal|Beispielhausen|XX-UE|Projekt Übung|p-rolle|Kompass|Vorschau$")
GEN=re.compile(r"^(Baustelle fällt aus|Personal fällt aus|Büro fehlt|Was wäre wenn\? — im Planungsassistenten|Abwesenheit ungeklärt|Schichttausch wartet auf Entscheidung|Schicht nicht bestätigt|LV-Budget fast ausgeschöpft.*|Bestand unter Mindestmenge.*|Pflicht nicht gedeckt.*|Fahrzeug benötigt|Neue Abweichung — bewerten|Leistungsnachweis eingegangen|Leistungsnachweise je KW|Auftrag & Machbarkeit|Mängel & Maßnahmen|kette|radar|erfahrung|kompass|Lektionen|Personen|nicht gelesen|LÄUFT DEMNÄCHST AB|# offen|P-Rolle-.*|Warum\??|Öffnen|Später|Alles dazu|Dossier öffnen|Zur Lage|Lage öffnen|Aufgabe[rn]? ansehen|Alle zeigen.*|Einklappen.*|Weitere zeigen.*|Administrator|Geschäftsführung|Teamleiter|Verwaltung|Materialwirtschaft|Statistiker|Kraftstoff|Lohnbuchhaltung|LN-Management|Projektmanager|Unterkunft|Qualitätsmanagement|Einsatzleitung|Fahrgemeinschaft|Fuhrpark)$")
ST={"parti":"parti ou autre mot","fermé":"derrière un clic","autre onglet":"dans un autre onglet","autre page":"sur une autre page","descendu":"plus bas"}
R={"parti":0,"autre page":1,"fermé":2,"autre onglet":3,"descendu":4}
d=collections.OrderedDict()
seiten_je=collections.defaultdict(set)
for k,ort,s,a,t,y,f,x in z: seiten_je[re.sub(r'\d+([.,:]\d+)*','#',t)].add(k[2])
for k,ort,s,a,t,y,f,x in z:
    if a=="text" and f>=17: a="grand texte"
    if a in("text","case") : continue
    m=re.sub(r'\d+([.,:]\d+)*','#',t)
    if NAMEN.search(m) or GEN.match(m) or len(m)<3: continue
    if s=="autre page" and a=="bouton" and len(seiten_je[m])>6: continue
    if len(seiten_je[m])>9: continue
    n=MA if k[2].startswith("ma/") else fen.get(k[2],"Autres")
    e=d.setdefault((n,k[2],ort,m),{"s":s,"a":a,"t":m,"y":y,"x":x,"b":set(),"p":set()})
    if R[s]<R[e["s"]]: e.update(s=s,y=y,x=x)
    e["b"].add(k[1]); e["p"].add(k[0])
def gen_partout():
    c=collections.defaultdict(lambda:[set(),collections.Counter(),""])
    for k,ort,s,a,t,y,f,x in z:
        m=re.sub(r'\d+([.,:]\d+)*','#',t)
        if len(seiten_je[m])>9 and a in("bouton","titre","onglet") and not NAMEN.search(m): c[m][0].add(k[2]); c[m][1][s]+=1
    return sorted(c.items(),key=lambda q:-len(q[1][0]))
o=["# Ce qui a bougé sur chaque page : 22.12. contre aujourd'hui (RECETTE, 24.12.2026)","",
"**Comparé** : a638160e5ba avec les clés du 22.12. (08:16Z, page d'accueil = Lage), et **la réunion à blanc de toute la file, coord2/probe-reihe-0929 (86dd6ce37d6)** : h152 et tous les lots en attente, sauf h138 (écrans du bureau, 27031d035f8), 64b8b2af3c1 (Stammdaten au téléphone), le Zahlen-Cockpit et la paie. Clés de production, avec `stammdaten:wie_vorher_1224` allumée et `css:info_unten_1223`, `ma:platz_1223`, `ressourcen:platz_1223` éteintes. Petit monde inventé, 186 vues, 16 profils, 1440 et 390.","",
"@@TOTAL@@","",
"## Relu à la main : ce qui reste vraiment","",
"| Fenêtre | Page | Ce qui n'est pas comme le 22.12. | Largeur | Cause |","|---|---|---|---|---|",
"| S5 | Lage | L'ordre. « Fünf Fragen », Einsätze, Kennzahlen, Kette der Stunde et Quellen étaient tout en bas (18.800 px à 1440). Ils sont en haut (2.047 px). « Bilanz schließt den Kreis », « Regelkreis », « Was Stunden kostet » et « Deine Aufgaben » descendent d'autant : 793 → 5.317 px au bureau, 991 → 11.956 px au téléphone | 1440, 390 | 1ffcc6638ed (h123) |",
"| A5 | Lohn (automatisch) | L'assistant de contrôle prend 1.000 px de plus : le Lohn-Monat et ses boutons PDF, Excel, CSV, DATEV commencent à 2.135 px au lieu de 1.119 | 1440 | pas trouvée |",
"| A5 | Stundenlöhne | La table est devenue une carte par personne, chaque champ avec son nom. Rien n'est perdu, la forme a changé | 390 | 604eee9a897, sans clé |",
"| Z4, A4 | Material | Stock et planification en cartes au lieu de la table (Tag, Menge, Box, Status, Standort) | 390 | 5fa87d79443, sans clé |",
"| S2 | Unterkunft, Verträge & Zahlungen, Bedarf | Tables en cartes, l'en-tête des colonnes ne se voit plus (Nächte, Betten, Kosten, € pro Nacht, Plan, Ist, Abweichung) | 390 | probable : 02bcb80df83, sans clé |",
"| A4 | Fuhrpark, Fahrzeuge et Bedarf | La carte « Fahrer brauchen eine Entscheidung » est en haut ; le 22.12. elle était en bas. La liste des véhicules commence 920 px plus bas | 390 | 716ce5e535b (h128), voulu par A4 |",
"| S2 | Stammdaten, Planung nach Vertrag | L'en-tête des colonnes (Geringfügig, Teilzeit, Werkstudent, Vollzeit) ne se voit pas | 390 | à relire avec 64b8b2af3c1 |",
"| Z0 | Mein digitaler Zwilling | L'ancienne page est derrière un clic | 1440, 390 | ordre du Chef, laissé |","",
"## Les 64 « parti ou autre mot », un par un","",
"**Perdu ou caché : 1.**","",
"| Quoi | Où | Cause | Fenêtre |","|---|---|---|---|",
"| La carte « Heute zuerst » (la chose la plus pressée, « Offene Aufgaben: # », « Fehlende Leistungsnachweise », « Offene Kraftstoff-Anfragen », « Abwesenheiten, die ungeklärt sind ») | Lage, les 15 profils du bureau. « Dein Tag » la remplace, mais seulement derrière un clic | josan:zwilling_eins_1223 | S5 |","",
"**Par ordre du Chef** : « Deine Schritte nach Profil » avec « Profile zeigen » et « Abläufe zeigen » (ECRANS-S5.md) ; les onglets « Mein Zwilling » et « Planspiel » et le bouton « Zu Digitaler Zwilling » (cdc3c068865) ; « Planspiel · Ausnahmen » (« Leitwerk », 7920a623274).","",
"**Autre mot, la chose est là** : Einnahmen → Eingegangen ; Führerschein-Datenbank → Führerscheine ; Alle empfangenen Uploads löschen → Empfangene Uploads löschen ; App-Cache leeren → App neu laden ; Parameter bearbeiten → Werte ändern ; auszieht heute → zieht heute aus ; Rechnung fehlt → Rechnung zur Woche fehlt ; # erwartete LN sind überfällig → # Leistungsnachweise von # Baustellen fehlen ; bis gestern → bis jetzt ; Kosten je Baustelle / je Fahrzeug : « Prognose noch nicht möglich » ; l'exemple « Plane Hanau … » ; « Direkt an die Abteilung » → ce que fait chaque Abteilung ; la phrase « Standard: eine unvollständige Akte … » ; « Alles sauber zurück » → « Noch nicht alles zurück ».","",
"**Là, mais mon outil ne le voyait pas** : la STEUERUNG de la direction (Aufgaben ansehen, Ziele ansehen, Berichte lesen) se dessine quand on descend jusqu'à elle : vu sur trois pages, à 1440 et 390. Les Planungs-Fälle et « Als entschieden markieren » viennent après l'ouverture du Wochenplan, comme le 22.12.","",
"**Dépend des cas du moment, pas une perte prouvée** : les phrases de Josan (« Bald fehlt etwas … », « Ein Prüfer … », « Frist morgen … »), « Person tauschen » et « Ersatz einplanen » (toujours dans le code, selon la règle), « Ich bin da » (la personne est déjà notée vor Ort), « Einsatz entscheiden », « Berechne … ». « Fahrgemeinschaft: Ich komme? » ne se demande plus au conducteur, qui n'avait aucun bouton pour répondre (77d34f939b4).","",
"**Erreur de mon outil, corrigée** : une bande ouverte sur une page le restait sur la suivante. « Baustelle fällt aus », « Personal fällt aus » et les boutons de « Verbunden » paraissaient donc perdus. Ils étaient déjà derrière un clic le 22.12. Ils sont enlevés des deux nombres.","",
"**Outil** : `scripts/recette-c4-1223/inventar.mjs` (branche `c4/app-recette-1223`), puis `inventar-vergleich.py`. Il relève ce qui se voit page fermée, puis tout déplié, puis chaque onglet ouvert.","",
"**Menu** : Geschäftsführung et Administrator n'ont plus « Digitaler Zwilling » ni « Zwilling-Steuerung » (ordre du Chef ; accessibles dans Mein digitaler Zwilling) et ont « Leitwerk » en plus. Les 13 autres profils ne perdent rien. Tous ont « App installieren » en plus.","",
"**Page d'accueil** : les 15 profils du bureau s'ouvrent sur la Lage, par ordre du Chef. Le 22.12. au matin, 12 s'ouvraient ailleurs (`concept:v2_erstes_bild_1219`, à laisser éteinte).","",
"## Les liens d'un écran à l'autre (mesuré sur h108, 1440 ; pas encore à 390)","",
"| Quoi | Résultat | Fenêtre |","|---|---|---|",
"| 99 boutons comparés | 93 mènent au même écran ; le reste : le bouton ci-dessous et des « Öffnen » génériques | |",
"| « Tagesplan öffnen » sur la Lage, Teamleiter et Einsatzleitung | Menait au Wochenplan, mène à la Tagesübersicht (`josan:zwilling_eins_1223`, `tagTuer` dans Lage.jsx) | S5 |",
"| Plus sur la Lage de ces deux profils | « Jetzt öffnen », « Abläufe zeigen », « Ketten öffnen », « Alle Ziele öffnen » | S5 |",
"| Cloches | 65 destinations touchées dans la nouvelle version, toutes au bon écran. Pas touchées dans l'ancienne | |",
"| Recherche (Ctrl K) | Trouve plus qu'avant | |",
"| R39 : une Baustelle dans la recherche | S'ouvre sur sa semaine la plus ANCIENNE, pas l'actuelle (`baustellenIndex`, src/lib/globalSuche.js). Déjà ainsi le 22.12. Une plaque de véhicule n'est pas trouvée, comme avant | S1 |","",
"## Kunden, WhatsApp, Verlauf (RECETTE)","",
"- **Verlauf** : rien n'est parti. **WhatsApp** : rien, sauf « Telefon Chefin (WhatsApp-Berichte) » replié dans les Stammdaten au téléphone.",
"- **Kunden** : visible à 1440, replié à 390. Réparé par S2, 64b8b2af3c1, qui rouvre toutes les rubriques des Stammdaten ; pas encore revu par moi.","",
"## Deux défauts du bloc unique (`seite:ein_block_1224`, éteinte)","",
"- **R37** Material : « steht weiter unten », alors que c'est au-dessus.",
"- **R38** « Später » enlève « Dossier öffnen » et ne dit pas que c'est fait. RECETTE, lot à part.","",
"**Comment lire**",
"- « derrière un clic » : visible avant, maintenant dans une ligne fermée. « plus bas » : au moins 900 px plus bas (hauteur avant → aujourd'hui).",
"- « parti ou autre mot » : le mot exact n'est plus dans l'app. **À relire à la main** : souvent la phrase a seulement changé.",
"- « sur une autre page » : le même mot existe ailleurs ; ce n'est pas la preuve que c'est la même chose.",
"- Les nombres sont écrits #. Les noms du monde inventé et les mots répétés partout sont enlevés. Un élément qui dépend de l'heure peut manquer sans être cassé.",
"- Ce que le Chef a demandé lui-même (informations en bas, Leitwerk, Mein digitaler Zwilling) est dans la liste aussi : l'outil ne sait pas le trier.",""]
zc=collections.defaultdict(collections.Counter)
for (n,pg,ort,m),e in d.items(): zc[(n.split(" · ")[0],pg)][e["s"]]+=1
o+=["## Par où commencer : les pages les plus touchées","","| Fenêtre | Page | parti ou autre mot | derrière un clic | plus bas |","|---|---|---|---|---|"]
for (n,pg),c in sorted(zc.items(),key=lambda q:-(3*q[1]["parti"]+2*q[1]["fermé"]+q[1]["descendu"]))[:26]: o.append(f"| {n} | {pg} | {c['parti']} | {c['fermé']} | {c['descendu']} |")
o+=[""]
o+=["## Partout à la fois (plus de 9 pages)","","| Élément | Pages | Surtout |","|---|---|---|"]
for m,(p,c,_) in gen_partout()[:28]: o.append(f"| {m[:90].replace('|','/')} | {len(p)} | {ST[c.most_common(1)[0][0]]} |")
cnt=collections.Counter()
for n,_ in W+[("Autres",None)]:
    l=[(k,e) for k,e in d.items() if k[0]==n]
    if not l: continue
    o+=["",f"## {n}","","| Page | Élément | Sorte | Aujourd'hui | Largeur |","|---|---|---|---|---|"]
    l.sort(key=lambda q:(q[0][1],R[q[1]["s"]],q[1]["y"]))
    for k,e in l:
        cnt[e["s"]]+=1; x=f" ({e['x']})" if e["x"] and e["s"] in("descendu","autre page","autre onglet") else ""
        o.append(f"| {k[1]}{' › '+re.sub('[|]','/',k[2]) if k[2] else ''} | {e['t'][:110].replace('|','/')} | {e['a']} | {ST[e['s']]}{x} | {', '.join(map(str,sorted(e['b'])))} |")
print(cnt,len(o)); tot=sum(cnt.values()); alt=json.load(open(S+'alt.json')) if len(sys.argv)<3 else None; json.dump(dict(cnt),open(S+(sys.argv[2] if len(sys.argv)>2 else 'neu.json'),'w'))
if alt:
  o[o.index('@@TOTAL@@')]='\n'.join(['| | h108, ce matin | Avec toute la file |','|---|---|---|']+[f'| {ST[s]} | {alt.get(s,0)} | {cnt[s]} |' for s in ST]+[f'| **Total** | **{sum(alt.values())}** | **{tot}** |'])
open(S+'ECRANS-RECETTE.md','w').write("\n".join(o)+"\n")
