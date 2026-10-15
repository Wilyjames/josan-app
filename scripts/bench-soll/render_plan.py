"""Render the human-readable Soll; no application execution."""
from __future__ import annotations
import json
import re
import unicodedata
from html import escape
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"output/josan-banc-5-ma"
C=json.loads((OUT/"02-SOLL-144-ETAPES.json").read_text(encoding="utf-8"))
F=json.loads((OUT/"03-FIXTURE-5-MA.json").read_text(encoding="utf-8"))
BLUE=colors.HexColor("#173d56")
TEAL=colors.HexColor("#087f88")
INK=colors.HexColor("#1c2d38")
MUTED=colors.HexColor("#526576")
PALE=colors.HexColor("#eef5f8")
AMBER=colors.HexColor("#fff3dc")
LINE=colors.HexColor("#d9e3e9")
WIDTH=A4[0]-84

pdfmetrics.registerFont(TTFont("ArialBench",r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("ArialBench-Bold",r"C:\Windows\Fonts\arialbd.ttf"))
pdfmetrics.registerFont(TTFont("ArialBench-Italic",r"C:\Windows\Fonts\ariali.ttf"))
pdfmetrics.registerFontFamily("ArialBench",normal="ArialBench",bold="ArialBench-Bold",italic="ArialBench-Italic",boldItalic="ArialBench-Bold")

ST={
 "title":ParagraphStyle("title",fontName="ArialBench-Bold",fontSize=31,leading=36,textColor=BLUE,spaceAfter=19),
 "subtitle":ParagraphStyle("subtitle",fontName="ArialBench",fontSize=15,leading=21,textColor=TEAL,spaceAfter=18),
 "h1":ParagraphStyle("h1",fontName="ArialBench-Bold",fontSize=18,leading=23,textColor=BLUE,spaceAfter=12,keepWithNext=True),
 "h2":ParagraphStyle("h2",fontName="ArialBench-Bold",fontSize=12,leading=16,textColor=BLUE,spaceBefore=10,spaceAfter=6,keepWithNext=True),
 "h3":ParagraphStyle("h3",fontName="ArialBench-Bold",fontSize=9.4,leading=12.6,textColor=TEAL,spaceBefore=7,spaceAfter=3,keepWithNext=True),
 "body":ParagraphStyle("body",fontName="ArialBench",fontSize=9.2,leading=12.5,textColor=INK,spaceAfter=6),
 "small":ParagraphStyle("small",fontName="ArialBench",fontSize=8,leading=10.5,textColor=MUTED,spaceAfter=4),
 "source":ParagraphStyle("source",fontName="ArialBench",fontSize=8.4,leading=11.2,textColor=INK,spaceAfter=5),
 "cell":ParagraphStyle("cell",fontName="ArialBench",fontSize=8.2,leading=10.8,textColor=INK),
 "headcell":ParagraphStyle("headcell",fontName="ArialBench-Bold",fontSize=8,leading=10.6,textColor=colors.white),
 "case":ParagraphStyle("case",fontName="ArialBench-Bold",fontSize=14,leading=18,textColor=BLUE,spaceAfter=6,keepWithNext=True),
 "bullet":ParagraphStyle("bullet",fontName="ArialBench",fontSize=8.8,leading=11.8,textColor=INK,leftIndent=9,firstLineIndent=-9,spaceAfter=3),
}
STORY=[]
PAGE_MAP={}

def clean(s):
    if isinstance(s,(dict,list)): s=json.dumps(s,ensure_ascii=False)
    s=unicodedata.normalize("NFKC",str(s))
    s=re.sub("[\u2010\u2011\u2012\u2013\u2014\u2212]","-",s)
    return s.replace("\u00a0"," ").replace("\u202f"," ")

def p(s,style="body",markup=False):
    return Paragraph(clean(s) if markup else escape(clean(s)).replace("\n","<br/>"),ST[style])

def put(s,style="body",markup=False):
    STORY.append(p(s,style,markup))

def h(s):
    put(s,"h1")

def label(s):
    put(s,"h3")

def bullets(items):
    for item in items:
        put("- "+clean(item),"bullet")

def page():
    STORY.append(PageBreak())

def box(text,background=PALE):
    t=Table([[p(text,"body")]],colWidths=[WIDTH],hAlign="LEFT")
    t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),background),("BOX",(0,0),(-1,-1),0.6,LINE),
        ("LEFTPADDING",(0,0),(-1,-1),10),("RIGHTPADDING",(0,0),(-1,-1),10),("TOPPADDING",(0,0),(-1,-1),8),("BOTTOMPADDING",(0,0),(-1,-1),5)]))
    STORY.append(t)
    STORY.append(Spacer(1,8))

def table(headers,rows,widths=None,padding=6):
    data=[[p(x,"headcell") for x in headers]]+[[p(x,"cell") for x in row] for row in rows]
    t=Table(data,colWidths=widths,repeatRows=1,hAlign="LEFT")
    commands=[("BACKGROUND",(0,0),(-1,0),BLUE),("VALIGN",(0,0),(-1,-1),"TOP"),
        ("LEFTPADDING",(0,0),(-1,-1),padding),("RIGHTPADDING",(0,0),(-1,-1),padding),
        ("TOPPADDING",(0,0),(-1,-1),padding),("BOTTOMPADDING",(0,0),(-1,-1),padding),
        ("LINEBELOW",(0,0),(-1,0),0.6,BLUE),("LINEBELOW",(0,1),(-1,-1),0.3,LINE)]
    for i in range(1,len(data)):
        if i%2==0: commands.append(("BACKGROUND",(0,i),(-1,i),PALE))
    t.setStyle(TableStyle(commands))
    STORY.append(t)
    STORY.append(Spacer(1,8))

def money(cents):
    return f"{cents/100:,.2f}".replace(","," ").replace(".",",")+" EUR"

def numbered(title,items):
    label(title)
    for i,item in enumerate(items,1):
        put(str(i)+". "+clean(item),"bullet")

def header_footer(canvas,doc):
    canvas.saveState()
    canvas.setStrokeColor(LINE)
    canvas.line(42,A4[1]-39,A4[0]-42,A4[1]-39)
    canvas.setFont("ArialBench-Bold",8)
    canvas.setFillColor(BLUE)
    canvas.drawString(42,A4[1]-29,"JOSAN  /  BANC DE RECETTE  /  5 MITARBEITER")
    canvas.setFont("ArialBench",7.5)
    canvas.setFillColor(MUTED)
    canvas.drawRightString(A4[0]-42,A4[1]-29,"SOLL 1.0 - 21.10.2026")
    canvas.line(42,34,A4[0]-42,34)
    canvas.setFont("ArialBench",7.1)
    canvas.drawString(42,22,"Referentiel de test. IST non execute. Les choix chiffres sont des donnees d'exercice.")
    canvas.drawRightString(A4[0]-42,22,str(doc.page))
    canvas.restoreState()

class PlanDoc(SimpleDocTemplate):
    def afterFlowable(self,flowable):
        if isinstance(flowable,Paragraph):
            text=flowable.getPlainText()
            match=re.match(r"^(S\d{3})\s",text)
            if match and flowable.style.name=="case":
                PAGE_MAP[match.group(1)]=self.page

put("SOLL de référence\nSimulation complète de l'entreprise","title")
put("144 étapes. 29 chapitres.\nCinq salariés, trois chantiers, chaque Abteilung.","subtitle")
box("STATUT : CONTRAT PRÉPARÉ - AUCUN IST APPLICATIF MESURÉ",AMBER)
put("Le document transforme la simulation remise par Wilfrid en conditions de recette vérifiables. Il fixe les données d'exercice, conserve chacune des actions et distinctions du PDF, décrit les résultats attendus et demande les preuves qui permettront à Bug Hunter de mesurer l'écart puis de corriger.")
table(["Population","Parcours","Contrôles prévus"],[
 ["5 fiches MA : M01 à M05","A nominal ; B imprévus ; C évolution","16 profils x 5 salariés = 80 contrôles de périmètre"],
 ["15 profils bureau, comptes distincts des fiches MA","144 situations source, sans trou ni doublon",str(C["counts"]["step_execution_instances"])+" instances d'étape planifiées"],
 ["Sakra = fonction terrain","Chiffres choisis pour le banc, pas extraits du PDF",str(C["counts"]["expected_assertions"])+" assertions ; 20 contrôles transversaux ; "+str(C["counts"]["numeric_oracles"])+" oracles chiffrés"],
], [135,174,WIDTH-309])
put("Source : Simulation de l'entreprise dans JOSAN - Trois chantiers du début à la fin. Édition du 19 octobre 2026, 39 pages. Le PDF source est joint au paquet sous 00-SOURCE-SIMULATION.pdf.","small")
put("Empreinte SHA256 de la source : "+C["source_sha256"],"small")
put("Budget de la campagne d'agent : 300 EUR maximum, sans réserve fixe. Préparer ce Soll n'a lancé ni campagne API Claude, ni tests de Josan, ni déploiement.","small")
page()

h("1. Comment utiliser ce référentiel")
numbered("Ordre de travail",[
 "Charger 02-SOLL-144-ETAPES.json et 03-FIXTURE-5-MA.json avec le prompt 04-AGENT-BUG-HUNTER.txt. Le JSON est le contrat structuré ; ce PDF en est la lecture humaine.",
 "Identifier le dépôt et la bonne référence courante. Le nom v2-socle local ne garantit pas la bonne version. Enregistrer SHA, build, environnement, paramètres et comptes réels de test.",
 "Résoudre les prérequis de la fixture sans inventer les valeurs manquantes : modèles approuvés, droits, codes, documents, règles de paie et périmètres. Geler cette configuration avant de lire l'Ist.",
 "Jouer les étapes dans l'ordre, avec les retours vers un métier déjà rencontré. Pour chaque étape, conserver l'état avant, faire les gestes, relire l'état après et faire reprendre le bon objet par le collègue suivant.",
 "Décliner les cas personnels sur les cinq MA ; tester le refus si le MA n'est pas éligible. Une opération collective n'est exécutée qu'une fois pour son objet partagé.",
 "Remplir un fichier d'observations distinct du Soll. Aucun résultat manquant, bloqué ou non mesuré ne devient PASS. Faire contre-vérifier les bugs, corriger et rejouer.",
 "Contrôler Gate Sweep et conditions de livraison. La publication autonome ne remplace pas la preuve métier et ne rend pas une campagne partielle complète."
])
box("Le PDF source est un déroulement à jouer, pas un procès-verbal. Les repères de code et empreintes qu'il cite sont historiques : ils doivent être retrouvés sur la cible du lancement. Aucun titre « vérifié » ne remplace une observation actuelle.")
label("Ce qui est fixé et ce qui reste à vérifier")
bullets([
 "Source humaine : les 144 situations, leurs entrées et toutes les limites « À distinguer » sont conservées sans suppression dans chaque fiche et dans le JSON.",
 "Choix de banc : cinq identités fictives, dates résolues, quantités, prix, taux, montants et conventions de comparaison sont explicitement ajoutés. Ils ne décrivent pas les règles actuelles de l'entreprise.",
 "Précondition d'exécution : un modèle, droit ou paramètre non encore résolu bloque ses assertions dépendantes. Il n'autorise pas à choisir l'attente depuis le résultat du code.",
 "Conflit métier : remonter SOLL À TRANCHER avec les sources en conflit. Les lectures et tests indépendants peuvent continuer."
])
page()

h("2. Les cinq salariés et leurs sessions")
table(["ID / personne / langue","Affectation FIN","Grundlohn + Zusatz","Autres faits de la base"],[
 [p0["id"]+" - "+p0["name"]+"\n"+p0["language"],p0["site"]+" / "+p0["function"],money(p0["grundlohn_cents"])+" + "+money(p0["function_bonus_cents"])+" / h",
   "UP : 4 h au Grundlohn" if p0["id"]=="M03" else "Büro : 4 h à 20 EUR/h, central" if p0["id"]=="M05" else "8 h nettes de chantier"]
 for p0 in F["employees"]],[145,95,137,WIDTH-377])
put("Les comptes USER-M01 à USER-M05 sont rattachés aux cinq fiches correspondantes. Les profils OFF-* du bureau servent à jouer les métiers ; ils ne créent pas quinze autres salariés. La saisie personnelle se fait depuis la session du MA réel de l'exercice.")
label("Fonctions et responsabilité terrain")
bullets([
 "M01 et M03 exercent 150 SA ; M05 exerce aussi 150 SA sur C. M02 et M04 restent 100 SI sur leurs missions de référence.",
 "S079 : positifs Sakra pour M01/A, M03/B et M05/C ; contre-épreuve de refus pour M02 et M04. Aucun rôle ajouté pour faire passer l'essai.",
 "S089 : M03 est responsable LN de B ; les quatre autres MA sont des contre-épreuves d'accès hors responsabilité. Être Sakra ailleurs ne donne pas la responsabilité de B.",
 "La combinaison supplémentaire de C doit exister dans le catalogue approuvé. Son code et sa règle de rémunération sont gelés séparément ; aucune étiquette libre ni double rémunération inventée.",
 "Langues MA : allemand, français, turc, polonais, roumain. Ajouter la langue de bureau anglaise si elle est configurée pour couvrir les six langues du produit."
])
label("Données personnelles d'exercice")
put("Les noms, adresses et documents sont fictifs. Les adresses courriel utilisent .invalid. Les numéros de forme E.164 ne sont jamais appelés : les fournisseurs de communication sont interceptés. Aucune donnée personnelle réelle, clé ou jeton n'entre dans les captures ou les prompts d'agents.")
page()

h("3. Calendrier et états de départ")
table(["Branche / période","Valeur résolue au lancement de ce plan","Règle de contrôle"],[
 ["T0 / DAY0",F["calendar"]["T0"],"Check-in et vue Sakra sur le jour réel ; si la fenêtre manque, BLOQUÉ_CALENDRIER."],
 ["FIN / BASE",F["calendar"]["financial_week_monday"]+" au "+F["calendar"]["financial_week_friday"],"Premier lundi-vendredi du mois suivant. Pas d'heures déjà confirmées ou validées par le simple semis."],
 ["B / congé",F["calendar"]["leave_B_M03"],"Mission INC-B-LEAVE : M03 absent, M01 remplace, M04 reste ; moyens relus."],
 ["B / maladie",F["calendar"]["sickness_B_M04"],"Mission INC-B-SICK : M04 absent, M02 remplace, M03 reste conducteur."],
 ["Clôture FIN",F["calendar"]["monthly_close_available_from"],"Ne pas provoquer cette échéance par changement d'horloge."],
 ["HIST-CLOSE",F["calendar"]["historical_closure_variant_month"],"Alternative isolée sur un mois déjà terminé ; faits fictifs propres à cette période et rôles habilités. Ce n'est pas la clôture de FIN."],
],[98,157,WIDTH-255])
put("Les dates sont des paramètres de lancement. Un nouveau jour de lancement résout les mêmes formules dans une nouvelle fixture versionnée. Il ne déplace pas l'horloge de l'app et ne réécrit aucune preuve déjà recueillie.")
label("Checkpoints qui ne s'additionnent pas")
bullets([x["id"]+" : "+x["description"] for x in F["checkpoints"]])
label("Règle des variantes")
put("Congé révoqué, reçu insuffisant, taux modifié, avance, annulation et essais destructifs se jouent sur des branches/checkpoints identifiés. Après la variante, restaurer seulement son état ou ses objets. Ne jamais ajouter ces essais aux totaux BASE. Les retours d'une porte compensent ses propres effets : révoquer un congé ne rétablit pas automatiquement le planning.")
page()

h("3 bis. Moyens et pièces de l'exercice")
table(["Véhicule / capacité","Période affectée","Conducteur / passagers","Trajet FIN"],[
 [v["id"]+" / "+str(v["seats"])+" places",v["assignment_from"]+" au "+v["assignment_until"],v["driver"]+" / "+(", ".join(v["passengers"]) or "aucun"),
  "07:00 - 17:30 ; date du chantier "+v["id"][-1]]
 for v in F["vehicles"]],[104,130,145,WIDTH-379])
put("Les permis et le protocole sont des prérequis distincts de l'affectation. Les périodes du tableau sont des jours de validité ; tester la mission/trajet à sa date. Les adresses sont fictives : les distances du banc viennent d'un fournisseur contrôlé.")
table(["Logement / capacité","Entrée / sortie exclusive","Personnes / nuits","Coût"],[
 [x["id"]+" / "+str(x["capacity"]),x["check_in"]+" / "+x["check_out"],", ".join(x["employees"])+" / "+str(x["nights"])+" nuit(s)",money(x["cost_cents"])]
 for x in F["housing"]],[95,156,151,WIDTH-402])
put("Prix par personne et par nuit : A 30 EUR ; B 20 EUR ; C 40 EUR. Une sortie le jour de l'entrée du séjour suivant ne crée pas une nuit supplémentaire. Pour tout chevauchement, relire capacité et bornes avant de valider.")
table(["Carburant","Entrée contrôlée","Vorschlag","Libéré / versé / reçu","Solde"],[
 [x["id"],str(x["km_roundtrip"])+" km ; "+str(x["consumption_l_100km"])+" L/100 ; 1,75 EUR/L",
  money(x["proposal_cents"]),money(x["released_cents"])+" chacun",money(x["balance_delta_cents"])]
 for x in F["fuel_baseline"]],[83,155,80,117,WIDTH-435])
put("Le montant libéré est une décision distincte de l'estimation. Les trois reçus de base correspondent aux versements consignés. La variante 30/27 teste une dette de 3 EUR séparément ; elle n'est pas ajoutée au ledger BASE.")
label("Pièces à préparer")
put("; ".join(F["required_documents"]))
put("Chaque qualification DOC-M0x-Q est affectée au bon MA, valable à la date de mission et marquée EXERCICE. L'état geprüft est un acte à effectuer, pas une coche semée. La variante échue et les états unklar/ungültig utilisent des versions/objets isolés.")
page()

h("4. Résultats de paie attendus")
put("Convention du banc : montants bruts de simulation et minutes exactes, suppléments/VMA hors base à zéro dans le monde d'exercice. Charges patronales, fiscalité, TVA et net fiscal ne sont pas modélisés. Ne pas déclarer leur montant légal nul. Une vue avec un autre périmètre doit être rapprochée, pas forcée à afficher ces totaux.")
table(["Salarié","Mission FIN","UP","Büro central","Brut BASE","Minutes payées"],[
 ["M01",money(17600),"-","-",money(17600),"480"],
 ["M02",money(15200),"-","-",money(15200),"480"],
 ["M03",money(16800),money(7600),"-",money(24400),"720"],
 ["M04",money(14400),"-","-",money(14400),"480"],
 ["M05",money(18400),"-",money(8000),money(26400),"720"],
 ["TOTAL",money(82400),money(7600),money(8000),money(98000),"2 880 = 48 h"],
],[65,91,73,88,93,WIDTH-410])
label("Formules indépendantes")
bullets([
 "Chaque mission : 08:00-16:30 - 30 minutes = 480 minutes = 8 h nettes.",
 "M01 : 8 x (20 + 2) = 176 EUR ; M02 : 8 x (18 + 1) = 152 EUR.",
 "M03 : mission 8 x (19 + 2) = 168 EUR ; UP 4 x 19 = 76 EUR ; total 244 EUR.",
 "M04 : 8 x (17 + 1) = 144 EUR ; M05 : 8 x (20 + 3) = 184 EUR ; Büro 4 x 20 = 80 EUR ; total 264 EUR.",
 "Les 4 h UP sont à reprendre/saisir et contrôler par les gestes prévus. L'inscription à Schulungen ne constitue pas une présence certifiée ou une Freigabe.",
 "Après extension C : M05 = 264 + 46 = 310 EUR ; brut total = 1 026 EUR ; temps payé = 3 000 minutes = 50 h."
])
box("SHIFT-GROSS est une ligne de mission. MONTH-GROSS est le total individuel du mois, UP et Büro compris. Les deux champs sont distincts dans les oracles pour éviter de comparer 168 EUR à la paie mensuelle M03 de 244 EUR.",AMBER)
page()

h("5. Résultat économique attendu")
table(["Périmètre BASE","Paie affectée","Autres coûts","Coût total","Recette","Résultat"],[
 [s["id"],money(s["wage_cents"]),money(sum(s["other_costs_cents"].values())),money(s["total_cost_cents"]),money(s["revenue_cents"]),money(s["result_cents"])] for s in F["sites"]
]+[["Chantiers",money(90000),money(60000),money(150000),money(184000),money(34000)],
 ["Entreprise + Büro",money(98000),money(60000),money(158000),money(184000),money(26000)]],
 [84,85,85,86,86,WIDTH-426])
label("Origines des autres coûts")
for s in F["sites"]:
    put(s["id"]+" : "+" ; ".join(k+" "+money(v) for k,v in s["other_costs_cents"].items())+".","body")
put("La formation B comporte deux faits différents : 100 EUR de frais de formation et 76 EUR de salaire UP. Les 80 EUR de Büro M05 sont centraux ; ils ne sont pas ajoutés une seconde fois dans A/B/C. Chaque facture garde une origine et n'est pas recopiée comme coût indépendant dans plusieurs modules.")
label("C après prestation et décision commerciale")
table(["Mesure","Attendu","Condition"],[
 ["Complément vendu",money(12000),"2 h x 60 EUR/h, accord et application au point commercial défini"],
 ["Coût supplémentaire",money(7600),"46 EUR de paie + 20 EUR matériel + 10 EUR carburant"],
 ["C final","Coût 410 EUR ; recette 600 EUR ; résultat 190 EUR","C de base 334/480/146 ; amélioration de 44 EUR"],
 ["Entreprise finale","Coût 1 656 EUR ; recette 1 960 EUR ; résultat 304 EUR","Même périmètre de simulation, après extension appliquée"],
],[115,166,WIDTH-281])
box("Ni candidat Nachtrag, ni proposition d'affectation, ni facture simplement rapprochée ne constituent automatiquement un paiement ou un accord externe. Les vues de coûts avec forfaits ou périmètres différents doivent montrer leur origine ; on ne leur impose pas l'égalité de totaux différents.")
page()

h("6. Variantes chiffrées à isoler")
for v in F["isolated_variants"]:
    label(v["id"]+" / "+", ".join(v["employees"]))
    put("Entrées : "+clean(v["input"]),"body")
    put("Soll : "+clean(v["expected"]),"body")
    if v.get("scope"): put(v["scope"],"small")
page()

h("7. Profils et contrôle des cinq personnes")
put("Pour chaque ligne, vérifier M01, M02, M03, M04 et M05. « Présent et autorisé », « absent car aucun fait ne concerne ce MA » et « accès refusé » sont trois observations distinctes. Les droits réels/surcharges sont gelés avant la mesure ; aucune lecture de bureau n'élargit les droits personnels.")
table(["Profil","Ce qui doit être vérifié","Chap. source"],[
 [d["label"],d["contract"],", ".join(map(str,d["chapters"]))] for d in C["departments"]
],[111,WIDTH-164,53])
put("80 cellules de contrôle sont prévues. Elles ne créent pas 80 salariés. Une preuve commune peut soutenir plusieurs lectures uniquement si l'identité, le rôle, la période et l'objet de chaque cellule restent vérifiables.","small")
page()

h("7 bis. Préconditions communes des fiches")
put("Les codes courts employés dans les fiches renvoient à ces exigences complètes. Ils doivent être résolus avant l'action ; ils ne sont pas des résultats déjà acquis.")
table(["Code","Condition à établir"],[[key,value] for key,value in C["precondition_dictionary"].items()],[87,WIDTH-87])
box("Un rôle ou un paramètre non résolu bloque seulement ses assertions dépendantes. Le responsable conserve le motif exact ; il n'invente pas une donnée et ne prend pas le résultat de l'app pour définir l'attente.")
label("Composition des taux")
put(F["payment_parameters"]["function_bonus_sources"])
put("M05 conserve son Grundlohn de 20 EUR pour ses heures Büro. Le supplément individuel de 3 EUR ne se propage ni à M01 ni à M03, qui gardent le supplément global de 2 EUR ; les taux finaux restent 22/19/21/18/23 EUR pour les cinq missions FIN.")
page()

h("8. Index des 29 chapitres")
put("Chaque fiche suivante conserve l'action et la distinction exactes du scénario source. Les titres S001 à S144 se retrouvent par recherche dans le PDF ou par ID dans le contrat JSON.","small")
table(["Chap.","Sujet","Étapes","Pages source"],[
 [str(ch["chapter"]),ch["title"],f'S{ch["first_step"]:03d} à S{ch["last_step"]:03d}',str(ch["first_page"])+"-"+str(ch["last_page"])]
 for ch in C["source_inventory"]["chapters"]],[34,WIDTH-171,88,49],padding=4)

for case in C["steps"]:
    page()
    put(f'Chapitre {case["chapter"]} / {case["chapter_title"]}',"small")
    put(case["id"]+"  "+case["title"],"case")
    put("SOURCE p. "+str(case["source"]["pdf_page"])+" | "+case["scope"]+" | "+str(len(case["instances"]))+" instance(s) prévue(s) | IST : NON EXÉCUTÉ","small")
    label("Entrée et acteurs")
    put(case["source"]["entry_exact"],"source")
    put("Population : M01..M05. "+case["instance_policy"],"small")
    if any(i["expected_actor_mode"]=="DENY" for i in case["instances"]):
        put("Contexte des droits : "+" ; ".join(dict.fromkeys(i["eligibility_note"] for i in case["instances"])),"small")
        table(["Salariés","Mode attendu"],[
            [", ".join(i["subject"] for i in case["instances"] if i["expected_actor_mode"]==mode),mode]
            for mode in ("ALLOW","DENY") if any(i["expected_actor_mode"]==mode for i in case["instances"])
        ],[240,WIDTH-240],padding=4)
    label("État avant / prérequis")
    bullets(case["preconditions"])
    if case["fixture_refs"]:
        put("Données : "+" ; ".join(clean(x) for x in case["fixture_refs"]),"small")
    if case.get("proposed_inputs"):
        put("Paramètres de jeu à résoudre : "+clean(case["proposed_inputs"]),"small")
    label("Gestes à jouer - source intégrale")
    put(case["source"]["action_exact"],"source")
    label("SOLL positif - état après")
    for a in case["assertions"]:
        if a["kind"]=="positive_outcome": put(a["id"]+" - "+clean(a["description"]),"bullet")
    label("Refus et non-effets attendus")
    for a in case["assertions"]:
        if a["kind"]!="positive_outcome": put(a["id"]+" - "+clean(a["description"]),"bullet")
    label("À distinguer - source intégrale")
    put(case["source"]["distinction_exact"],"source")
    if case["lifecycle"]: put("Cycle : "+" > ".join(clean(x) for x in case["lifecycle"]),"small")
    if case["side_effects"]: put("Effets croisés : "+" ; ".join(clean(x) for x in case["side_effects"]),"small")
    if case["time_constraints"]: put("Temps / limites : "+" ; ".join(clean(x) for x in case["time_constraints"]),"small")
    if case["external_dependencies"]: put("Frontières externes : "+" ; ".join(clean(x) for x in case["external_dependencies"]),"small")
    if case["measurement_refs"]:
        put("Oracles associés : "+", ".join(case["measurement_refs"])+". Mesurer au checkpoint complet indiqué, sans exiger le total final avant saisie de ses faits.","small")
    label("Preuves et clôture du cas")
    bullets(case["evidence"])
    put("Conserver objet/MA/rôle/période, état avant/après, motif/version et relecture persistante. Remplir l'Ist séparément. "+case["pass_rule"]+".","small")
    put("Variante : "+case["restore_rule"],"small")

page()
h("Annexe A. Contrôles transversaux")
put("Ces vingt contrôles complètent les 144 situations. Pour les onze gardes, tester chaque porte concernée à son niveau réel et conserver les cas sans objet justifiés. Une ligne textuelle verte ne prouve pas à elle seule le comportement.")
for x in C["crosscuts"]:
    label(x["id"]+" / "+x["title"])
    put(x["expected"])
box("Gate Sweep de livraison : bancs ciblés verts + CLI --rot sans filtre à code 0 et aucun rouge + registre régénéré à summe.rot = 0. Préserver les anciens verts, les critères et la visibilité des portes. Jamais de JSON vert écrit à la main.")
page()

h("Annexe B. Tous les oracles chiffrés")
put("Tolérance 0 sur les centimes/minutes/unités de ce jeu. Les valeurs attendues n'ont pas été obtenues en appelant les moteurs de Josan. Les vues ne sont comparées qu'après identification du champ, de la personne, du checkpoint et du périmètre.")
table(["ID / checkpoint","Soll","Calcul et champ"],[
 [g["id"]+"\n"+g["checkpoint"],money(g["expected"]) if g["unit"]=="centimes EUR" else str(g["expected"])+" "+g["unit"],g["formula"]]
 for g in C["numeric_oracles"]],[151,94,WIDTH-245])
page()

h("Annexe C. Les écrans de la source")
put("68 lignes de bureau, 67 noms uniques. Les deux Bestätigungen ne sont pas fusionnés : porte opérationnelle Einsatzleitung et lecture du dossier personnel Verwaltung. La présence dans cet inventaire n'est pas une preuve de rendu ni de droit.")
table(["Écran","Chap.","Étapes","p. source"],[
 [m["screen"],str(m["chapter"]),str(m["first_step"])+"-"+str(m["last_step"]),str(m["page"])] for m in C["source_inventory"]["menu_inventory"]
],[WIDTH-140,37,65,38])
label("Espaces Mitarbeiter et sous-parcours")
put("Espaces : "+", ".join(C["source_inventory"]["employee_top_level_screens"]["screens"]))
put("Anträge et passages mentionnés : "+", ".join(C["source_inventory"]["employee_top_level_screens"]["requests_mentions"]))
page()

h("Annexe D. Distinctions à préserver")
for d in C["source_inventory"]["rectified_workflow_distinctions"]:
    label(d["id"]+" / source p. "+", ".join(map(str,d["pages"])))
    put(d["rule"])
page()

h("Annexe E. Temps et frontières externes")
for title,key in [("Délais et jour réel","timing_dependencies"),("Ce qui ne peut pas être déduit d'un clic","external_or_unobservable_facts")]:
    put(title,"h2")
    for d in C["source_inventory"][key]:
        rule=d.get("rule") or d.get("description") or clean(d)
        put(d.get("id","")+" - "+rule)
page()

h("Annexe F. Paramètres et décisions à geler")
put("Le scénario laisse ces points ouverts. Le présent jeu en résout les valeurs de démonstration quand elles sont précisées dans la fixture. Un autre paramètre est relevé dans les réglages acceptés puis gelé avant mesure ; une vraie contradiction métier reste SOLL À TRANCHER.")
for d in C["source_inventory"]["decisions_and_fixture_parameters_left_open"]:
    label(d["id"]+" / source p. "+", ".join(map(str,d["pages"])))
    put(d["rule"])
put("Prérequis opérationnels à résoudre","h2")
for d in C["runtime_preconditions_to_resolve"]:
    label(d["id"])
    put(d["expected"])
page()

h("Annexe G. Repères de code du document")
put("Les pages 37-39 du PDF citent des fichiers et un build historiques. Les références suivantes sont des pistes de localisation, pas une garantie que ces lignes existent encore ou qu'elles prouvent un parcours. Retrouver les symboles sur le SHA réel et noter toute divergence.")
refs=C["appendix_code_references"]
for ref in refs:
    if isinstance(ref,str):
        put(ref,"small")
    elif isinstance(ref,dict):
        title=str(ref.get("chapter",ref.get("chapter_number","")))+" "+str(ref.get("title",ref.get("chapter_title","")))
        label(title.strip() or "Repère")
        put(clean(ref),"small")
page()

h("Annexe H. Exécution de Bug Hunter")
numbered("Règle de preuve et correction",[
 "Lire le Soll du lot et ses sources. Relever l'Ist en exécutant le vrai code. Un test d'oracle ne remplace pas l'essai de l'application.",
 "Un second agent reproduit le candidat. Conserver le rouge avant correction, le correctif minimal et le vert après ; rejouer les consommateurs affectés.",
 "Aucune assertion, garde, attente ou fixture n'est affaiblie pour obtenir du vert. Les confirmations statiques restent séparées des bugs démontrés.",
 "Exécuter les onze contrôles applicables du Gate Sweep, puis le contrôle global. Aucune nouvelle porte invisible ni perte d'un ancien vert.",
 "Après validations, seul l'intégrateur peut publier staging, vérifier le build et les parcours, puis publier le même dist en production après la garde complète. Préparer le retour arrière des deux mondes.",
 "Budget de 300 EUR maximum, sans réserve fixe ; suivi réel/estimé explicite et solde disponible vérifié. En cas de limite : état sauvegardé et audit déclaré PARTIEL, jamais un 100 % inventé."
])
label("États et niveaux de preuve")
put("États : "+", ".join(C["lifecycle_statuses"]))
put("Niveaux : "+", ".join(C["evidence_levels"]))
put("Toutes les observations de départ sont NOT_RUN, Ist=null. La couverture de préparation (144 étapes documentées) n'est pas la couverture d'exécution. Chaque preuve contient le SHA, l'environnement, l'acteur, l'objet, la période, la commande/le geste et son résultat.")
label("Livrables du paquet")
bullets(["00 : PDF source","01 : présent Soll humain","02 : contrat des 144 étapes","03 : fixture des cinq MA","04 : prompt de l'agent",
    "05 : observations Ist initialisées, toutes non exécutées","06 : contrôle du référentiel, sans verdict applicatif",
    "07 : mode d'emploi","08 : vérificateur des observations et de leur complétude"])

doc=PlanDoc(str(OUT/"01-SOLL-JOSAN-5-MA-144-ETAPES.pdf"),pagesize=A4,rightMargin=42,leftMargin=42,topMargin=53,bottomMargin=46,
    title="JOSAN - Soll de recette - 5 Mitarbeiter - 144 étapes",author="Référentiel de simulation préparé pour Wilfrid",
    subject="Contrat de test indépendant ; aucun Ist applicatif mesuré")
doc.build(STORY,onFirstPage=header_footer,onLaterPages=header_footer)
(OUT/"plan-page-map.json").write_text(json.dumps(PAGE_MAP,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps({"pdf":str(OUT/"01-SOLL-JOSAN-5-MA-144-ETAPES.pdf"),"cases_paginated":len(PAGE_MAP)},ensure_ascii=False))
