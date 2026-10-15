"""Build the independent test contract, not application observations."""
from __future__ import annotations
import argparse
import calendar
import hashlib
import json
import shutil
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / "tmp/pdfs/josan-soll"
OUT = ROOT / "output/josan-banc-5-ma"
DOC = ROOT / "docs/AUTOPILOT/SIMULATION-5-MA-SOLL-2026-10-21"
SOURCE = Path(r"C:\Users\wilfr\Downloads\JOSAN_Simulation_entreprise_parcours_verifies.pdf")
IDS = ["M01", "M02", "M03", "M04", "M05"]
PROFILES = [
    ("master", "Administrator", "comptes, accès, réglages et diagnostics ; aucune substitution aux preuves des autres métiers"),
    ("chefin", "Geschäftsführung", "décisions de direction et résultat ; vérifier les cinq personnes dans le périmètre autorisé"),
    ("teamleiter", "Teamleiter", "coordination, tâches, objectifs et décisions permises"),
    ("einsatzleiter", "Einsatzleitung", "planning, réponses, réalisation et indisponibilités des cinq personnes"),
    ("verwaltung", "Verwaltung", "cinq fiches, documents, formation, congés, PSA et coûts"),
    ("lohn", "Lohnbuchhaltung", "cinq lignes de paie, conditions, heures, Büro, retenues, libération et exports"),
    ("projektmanager", "Projektmanager", "A/B/C, commande, tarifs client, faisabilité et Nachtrag"),
    ("statistiker", "Statistiker", "origines des coûts, affectations, résultats de A/B/C et coût central"),
    ("lnb", "LN-Management", "périodes et pièces des cinq personnes ; préparation, contrôle, signatures et rapprochement"),
    ("qm", "Qualitätsmanagement", "écarts, modèles, mesures et preuves ; aucune décision opérationnelle générale"),
    ("kraftstoff", "Kraftstoff", "demandes, paiements consignés, reçus, soldes et affectations par personne"),
    ("fuhrpark", "Fuhrpark", "permis, véhicule affecté, protocole et événements par personne"),
    ("material", "Materialwirtschaft", "sorties, réceptions, détentions et retours par personne"),
    ("unterkunft", "Unterkunft", "occupations, périodes, contrats et problèmes par personne"),
    ("fahrgemeinschaft", "Fahrgemeinschaft", "conducteurs/passagers, périodes et problèmes de transport"),
    ("mitarbeiter", "Mitarbeiter", "session personnelle, uniquement ses actes et son périmètre d'équipe autorisé"),
]
PRECONDITIONS = {
 "SAFE":"Monde d'exercice isolé, objets synthétiques identifiés, aucune mutation de production ni purge globale.",
 "ROLES":"Droits et surcharges gelés ; session du métier habituel et session personnelle du MA, sans substitution Administrator.",
 "IDENTITY":"Identifiants stables de campagne, A/B/C, cinq MA et objets ; même période et version après chaque passage de main.",
 "DOCS":"Pièces fictives lisibles, une illisible et une manquante ; catégorie, versions, originaux et empreintes connus.",
 "ECON":"Entrées, origine métier unique, répartition, état prévision/facture/versement et arrondis explicités avant mesure.",
 "PERIOD":"Périodes explicites par chantier/semaine/mois ; dates compatibles, sans modifier l'horloge.",
 "PERSIST":"Après écriture, recharger et relire depuis le compte du collègue suivant ; attente distincte de confirmation.",
 "CAPABILITY":"Commande réellement disponible avec ses prérequis ; sinon branche bloquée, sans inventer un bouton ou un objet parallèle.",
}

def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def eur(value):
    return int(Decimal(str(value)) * 100)

def make_fixture(run_date: date):
    next_month = date(run_date.year + (run_date.month == 12), run_date.month % 12 + 1, 1)
    monday = next_month + timedelta(days=(7 - next_month.weekday()) % 7)
    ds = lambda offset: (monday + timedelta(days=offset)).isoformat()
    people = [
        {"id":"M01","name":"Alice Muster","language":"de","grundlohn_cents":2000,"function":"150 SA","function_bonus_cents":200,"site":"A","driver":True,"functions":["150 SA","100 SI","250 BE"]},
        {"id":"M02","name":"Benoit Muster","language":"fr","grundlohn_cents":1800,"function":"100 SI","function_bonus_cents":100,"site":"A","driver":False,"functions":["100 SI"]},
        {"id":"M03","name":"Cem Muster","language":"tr","grundlohn_cents":1900,"function":"150 SA","function_bonus_cents":200,"site":"B","driver":True,"functions":["150 SA","100 SI","250 BE"]},
        {"id":"M04","name":"Daria Muster","language":"pl","grundlohn_cents":1700,"function":"100 SI","function_bonus_cents":100,"site":"B","driver":False,"functions":["100 SI"]},
        {"id":"M05","name":"Elena Beispiel","language":"ro","grundlohn_cents":2000,"function":"150 SA","function_bonus_cents":300,"site":"C","driver":True,"functions":["150 SA","250 BE","300 SAS","400 ATWS B"],"buero_rate_cents":2000},
    ]
    for p in people:
        p.update({"account_id":"USER-"+p["id"],"email":p["id"].lower()+"@josan-simulation.invalid","phone":"+491510000010"+p["id"][-1],
                  "address":"Exercice "+p["id"]+", Musterstadt (adresse fictive, aucune preuve de distance réelle)",
                  "contract":"contrat d'exercice à l'heure ; paramètres de paie explicitement gelés",
                  "initial_leave_days":10,"qualification_state_after_step_15":"documents typés requis valides pour la fonction et la date ; contrôle effectué"})
        p["function_bonus_mode"]="individual" if p["id"]=="M05" else "global"
    shifts = []
    for p in people:
        off = {"A":0,"B":1,"C":2}[p["site"]]
        shifts.append({"id":"FIN-"+p["site"]+"-"+p["id"],"employee":p["id"],"site":p["site"],"date":ds(off),
            "start":"08:00","end":"16:30","break_minutes":30,"net_minutes":480,
            "function":p["function"],"confirmation":"à obtenir dans la vraie session MA ; pas pré-cochée",
            "execution":"à constater","actual_minutes":"à saisir humainement : 480 dans le cas nominal",
            "settled_minutes":"à saisir puis contrôler : 480 dans le cas nominal",
            "expected_rate_cents":p["grundlohn_cents"]+p["function_bonus_cents"],
            "expected_gross_cents":8*(p["grundlohn_cents"]+p["function_bonus_cents"])})
    tuition = {"id":"TRAIN-M03","employee":"M03","site":"B","date":ds(3),"start":"08:00","end":"12:00",
        "net_minutes":240,"category":"UP","paid":True,"tuition_cost_cents":10000,
        "expected_wage_cents":7600,"rule":"4 h * 19 EUR de Grundlohn ; aucun Funktionszusatz",
        "payroll_hours_state":"4 h UP à saisir/reprendre et contrôler par le parcours de paie prévu ; l'inscription à la formation ne certifie pas la présence ni une validation salariale",
        "tuition_payment_state":"coût enregistré/état Bezahlt selon le formulaire ; aucun virement externe prouvé",
        "absence_effect":"M03 non disponible pendant ce créneau ; un certificat reste une pièce séparée"}
    office = {"id":"BUERO-M05","employee":"M05","date":ds(4),"start":"08:00","end":"12:00","net_minutes":240,
        "rate_cents":2000,"gross_cents":8000,"allocation":"CENTRAL","requires_review":True}
    categories = {
        "A":{"material":4000,"fuel":3000,"accommodation":6000,"vehicle":2000,"manual":1000},
        "B":{"material":2000,"fuel":2500,"accommodation":8000,"vehicle":3000,"training_tuition":10000,"psa_delivery":2000,"manual":1500},
        "C":{"material":3000,"fuel":3500,"accommodation":4000,"vehicle":2500,"manual":2000},
    }
    sites = [
        {"id":"A","ref":"SIM-A","title":"Musterstadt A - déroulement nominal","customer":"KUNDE-MUSTER","employees":["M01","M02"],"revenue_cents":72000,"sales_rates_cents":{"M01":5000,"M02":4000},"vehicle":"V-A","ln":"LNW digital de A"},
        {"id":"B","ref":"SIM-B","title":"Musterstadt B - imprévus","customer":"KUNDE-MUSTER","employees":["M03","M04"],"revenue_cents":64000,"sales_rates_cents":{"M03":4500,"M04":3500},"vehicle":"V-B","ln":"scan signé de B puis refus/correction"},
        {"id":"C","ref":"SIM-C","title":"Musterstadt C - évolution de commande","customer":"KUNDE-MUSTER","employees":["M05"],"revenue_cents":48000,"sales_rates_cents":{"M05":6000},"vehicle":"V-C","ln":"LNW de C avec contestation et version corrigée"},
    ]
    for s in sites:
        s["wage_cents"] = sum(x["expected_gross_cents"] for x in shifts if x["site"] == s["id"]) + (7600 if s["id"] == "B" else 0)
        s["other_costs_cents"] = categories[s["id"]]
        s["total_cost_cents"] = s["wage_cents"] + sum(categories[s["id"]].values())
        s["result_cents"] = s["revenue_cents"] - s["total_cost_cents"]
    fixture = {
        "schema":"josan-independent-fixture-v1","version":"1.0","origin":"CHOIX SYNTHÉTIQUES DU CONCEPTEUR DE BANC ; le PDF laisse les valeurs au choix",
        "run_date_berlin":run_date.isoformat(),"timezone":"Europe/Berlin","employee_count":5,"employee_ids":IDS,"employees":people,
        "office_profiles":[{"id":"OFF-"+code,"role":label,"employee_record_created":False} for code,label,_ in PROFILES if code!="mitarbeiter"],
        "identity_rule":"5 fiches MA seulement ; les comptes/profils bureau ne créent pas de salariés supplémentaires ; Sakra est une fonction terrain, client et Kontrolleur sont des intervenants",
        "calendar":{"T0":run_date.isoformat(),"financial_week_monday":ds(0),"financial_week_friday":ds(4),"financial_month":monday.strftime("%Y-%m"),
            "calendar_formula":"premier lundi du mois suivant le lancement, puis lundi-vendredi ; résoudre une fois, geler, ne pas modifier l'horloge",
            "current_day_track":"missions DAY-A/B/C le jour T0, créneau 08:00-16:30 ; si une fenêtre réelle est requise, attendre ou marquer BLOQUÉ_CALENDRIER",
            "current_day_isolation":"les missions DAY-* sont un checkpoint d'exercice séparé de FIN-* ; ne pas les additionner au contrôle financier",
            "absence_week_monday":ds(7),"leave_B_M03":ds(8),"sickness_B_M04":ds(9),
            "monthly_close_available_from":date(monday.year,monday.month,calendar.monthrange(monday.year,monday.month)[1]).isoformat(),
            "historical_closure_variant_month":(date(run_date.year,run_date.month,1)-timedelta(days=1)).strftime("%Y-%m"),
            "historical_closure_variant":"option d'exercice séparée HIST-CLOSE sur le mois déjà terminé, mêmes cinq identités et données instanciées dans cette période ; historiques et éventuelle confirmation rétroactive par les rôles autorisés. Ne pas appeler ce rejeu une clôture de FIN ni en mélanger les montants.",
            "no_clock_forgery":"rappels, AU, échéances et clôture réelle ne sont pas provoqués par changement d'horloge ; preuve moteur sur temps injecté éventuelle étiquetée UNITÉ, jamais navigateur réel"},
        "payment_parameters":{"currency":"EUR","net_hour_definition":"08:00-16:30 moins 30 minutes = 480 minutes",
            "supplements_for_base":0,"vma_for_base":0,"automatic_overtime_for_base":False,
            "economic_wage_basis":"brutto de simulation ; charges patronales, taxes, TVA et paie nette non modélisées, jamais supposées légalement nulles",
            "scope_rule":"comparer ce périmètre uniquement avec une vue configurée/filtrée équivalente ; sinon documenter un écart de périmètre, pas un bug",
            "training_paid_rule":"UP au Grundlohn, confirmé dans le contrat de jeu et les références métier ; vérifier les conditions avant saisie",
            "function_bonus_sources":"global 150 SA +2 EUR et 100 SI +1 EUR ; M05 surcharge individuelle150 SA +3 EUR ; aucun taux explicite de fonction ne doit masquer cette composition",
            "source_adapters_to_verify":"repères locaux lus sans exécution : rateFor/zusatzFuer dans src/lib/lohn.js ; Büro au Grundlohn via bueroLohnMonat. Retrouver sur la vraie cible, ne pas supposer les champs réseau.",
            "baseline_advance_and_withholding_cents":0,
            "not_a_business_policy_change":"ces valeurs sont semées uniquement dans un monde d'exercice isolé ; ne pas changer les règles de l'entreprise pour obtenir les totaux"},
        "financial_shifts":shifts,"training":tuition,"office":office,"sites":sites,
        "vehicles":[{"id":"V-A","type":"Auto","seats":5,"driver":"M01","passengers":["M02"],"license_valid":True,"assignment_from":ds(0),"assignment_until":ds(0),"consumption_l_100km":8},
            {"id":"V-B","type":"Bus","seats":9,"driver":"M03","passengers":["M04"],"license_valid":True,"assignment_from":ds(1),"assignment_until":ds(1),"consumption_l_100km":12},
            {"id":"V-C","type":"Auto","seats":5,"driver":"M05","passengers":[],"license_valid":True,"assignment_from":ds(2),"assignment_until":ds(3),"consumption_l_100km":8}],
        "housing":[{"id":"H-A","site":"A","capacity":2,"employees":["M01","M02"],"check_in":ds(0),"check_out":ds(1),"nights":1,"per_person_night_cents":3000,"cost_cents":6000},
            {"id":"H-B","site":"B","capacity":2,"employees":["M03","M04"],"check_in":ds(1),"check_out":ds(3),"nights":2,"per_person_night_cents":2000,"cost_cents":8000},
            {"id":"H-C","site":"C","capacity":1,"employees":["M05"],"check_in":ds(2),"check_out":ds(3),"nights":1,"per_person_night_cents":4000,"cost_cents":4000}],
        "fuel_baseline":[{"id":"FUEL-"+s,"site":s,"employee":ma,"date":ds({"A":0,"B":1,"C":2}[s]),"km_roundtrip":km,"consumption_l_100km":conso,
            "price_eur_per_l":"1.75","proposal_cents":proposal,"released_cents":amount,"payment_recorded_cents":amount,"receipt_cents":amount,"balance_delta_cents":0,
            "distance_source":"fournisseur contrôlé de banc ; aucune distance réelle déduite de Musterstadt","decision_note":"montant de jeu décidé explicitement, distinct du Vorschlag"} for s,ma,amount,km,conso,proposal in [("A","M01",3000,200,8,2800),("B","M03",2500,100,12,2100),("C","M05",3500,250,8,3500)]],
        "trips":[{"id":"TRIP-"+s,"site":s,"date":ds(day),"vehicle":"V-"+s,"driver":driver,"passengers":passengers,
            "departure":"07:00","return":"17:30","checkpoint":"BASE"} for s,day,driver,passengers in [("A",0,"M01",["M02"]),("B",1,"M03",["M04"]),("C",2,"M05",[])]],
        "day_shifts":[{"id":"DAY-"+p["site"]+"-"+p["id"],"site":p["site"],"employee":p["id"],"date":run_date.isoformat(),
            "start":"08:00","end":"16:30","function":p["function"],"checkpoint":"DAY0","sakra":p["id"] in ["M01","M03","M05"],
            "not_in_financial_ledger":True} for p in people],
        "incident_objects":[
            {"id":"INC-B-LEAVE","checkpoint":"VARIANTS","date":ds(8),"shift_id":"INC-B-LEAVE-SHIFT","site":"B","planned_employees":["M03","M04"],
                "absent":"M03","absence":"Urlaub accordé","replacement":"M01","function":"150 SA","vehicle":"V-B","trip_id":"INC-B-LEAVE-TRIP",
                "planned_driver":"M03","new_driver":"M01","passengers":["M04"],"housing_id":"INC-H-B-LEAVE","housing_from":ds(8),"housing_until":ds(9),
                "housing_before":["M03","M04"],"housing_after":["M01","M04"],"start":"08:00","end":"16:30",
                "expected":"l'absence ne remplace pas seule le salarié ; après chaîne confirmée, M01 affectée/confirmée et moyens relus ; M03 reste absent"},
            {"id":"INC-B-SICK","checkpoint":"VARIANTS","date":ds(9),"shift_id":"INC-B-SICK-SHIFT","site":"B","planned_employees":["M03","M04"],
                "absent":"M04","absence":"Krankmeldung puis décision habilitée","replacement":"M02","function":"100 SI","vehicle":"V-B","trip_id":"INC-B-SICK-TRIP",
                "planned_driver":"M03","new_driver":"M03","passengers_before":["M04"],"passengers_after":["M02"],"housing_id":"INC-H-B-SICK",
                "housing_from":ds(9),"housing_until":ds(10),"housing_before":["M03","M04"],"housing_after":["M03","M02"],"start":"08:00","end":"16:30",
                "expected":"selon profil, maladie d'abord en attente ou décidée ; M02 remplace uniquement après acte de planification autorisé ; aucune somme ajoutée à BASE"}
        ],
        "material":{"durable_article":"MAT-DUR-01","opening_stock":10,"issues":{"M01":3,"M02":1,"M03":1,"M04":1,"M05":1},
            "after_all_issues":{"stock":3,"outside":7},"after_M01_partial_return_2":{"stock":5,"outside":5,"M01_outside":1},
            "after_all_returns":{"stock":10,"outside":0},"conservation":"stock disponible + quantités détenues = 10, hors perte/transfert documenté ; un retour répété ne crée pas de stock",
            "financial_distinction":"les coûts de matériel du ledger sont des sources de dépense explicites, pas une dépense recréée à chaque mouvement durable"},
        "psa":{"article":"PSA-EX-01","opening_stock":10,"ordered_quantity":5,"unit_cost_cents":400,"delivery_cost_cents":2000,"stock_after_delivery":15,"stock_after_undo":10,
            "cost_allocation":"B par décision d'affectation ; une seule dépense d'origine livraison"},
        "extension_C":{"id":"NACHTRAG-C-01","employee":"M05","date":ds(3),"start":"14:00","end":"16:00","net_minutes":120,"sale_rate_cents":6000,"extra_revenue_cents":12000,
            "hourly_wage_cents":2300,"extra_wage_cents":4600,"extra_material_cents":2000,"extra_fuel_cents":1000,"extra_cost_cents":7600,
            "commercial_states":["candidat","soumis","décidé","appliqué dans la lecture commerciale applicable"],"no_automatic_agreement":True,
            "revenue_guard":"ne compter le complément qu'au point commercial approuvé et appliqué ; ne pas le compter deux fois avec la facture rapprochée"},
        "isolated_variants":[
            {"id":"V-DOC","employees":IDS,"input":"pièce manquante, unklar, ungültig, geprüft mais échue, nouvelle pièce contrôlée","expected":"appréciation pour fonction/date ; bearbeitet Datencenter ne change pas la validité"},
            {"id":"V-ABSENCE","employees":IDS,"input":"congé demandé/refusé/accordé/révoqué sur périodes non superposées","expected":"10 -> 9 -> 10 jours pour un seul jour ouvré accordé puis révoqué, si la règle de compteur gelée le prévoit ; retrait du plan séparé"},
            {"id":"V-B-LEAVE","employees":["M03","M01"],"date":ds(8),"input":"M03 en congé sur B ; M01 remplace et confirme","expected":"M03 indisponible, M01 devient la personne affectée ; moyens et coûts relus, aucun remplacement exécuté sur simple proposition"},
            {"id":"V-B-SICK","employees":["M04","M02"],"date":ds(9),"input":"M04 malade ; M02 remplace ; appel Verwaltung puis décision du profil compétent","expected":"Verwaltung en attente ; Einsatzleitung peut décider la maladie ; les décisions et l'affectation restent séparées"},
            {"id":"V-FUEL","employees":IDS,"input":{"km":200,"consumption_l_per_100km":8,"price_eur_per_l":"1.75","released_cents":3000,"payment_cents":3000,"receipt_cents":2700},
             "expected":{"proposal_cents":2800,"receipt_minus_payment_cents":-300,"outstanding_cents":300},"scope":"dérivation arithmétique indépendante ; distance fournie par une source contrôlée, pas un trajet géographique deviné ; hors ledger BASE"},
            {"id":"V-ADVANCE","employees":IDS,"input":{"approved_advance_cents":4000,"first_withholding_cents":1500},"expected":{"remaining_cents":2500,"after_storno_remaining_cents":4000},
             "scope":"sous réserve du plafond de retenue et des conditions effectivement gelées ; aucun calcul de net fiscal ni virement réel"},
            {"id":"V-RATE","employees":["M01"],"input":{"old_base_cents":2000,"new_base_cents":2200,"function_bonus_cents":200,"minutes":480,"effective_from":ds(2)},
             "expected":{"before_cents":17600,"after_cents":19200,"delta_cents":1600},"scope":"deux dates distinctes ; snapshot clôturé conservé, aucune ligne supplémentaire dans BASE"},
            {"id":"V-AZK","employees":IDS,"input":{"opening_minutes":300,"credit_minutes":120,"debit_minutes":60},"expected":{"closing_minutes":360},
             "scope":"mouvement explicitement saisi et autorisé ; ne pas assimiler crédit AZK et rémunération"},
            {"id":"V-NIGHT","employees":IDS,"input":{"start":"22:00","end":"06:00","break_minutes":30},"expected":{"net_minutes":450},"scope":"jour normal hors changement d'heure ; pour le DST, distinguer temps civil et durée réellement écoulée selon contrat"},
            {"id":"V-STORNO","employees":IDS,"input":"mission confirmée annulée, non effectuée, Ausfall payé ou non payé, puis reprise autorisée","expected":"chaque statut conserve ses propres effets ; rien compté deux fois ; ne pas confondre annulation et suppression définitive"},
        ],
        "checkpoints":[
            {"id":"DAY0","description":"Check-in et Sakra sur le jour réel ; ne fait pas partie du total FIN"},
            {"id":"BASE","description":"5 missions FIN, formation M03 et Büro M05, coûts d'origine saisis une fois, factures de base rapprochées"},
            {"id":"C-EXTENSION","description":"BASE + prestation supplémentaire C + coûts supplémentaires + décision commerciale appliquée"},
            {"id":"VARIANTS","description":"branches/snapshots isolés depuis le bon état avant ; ne pas additionner leurs effets au ledger BASE"},
        ],
        "required_documents":["pièces de qualification synthétiques typées","pièce médicale fictive protégée","AU fictive","modèle de congé fictif","scan signé de B marqué EXERCICE",
            "LNW digital A/C marqué EXERCICE","factures A=720 EUR, B=640 EUR, C=480 EUR et complément C=120 EUR (périmètre de jeu sans TVA modélisée)",
            "reçus carburant 30/25/35 EUR","bulletins fictifs par MA/mois","modèle et scan de contrôle chantier","photo de matériel fictive"],
        "document_metadata":[{"id":"DOC-"+ma+"-Q","employee":ma,"kind":"qualification requise pour les fonctions attribuées",
            "valid_from":(run_date-timedelta(days=30)).isoformat(),"valid_until":(monday+timedelta(days=365)).isoformat(),
            "reviewed":"acte à effectuer à l'étape14, pas une validation pré-cochée","file_marker":"EXERCICE - "+ma,
            "isolated_expired_variant_until":(run_date-timedelta(days=1)).isoformat()} for ma in IDS],
        "parameter_freeze_rule":"Avant le premier appel applicatif, résoudre et enregistrer IDs de modèles, rôles, codes, exigences documentaires et règles effectivement réglées. Un champ non résolu bloque les assertions dépendantes ; il n'est pas remplacé par le comportement du code testé.",
        "data_minimization":"personnes fictives, domaine .invalid, numéros de forme E.164 utilisés uniquement en fournisseur intercepté de test ; aucun appel/message externe envoyé ; empreintes des pièces et identités stables conservées",
    }
    return fixture

def make_goldens(f):
    values = []
    def add(key, expected, unit, formula, scope="BASE", steps=None):
        values.append({"id":key,"expected":expected,"unit":unit,"formula":formula,"checkpoint":scope,"source_steps":steps or [],"origin":"calcul indépendant sur fixture explicite","ist":None,"status":"NOT_RUN"})
    for s in f["financial_shifts"]:
        add("SHIFT-GROSS-"+s["employee"],s["expected_gross_cents"],"centimes EUR","ligne FIN-"+s["site"]+"-"+s["employee"]+" seulement : 480/60 * (Grundlohn + Zusatz)",steps=[8,80,82,126,127,130])
    add("UP-M03",7600,"centimes EUR","240/60 * 1900 ; sans Zusatz",steps=[17,18,126,127])
    add("BUERO-M05",8000,"centimes EUR","240/60 * 2000",steps=[128,126,130])
    add("PAID-MINUTES",2880,"minutes","5*480 + 240 UP + 240 Büro",steps=[126,127,130])
    add("GROSS-ALL",98000,"centimes EUR","17600+15200+16800+14400+18400+7600+8000",steps=[126,127,130])
    for ma,amount in [("M01",17600),("M02",15200),("M03",24400),("M04",14400),("M05",26400)]:
        add("MONTH-GROSS-"+ma,amount,"centimes EUR","total individuel du mois BASE : mission FIN + UP/Büro propre éventuel, pas la mission seule",steps=[126,127,130,131])
    add("OTHER-COSTS",60000,"centimes EUR","16000 A + 29000 B + 15000 C",steps=[121,122,123,124,125])
    for s in f["sites"]:
        key=s["id"]
        add("WAGES-"+key,s["wage_cents"],"centimes EUR","somme paie terrain affectée + UP affecté, hors Büro central",steps=[124,125,136])
        add("COST-"+key,s["total_cost_cents"],"centimes EUR","paie affectée + chaque origine de coût non dupliquée",steps=[123,124,125])
        add("REVENUE-"+key,s["revenue_cents"],"centimes EUR","heures vendues * tarif client de la commande",steps=[24,94,95,125])
        add("RESULT-"+key,s["result_cents"],"centimes EUR","recette - coût, même périmètre",steps=[125,136,144])
    add("PROJECT-COST",150000,"centimes EUR","48800 A + 67800 B + 33400 C",steps=[125,136,144])
    add("PROJECT-REVENUE",184000,"centimes EUR","72000 + 64000 + 48000",steps=[125,136,144])
    add("PROJECT-RESULT",34000,"centimes EUR","184000 - 150000",steps=[125,144])
    add("COMPANY-COST",158000,"centimes EUR","150000 + 8000 Büro central",steps=[125,144])
    add("COMPANY-RESULT",26000,"centimes EUR","184000 - 158000 ; hors charges/taxes non modélisées",steps=[125,144])
    add("C-EXTRA-REVENUE",12000,"centimes EUR","2 * 6000","C-EXTENSION",[96,97,125])
    add("C-EXTRA-COST",7600,"centimes EUR","2 * 2300 + 2000 matériel + 1000 carburant","C-EXTENSION",[96,97,124,125])
    add("C-FINAL-COST",41000,"centimes EUR","33400 + 7600","C-EXTENSION",[97,125])
    add("C-FINAL-REVENUE",60000,"centimes EUR","48000 + 12000","C-EXTENSION",[97,125])
    add("C-FINAL-RESULT",19000,"centimes EUR","60000 - 41000","C-EXTENSION",[125,144])
    add("COMPANY-FINAL-COST",165600,"centimes EUR","158000 + 7600","C-EXTENSION",[125,144])
    add("COMPANY-FINAL-REVENUE",196000,"centimes EUR","184000 + 12000","C-EXTENSION",[97,125,144])
    add("COMPANY-FINAL-RESULT",30400,"centimes EUR","196000 - 165600","C-EXTENSION",[125,144])
    add("C-PROFIT-DELTA",4400,"centimes EUR","12000 - 7600","C-EXTENSION",[125,144])
    add("FINAL-MONTH-GROSS-M05",31000,"centimes EUR","18400 FIN + 8000 Büro + 4600 complément C","C-EXTENSION",[126,127,130])
    add("FINAL-GROSS-ALL",102600,"centimes EUR","98000 BASE + 4600 complément C","C-EXTENSION",[126,127,130])
    add("FINAL-PAID-MINUTES",3000,"minutes","2880 BASE + 120 complément C","C-EXTENSION",[126,127,130])
    for k,v,u,formula,steps in [
        ("FUEL-PROPOSAL",2800,"centimes EUR","200/100 * 8 * 1.75 EUR",[73,74]),
        ("FUEL-BALANCE",-300,"centimes EUR","2700 reçu - 3000 versés",[75,76,77]),
        ("ADVANCE-REMAINDER",2500,"centimes EUR","4000 - 1500",[49,129]),
        ("ADVANCE-AFTER-STORNO",4000,"centimes EUR","2500 + 1500",[129]),
        ("AZK-CLOSING",360,"minutes","300 + 120 - 60",[127]),
        ("MATERIAL-STOCK-ISSUED",3,"pièces","10 - (3+1+1+1+1)",[69,70,71]),
        ("MATERIAL-STOCK-PARTIAL",5,"pièces","3 + 2 ; 5 encore dehors",[71]),
        ("MATERIAL-STOCK-RETURNED",10,"pièces","10 initial, toutes les quantités revenues une fois",[71,139]),
        ("PSA-STOCK-DELIVERED",15,"pièces","10 + 5",[20]),
        ("PSA-COST",2000,"centimes EUR","5 * 400 ; une origine",[20,124]),
        ("RATE-AFTER",19200,"centimes EUR","8 * (2200+200)",[8,126]),
        ("NIGHT-NET",450,"minutes","8*60 - 30 hors DST",[80,82]),
    ]: add(k,v,u,formula,"VARIANTS",steps)
    return values

# Root-owned design for all situations on PDF pages 6-10.
ROOT_EXPECTED = {
 1: (["15 profils bureau répartis et testés dans leur propre session ; exactement cinq identités MA distinctes.","Les fonctions Sakra, client et Kontrolleur ne créent pas trois profils de connexion supplémentaires."],["Refuser la substitution d'une session Administrator comme preuve des droits d'un autre métier."]),
 2: (["Les cinq USER-M0x sont rattachés chacun à la fiche M0x, et retrouvent seulement leur espace personnel autorisé.","Les profils bureau sont attribués aux comptes de jeu ; le sélecteur reflète les profils effectivement attribués après connexion."],["Compte sans fiche ou sans rôle utilisable : blocage explicite, aucune identité empruntée.","Une invitation déclenchée n'est pas une réception de courriel externe prouvée."]),
 3: (["Menu visible, accès direct et écriture sont vérifiés avec chaque rôle et les surcharges Schreibrechte gelées.","Teamleiter/Einsatzleitung disposent du planning selon ce réglage ; Kraftstoff ne reçoit pas implicitement l'écriture Fuhrpark."],["Retirer un droit après ouverture puis réessayer : refus avant écriture, motif visible et absence de mutation.","La visibilité du menu seule ne vaut pas autorisation serveur."]),
 4: (["Chaque MA termine son onboarding et retrouve photo, téléphone, adresse et langue après sortie du champ puis rechargement.","Les sept espaces Heute/Plan/Stunden/Chat/Material/Anträge/Profil restent attachés au bon MA."],["Une consultation MA depuis le bureau ne remplace pas les dépôts/confirmations dans la session réelle du MA.","Le changement de MA ou de compte ne réutilise pas les données privées de la session précédente."]),
 5: (["Sur le compte de jeu, ajout/retrait de profil est effectif après reconnexion et la désactivation interdit les actes authentifiés.","La réactivation et le parcours de mot de passe permettent un accès valide sans supprimer la fiche ni ses actes passés."],["L'ancien droit retiré ne reste pas utilisable par un écran déjà ouvert.","Aucun secret, lien de réinitialisation ou mot de passe ne figure dans les preuves."]),
 6: (["Cinq fiches M01..M05 stables avec contrats, coordonnées et fonctions ; M05 possède aussi le parcours Büro.","Renommer M02 via le parcours prévu conserve son ID et ses liens planning/paie/documents ; aucune seconde personne créée."],["Fonction exercée, facturée et rémunération restent des paramètres distincts.","Aucun nom seul n'est utilisé pour remplacer une identité de salarié ambiguë."]),
 7: (["Les fonctions utilisées portent les codes du catalogue : notamment 150 SA et 100 SI pour la base.","Une combinaison de C est choisie dans le catalogue effectivement disponible, avec codes, correspondances et qualifications résolus avant l'essai."],["Refus explicite d'une fonction supplémentaire sans code ou en collision.","Ne pas assimiler une étiquette libre à une fonction codée ou une combinaison à deux salaires cumulés."]),
 8: (["Taux M01=20+2, M02=18+1, M03=19+2, M04=17+1, M05=20+3 EUR/h gelés pour la fonction FIN ; pauses=30 min pour 8 h nettes.","M03 UP=4 h au Grundlohn 19 EUR, M05 Büro=4 h à 20 EUR ; les autres paramètres et dates d'effet sont explicités, pas supposés.","Variante datée M01 : 8 h avant effet=176 EUR, après effet du Grundlohn 22+2=192 EUR ; anciennes périodes préservées."],["Le calcul automatique ne crée ni les heures réellement travaillées, ni le décompte final, ni la Freigabe.","Ne pas réécrire les attentes depuis lohn.js pour faire passer un écart."]),
 9: (["KUNDE-MUSTER est retrouvé dans Stammdaten et LNW-Vorbereitung ; modèle et périodicité choisis dans le catalogue réel.","Les fonctions des missions A/B/C possèdent les correspondances client nécessaires au document."],["Un nom de client dans le plan seul ne suffit pas à établir modèle et correspondances.","Modèle/correspondance absent : prérequis manquant nommé, pas document rendu arbitrairement complet."]),
 10: (["Le type de jeu précise catégorie, Pflicht, fonctions conditionnées, dates et paliers d'avertissement ; l'horizon et le blocage sont relevés.","Création puis correction du type de jeu persistent et sont tracées."],["Ne pas supprimer un type encore référencé comme s'il était inutilisé.","Une obligation globale n'est pas assimilée à une exigence propre à une seule fonction."]),
 11: (["La bonne fiche et la pièce attendue sont sélectionnées ; confirmation explicite et texte précis avant Anforderung senden.","Notification importante au bon USER-M0x et trace de l'acte ; les autres MA ne reçoivent pas la demande personnelle."],["Aucune demande structurée avec fichier attendu et bouton de clôture n'est supposée créée par cette notification.","Annuler la confirmation ne produit ni notification ni écriture de demande."]),
 12: (["Chaque MA lit sa notification et crée son propre Nachweis avec désignation, échéance si pertinente et fichier éventuellement absent.","Le fichier fourni est consultable via ansehen et la suppression d'une ligne personnelle respecte les droits."],["Le dépôt ne renseigne pas automatiquement un Dokumenttyp Verwaltung et ne clôture pas une demande liée inexistante.","M02 ne lit/modifie pas le Nachweis privé de M01 par accès direct."]),
 13: (["Le bureau retrouve le Nachweis du même MA, ouvre le bon fichier et le reprend manuellement dans le document typé.","Type, dates, fichier et identité sont vérifiés ; comparer l'empreinte de la pièce reçue et rangée."],["Le simple dépôt salarié ne remplit pas le dossier typé et la coexistence de deux lignes ne signifie pas validation.","Ne pas fusionner des pièces de deux personnes au motif que leur nom de fichier est identique."]),
 14: (["Après lecture, geprüft rend le contrôle positif avec auteur/date ; unklar et ungültig requièrent le motif prévu.","Sur la variante B, document douteux puis pièce corrigée : le jugement s'applique à la version réellement conservée ; l'avis négatif atteint le bon MA."],["Aucun avis positif automatique identique au rejet n'est exigé ; le message positif éventuel est un acte manuel séparé.","Contrôler une pièce ne renouvelle ni sa date d'expiration ni les autres justificatifs."]),
 15: (["L'évaluation de planifiabilité porte sur la fonction ET la date de mission, avec les documents requis et l'état de contrôle.","Après correction par Verwaltung, le plan relit la même personne et explique les blocages/alertes restants."],["Une pièce geprüft mais expirée ne devient pas valable ; un manque différent ne disparaît pas.","Une notification envoyée ne vaut pas couverture documentaire."]),
 16: (["Document anfordern est disponible pour un document avec porteur MA reconnu, puis confirmation et destinataire exact.","Bearbeitungsstand neu/bearbeitet/archiviert et note persistent après rechargement."],["Sans porteur reconnu, ne pas offrir/envoyer une demande à un MA deviné.","Bearbeitet/archiviert ne modifient pas le jugement ou la validité du dossier typé."]),
 17: (["Formation M03 sur le jeudi FIN, 08:00-12:00, 4 h UP payées au Grundlohn et 100 EUR de coût de formation rattaché à B.","Sujet, dates, heures/jour, coût, Bezahlt et note sont relus après création et correction.","Variante groupe : champ salarié vide est un choix volontaire alle/Gruppenschulung, son périmètre est vérifié."],["Aucune invitation avec acceptation ou présence certifiée n'est supposée créée.","Ne pas dupliquer le coût global de la formation cinq fois sans règle de répartition explicite."]),
 18: (["Le MA retrouve les formations/instructions qui le concernent avec sujet, dates et mention de groupe correcte, en lecture.","Un certificat acquis est rangé et contrôlé séparément dans le dossier documentaire."],["La formation ne produit pas automatiquement un Prüfungsschein valable ni une preuve de participation.","Le MA ne modifie pas la formation du registre depuis cette vue de lecture."]),
 19: (["Type, personne, dates et fichier médical fictif sont correctement rattachés ; Öffnen crée la trace d'accès protégée.","Un second compte teste les droits effectifs sur métadonnées et fichier ; capture autorisée sans contenu réel sensible."],["Datencenter commun n'ouvre pas par défaut les fichiers médicaux à tous.","Un contrôle documentaire n'est pas une preuve qu'un accès médical a été autorisé et tracé."]),
 20: (["PSA-EX-01 : stock 10, réception de 5 unités à 4 EUR = stock 15 et une dépense d'origine de 20 EUR.","Retour de livraison motivé : stock 10 et dépense active annulée/contrepassée selon le parcours ; nouvelle réception : stock 15 et coût actif 20 EUR une seule fois."],["La livraison ne crée pas une remise nominative signée ou une sortie de matériel pour un MA.","Rejeu/double clic ne cumule pas deux livraisons ou deux coûts pour la même décision."]),
 21: (["Chaque MA ouvre la liste PSA/Sicherheit de la fonction exacte de sa mission ; confirmation personnelle puis reprise de cette confirmation persistantes.","Les références se règlent dans le bon Stammdaten, séparément des réponses des MA."],["La coche PSA ne crée ni commande, ni mouvement de stock, ni remise signée.","La réponse d'un MA ne coche pas celle de ses collègues."]),
 22: (["Retrait motivé de la pièce/formation de jeu : absence de la liste active, présence dans Papierkorb et liens historiques conservés.","Restauration par le profil habilité avec motif : identité, dates, jugement documentaire et historique relus."],["Une restauration ne renouvelle pas la validité et n'efface pas les anciens événements.","La suppression définitive n'est pas nécessaire à cette simulation."]),
 23: (["Trois projets SIM-A/SIM-B/SIM-C distincts, même client d'exercice, budget/Soll enregistrés et retrouvables.","Rattachement des Baustellen lorsqu'elles existent, avec référence stable et période correcte."],["La création du projet ne crée pas les Schichten ni les affectations de l'équipe.","Le rattachement d'une référence ne change pas les droits de planning."]),
 24: (["Tarifs client : A M01=50 et M02=40 EUR/h ; B M03=45 et M04=35 ; C M05=60, fonctions/codes correspondants vérifiés.","Sélection du client et enregistrement du catalogue persistent ; aucun effet sur les taux de paie."],["Un tarif commercial ne signifie ni facture émise/envoyée ni salaire versé.","Ne pas additionner tarif client et Grundlohn comme deux coûts salariaux."]),
 25: (["La faisabilité de C utilise période, fonctions et besoins saisis ; les sources absentes restent explicitement non mesurées.","Variante, option et motif conservés ; GF peut accepter sous conditions ou rejeter par son propre parcours."],["Un verdict ou une variante de faisabilité ne réécrit pas le Wochenplan.","Ne pas présenter une source manquante comme zéro besoin ou disponibilité certaine."]),
 26: (["La commande de départ C reste lisible et distincte du complément de 2 h à vendre 60 EUR/h.","Après les faits terrain, un candidat ou Nachtrag libre porte les preuves ; la décision et l'effet commercial sont vérifiés aux étapes 96/97."],["Un candidat ne vaut pas accord ; les 120 EUR supplémentaires ne sont pas comptés avant le point de reconnaissance défini.","Un complément de facture et le même Nachtrag ne sont pas deux recettes indépendantes."]),
}

COMMON_STEPS = {1,3,7,9,10,20,23,24,25,26,27,29,30,31,36,52,55,57,58,60,62,64,68,72,84,85,86,87,88,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,110,111,113,114,115,116,117,119,120,121,122,123,124,125,132,133,134,135,136,137,138,139,140,143,144}

def pick(d, *keys, default=None):
    for key in keys:
        if key in d and d[key] is not None:
            return d[key]
    return default

def as_list(value):
    if value is None: return []
    if isinstance(value,list): return value
    return [value]

def main():
    args=argparse.ArgumentParser()
    args.add_argument("--run-date",default="2026-10-21")
    opts=args.parse_args()
    run_date=date.fromisoformat(opts.run_date)
    inventory=json.loads((WORK/"source-inventory.json").read_text(encoding="utf-8-sig"))
    proposals={}
    proposal_documents={}
    for name in ["proposal-middle.json","proposal-final.json"]:
        file=WORK/name
        if not file.exists(): raise SystemExit("Proposal missing: "+str(file))
        data=json.loads(file.read_text(encoding="utf-8-sig"))
        proposal_documents[name]=data
        for step in data["steps"]:
            n=int(pick(step,"step","number","id"))
            if n in proposals: raise ValueError("duplicate proposal "+str(n))
            proposals[n]=step
    fixture=make_fixture(run_date)
    goldens=make_goldens(fixture)
    contracts=[]
    for source in inventory["steps"]:
        n=source["step"]
        if n<=26:
            pos,neg=ROOT_EXPECTED[n]
            design={"expected_outcomes":pos,"negative_checks":neg}
        else: design=proposals[n]
        positives=as_list(pick(design,"expected_outcomes","expected","soll",default=[]))
        negatives=as_list(pick(design,"negative_checks","negative_expectations","negative",default=[]))
        if not positives: raise ValueError("No positive Soll for step "+str(n))
        if not negatives: raise ValueError("No negative Soll for step "+str(n))
        scope="COMMUN" if n in COMMON_STEPS else "PAR_MA"
        assertions=[]
        for i,text in enumerate(positives,1):
            assertions.append({"id":f"S{n:03d}.P{i:02d}","expected":True,"description":text,"kind":"positive_outcome","required":True})
        for i,text in enumerate(negatives,1):
            assertions.append({"id":f"S{n:03d}.N{i:02d}","expected":True,"description":text,"kind":"negative_guard","required":True})
        subjects=["COMMUN"] if scope=="COMMUN" else IDS
        eligibility={"M01":True,"M02":True,"M03":True,"M04":True,"M05":True}
        if n==79: eligibility={"M01":True,"M02":False,"M03":True,"M04":False,"M05":True}
        if n==89: eligibility={"M01":False,"M02":False,"M03":True,"M04":False,"M05":False}
        positive_subjects=[ma for ma in subjects if ma=="COMMUN" or eligibility[ma]]
        denied_subjects=[ma for ma in subjects if ma!="COMMUN" and not eligibility[ma]]
        for a in assertions: a["applicable_subjects"]=positive_subjects
        if denied_subjects:
            assertions.append({"id":f"S{n:03d}.DENY","expected":True,"description":(
                "M02/M04 ne peuvent annoncer pour une équipe comme Sakra ; refus explicite, aucune déclaration pour autrui." if n==79 else
                "Seul M03 est responsable LN de B dans cette variante ; un autre MA, même Sakra ailleurs, ne dépose pas comme responsable de B sans affectation explicite."),
                "kind":"actor_eligibility","required":True,"applicable_subjects":denied_subjects})
        contracts.append({
            "id":f"S{n:03d}","step":n,"chapter":source["chapter"],"chapter_title":source["chapter_title"],"title":source["title"],
            "source":{"file":"00-SOURCE-SIMULATION.pdf","pdf_page":source["page"],"step":n,"entry_exact":source["entry"],
                "action_exact":source["action"],"distinction_exact":source["distinction"],"authority":"scénario désigné par Wilfrid ; ce texte décrit un exercice, pas un succès observé"},
            "scope":scope,"employee_population":IDS,"main_world":"3 chantiers A/B/C, cinq mêmes identités, rôles bureau séparés",
            "instance_policy":("une exécution commune vérifie les cinq personnes et A/B/C selon l'objet ; pas cinq copies de l'opération globale" if scope=="COMMUN" else
                "cinq déclinaisons M01..M05 dans des états compatibles ; pour un rôle personnel non éligible, vérifier le refus, sans lui inventer le droit"),
            "instances":[{"id":f"S{n:03d}"+("" if ma=="COMMUN" else "-"+ma),"subject":ma,
                "expected_actor_mode":"ALLOW" if ma=="COMMUN" or eligibility[ma] else "DENY",
                "required_assertion_ids":[a["id"] for a in assertions if ma in a["applicable_subjects"]],
                "eligibility_note":("Sakra M01/A, M03/B, M05/C sur leurs équipes DAY0 ; M02/M04 restent 100 SI" if n==79 else
                    "B : M03 responsable ; M01/M05 ne deviennent pas responsables de B parce qu'ils sont Sakra sur A/C" if n==89 else
                    "profil métier du chemin source agissant pour ce sujet ; ne pas lui substituer Administrator"),
                "status":"NOT_RUN","ist":None,"evidence":[]} for ma in subjects],
            "preconditions":as_list(pick(design,"preconditions","prerequisites",default=[])) or ["Compte et profil du chemin source effectifs ; objet de jeu et identité vérifiés.","Checkpoint avant l'action conservé ; prérequis des chapitres précédents satisfaits ou rejoués sur une branche isolée."],
            "actions":[{"id":f"S{n:03d}.ACTION","text":source["action"],"ui_entry":source["entry"],"source_page":source["page"]}],
            "assertions":assertions,
            "actors":as_list(pick(design,"actors",default=[])) or [source["entry"].split("→")[0].strip()],
            "depends_on_steps":as_list(pick(design,"depends_on_steps","dependencies",default=[])),
            "proposed_inputs":pick(design,"proposed_inputs",default=None),
            "lifecycle":as_list(pick(design,"lifecycle",default=[])),
            "side_effects":as_list(pick(design,"side_effects",default=[])),
            "external_dependencies":as_list(pick(design,"external_dependencies",default=[])),
            "measurement_refs":[g["id"] for g in goldens if n in g["source_steps"]],
            "measurement_stage":"référence au checkpoint complet indiqué par l'oracle ; ne pas exiger le total final tant que ses faits amont ne sont pas saisis/contrôlés",
            "fixture_refs":as_list(pick(design,"fixture_refs","data",default=[])),
            "time_constraints":as_list(pick(design,"time_constraints","timing",default=[])),
            "evidence":as_list(pick(design,"evidence","proofs",default=[])) or ["Avant/après sur l'objet et son ID ; compte/rôle ; date/période ; données relues après rechargement.","Réponse de la commande/du serveur, trace métier ou motif de refus, et vue du collègue destinataire concerné."],
            "transverse_requirements":["identité et portée inchangées","pas d'effet doublé au rejeu","droits effectifs, pas un menu seul","état persistant et erreurs visibles","source inconnue distincte de zéro/vide"],
            "pass_rule":"toutes les assertions et variantes requises prouvées au niveau déclaré ; NON TESTÉ/BLOQUÉ n'est jamais PASS",
            "required_evidence_levels":["BROWSER_LOCAL","BROWSER_STAGING","HOSTED_INTEGRATION"],
            "evidence_level_rule":"les fiches décrivent des gestes dans l'app : ENGINE/PGLITE/STATIC restent des preuves complémentaires et ne ferment pas seuls la fiche écran",
            "restore_rule":"restaurer le checkpoint de variante ou retirer seulement les objets identifiés du cas ; aucune purge globale, aucun effet de variante ajouté au ledger BASE",
            "assertion_coverage_rule":"décomposer toutes les sous-actions du texte source conservé et sa distinction en preuves ; ce résumé ne remplace aucune phrase source",
            "status":"NOT_RUN","ist":None,"delta":None,
        })
    departments=[]
    chapters_for_role={
        "master":[1,2,6,29],"chefin":[1,5,19,23,25,27,28,29],"teamleiter":[1,6,9,23,24,27,28],
        "einsatzleiter":[3,6,7,8,9,10,16,21,28],"verwaltung":[2,3,4,7,8,9,25,28],
        "lohn":[2,16,26,28],"projektmanager":[5,19,25,28],"statistiker":[19,25,27,28],
        "lnb":[2,17,18,19,20,21,28],"qm":[3,20,21,22,27,28],"kraftstoff":[15,25,28],
        "fuhrpark":[11,25,28],"material":[14,22,25,28],"unterkunft":[12,25,28],
        "fahrgemeinschaft":[13,15,28],"mitarbeiter":[1,3,4,7,8,9,10,11,12,13,14,15,16,17,18,22,23,24,26,29]}
    for code,label,expectation in PROFILES:
        chapters=chapters_for_role[code]
        departments.append({"role":code,"label":label,"chapters":chapters,"contract":expectation,
            "source_step_ids":[c["id"] for c in contracts if c["chapter"] in chapters],
            "employee_checks":[{"id":"DEP-"+code+"-"+ma,"employee":ma,"expected":"Objet de "+ma+" retrouvé avec identité/période justes dans le périmètre autorisé ; actes autorisés effectués, accès interdit refusé sans mutation ; absence justifiée si le domaine n'a pas d'objet pour ce MA.",
                "status":"NOT_RUN","ist":None,"evidence":[]} for ma in IDS]})
    crosscuts=make_crosscuts()
    cases={"schema":"josan-soll-contract-v1","version":"1.0","source_sha256":hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        "source_edition":"2026-10-19","prepared_on":run_date.isoformat(),"purpose":"SOLL défini ; aucune application exécutée par cette préparation",
        "authority_order":["demande actuelle de Wilfrid : PDF + cinq MA + chaque Abteilung","les 144 situations et leurs distinctions exactes","paramètres synthétiques explicitement gelés","règles métier acceptées applicables ; contradictions à relever"],
        "counts":{"source_pages":39,"chapters":29,"pdf_steps":len(contracts),"employee_records":5,"department_profiles":16,"department_employee_cells":80,
            "step_execution_instances":sum(len(c["instances"]) for c in contracts),"expected_assertions":sum(len(c["assertions"]) for c in contracts),
            "crosscut_cases":len(crosscuts),"numeric_oracles":len(goldens),"menu_rows":len(inventory["menu_inventory"])},
        "source_inventory":inventory,"fixture_file":"03-FIXTURE-5-MA.json","steps":contracts,"departments":departments,"crosscuts":crosscuts,"numeric_oracles":goldens,
        "precondition_dictionary":PRECONDITIONS,
        "appendix_menu_routes":proposal_documents["proposal-final.json"].get("menu_inventory",[]),
        "appendix_code_references":proposal_documents["proposal-final.json"].get("source_code_refs",[]),
        "design_notes":[x for d in proposal_documents.values() for x in d.get("notes",[])],
        "runtime_preconditions_to_resolve":[
            {"id":"SETUP-ACCOUNTS","status":"PRECONDITION_A_VERIFIER","expected":"cinq fiches minimales stables et comptes de jeu avant étape2 ; étape6 complète les fiches par l'UI ; aucun salarié supplémentaire"},
            {"id":"SETUP-RIGHTS","status":"PRECONDITION_A_VERIFIER","expected":"capturer droits réels/surcharges pour les seize profils, signés par le responsable de campagne ; ne pas prendre le standard ou Administrator pour preuve du serveur"},
            {"id":"SETUP-LNW","status":"PRECONDITION_A_VERIFIER","expected":"choisir un modèle digital existant approuvé compatible avec les fonctions et la portée A/C ; geler ID/version/champs/zones/signataires ; B utilise un scan fictif"},
            {"id":"SETUP-CODES","status":"PRECONDITION_A_VERIFIER","expected":"vérifier les codes150SA/100SI sur la cible ; pour la combinaison C, choisir une combinaison existante approuvée et geler ses codes, sans inventer de cumul salarial"},
            {"id":"SETUP-DOCS","status":"PRECONDITION_A_VERIFIER","expected":"créer uniquement des pièces fictives lisibles, typées ; dates valides à la mission ; variante échue/invalide isolée ; confidentialité médicale relevée"},
            {"id":"SETUP-PAY","status":"PRECONDITION_A_VERIFIER","expected":"contrats et paramètres du jeu gelés avant calcul : pauses, suppléments, VMA, volume, AZK, absences et retenues ; la base fixe taux/UP/Büro, les variantes ne supposent aucune limite légale absente"},
            {"id":"SETUP-FINANCE","status":"PRECONDITION_A_VERIFIER","expected":"même période, même convention de charges/TVA, origine et allocation ; les totaux de simulation ne sont pas imposés à une vue de périmètre différent"},
            {"id":"SETUP-TIME","status":"PRECONDITION_A_VERIFIER","expected":"T0 réel séparé de FIN ; attendus des rappels et clôture joués sans changer l'horloge ou clairement mesurés en moteur isolé"},
            {"id":"SETUP-ENV","status":"PRECONDITION_A_VERIFIER","expected":"build/SHA exact, stockage et serveur visés identifiés ; staging réservé, comptes/objets nettoyables ; aucune écriture de production"}
        ],
        "precision":{"money":"centimes entiers ; tolérance 0 pour ce contrat arithmétique","duration":"minutes entières","quantities":"unités exactes","status":"valeur/version/identité exactes",
            "relative_delta":"(Ist-Soll)/Soll uniquement si Soll non nul et unité pertinente ; sinon N/A"},
        "lifecycle_statuses":["NOT_RUN","RUNNING","FAILED","BLOCKED_ENV","BLOCKED_CALENDAR","SOLL_TO_DECIDE","FIXING","RETEST","PASS"],
        "evidence_levels":["STATIC","ENGINE","PGLITE","BROWSER_LOCAL","BROWSER_STAGING","HOSTED_INTEGRATION"],
        "financial_scope_note":"Les résultats chiffrés sont des oracles de jeu hors charges/taxes non modélisées ; comparer uniquement un périmètre identique et un checkpoint identique."}
    validate(cases,fixture)
    OUT.mkdir(parents=True,exist_ok=True)
    DOC.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(SOURCE,OUT/"00-SOURCE-SIMULATION.pdf")
    dump(OUT/"02-SOLL-144-ETAPES.json",cases)
    dump(OUT/"03-FIXTURE-5-MA.json",fixture)
    initial={"schema":"josan-ist-observations-v1","application_sha":None,"environment":None,"executed_by":None,"note":"Aucune mesure applicative effectuée ; ne pas substituer le Soll à l'Ist.",
        "step_instances":[i for c in contracts for i in c["instances"]],"department_checks":[x for d in departments for x in d["employee_checks"]],
        "crosscuts":[{"id":x["id"],"status":"NOT_RUN","ist":None,"evidence":[]} for x in crosscuts],
        "numeric_oracles":[{"id":x["id"],"status":"NOT_RUN","ist":None,"evidence":[]} for x in goldens]}
    dump(OUT/"05-IST-NON-EXECUTE.json",initial)
    audit={"schema":"josan-contract-validation-v1","source_steps":144,"contract_steps":len(contracts),"missing_steps":[],"duplicate_steps":[],
        "all_source_actions_preserved":all(c["source"]["action_exact"]==s["action"] for c,s in zip(contracts,inventory["steps"])),
        "all_source_distinctions_preserved":all(c["source"]["distinction_exact"]==s["distinction"] for c,s in zip(contracts,inventory["steps"])),
        "employee_ids":IDS,"department_employee_cells":80,"all_ist_null":True,"all_cases_not_run":True,
        "source_app_executed":False,"reference_arithmetic_checked":True,"counts":cases["counts"],
        "note":"Contrôles du référentiel uniquement ; ce rapport n'est pas une suite de tests de Josan."}
    dump(OUT/"06-CONTROLE-REFERENTIEL.json",audit)
    for name in ["02-SOLL-144-ETAPES.json","03-FIXTURE-5-MA.json","05-IST-NON-EXECUTE.json","06-CONTROLE-REFERENTIEL.json"]:
        shutil.copyfile(OUT/name,DOC/name)
    print(json.dumps(cases["counts"],ensure_ascii=False))

def make_crosscuts():
    controls=[
        ("GOOD-ACTOR","GOOD ACTOR","Le bon acteur réalise l'acte prévu et son identité est conservée."),
        ("WRONG-ACTOR","WRONG ACTOR","Un acteur non autorisé est refusé avant écriture ; aucun effet métier ni fuite."),
        ("LIVE-RIGHT","LIVE RIGHT REMOVED","Droit retiré après ouverture : un nouvel appel est refusé sans recharger pour contourner."),
        ("CLOSED-MONTH","CLOSED MONTH","Acte interdit sur mois fermé refusé ; Nachtrag/réouverture uniquement par voie autorisée, motif et version."),
        ("MISSING-REASON","MISSING REASON","Motif obligatoire absent : refus avant mutation ; motif présent conservé."),
        ("CAS","STALE VERSION/CAS","Deux auteurs sur la même version : conflit explicite ; aucune mise à jour perdue."),
        ("DOUBLE-CLICK","DOUBLE CLICK","Deux clics simultanés ne créent pas deux paiements, coûts, stocks ou événements de décision."),
        ("IDEMPOTENCE","IDEMPOTENCE","Même commande/clé rejouée : même résultat métier, aucun effet cumulé."),
        ("AUDIT","AUDIT","Trace corrélée à l'acte : auteur, date, objet, ancien/nouvel état et motif applicable."),
        ("NOTIFICATION","NOTIFICATION","Bon destinataire et objet ; aucun envoi à un autre MA, ni notification de succès sur échec."),
        ("RETURN","RÜCKWEG","Reprise/annulation autorisée compense l'effet propre à cette porte selon son contrat et garde l'historique ; révoquer un congé ne restaure pas automatiquement une affectation planning."),
    ]
    more=[
        ("PERSIST","Persistance","Relire après rechargement/nouvelle session et via le consommateur concerné ; aucune valeur seulement locale."),
        ("OFFLINE","Offline/reconnexion","Écriture interrompue visible en attente/échec ; reprise sans perte ni doublon ; aucune preuve realtime sur mock."),
        ("ACCOUNT","Changement de compte","Déconnexion/reconnexion M01→M02 : caches, pièces et commandes restent au bon propriétaire."),
        ("EMPTY","Inconnu/vide/zéro","Source non lue ou indisponible reste non évaluée, distincte de collection vide et de montant nul."),
        ("LANG","Langues et mobile","Les cinq langues MA et l'anglais du bureau si configuré ; action complète au bureau et 375 px, libellé/motif lisible."),
        ("EXPORT","Export réel","Fichier téléchargé ouvert/parsée ; identité, période, lignes, montants, version et périmètre contrôlés."),
        ("DST","Périodes et DST","Dates de début/fin, minuit, mois/année, DST : règle d'heures civiles/écoulées explicite ; aucune tolérance inventée."),
        ("ORIGIN","Origine économique","Même facture/source comptée une seule fois ; forfait, proposition, coût réel et allocation distingués."),
        ("MANUAL","Frontière humaine/externe","Une préparation, pièce signée fictive, facture rapprochée, export ou versement consigné ne prouve pas un acte externe réel."),
    ]
    result=[]
    for n,(key,title,expected) in enumerate(controls+more,1):
        result.append({"id":f"X{n:02d}-{key}","title":title,"expected":expected,"employee_population":IDS,
            "application":"chaque porte ou parcours concerné ; sans objet seulement avec justification enregistrée, jamais pour masquer un contrôle applicable",
            "status":"NOT_RUN","ist":None,"evidence":[]})
    return result

def validate(c,f):
    assert len(f["employees"])==5 and {p["id"] for p in f["employees"]}==set(IDS)
    assert [s["step"] for s in c["steps"]]==list(range(1,145))
    assert len(c["source_inventory"]["chapters"])==29
    assert len(c["source_inventory"]["menu_inventory"])==68
    assert len({x["screen"] for x in c["source_inventory"]["menu_inventory"]})==67
    assert all(s["source"]["action_exact"] and s["source"]["distinction_exact"] and s["assertions"] for s in c["steps"])
    assert sum(s["expected_gross_cents"] for s in f["financial_shifts"])+f["training"]["expected_wage_cents"]+f["office"]["gross_cents"]==98000
    assert sum(s["net_minutes"] for s in f["financial_shifts"])+f["training"]["net_minutes"]+f["office"]["net_minutes"]==2880
    assert sum(s["total_cost_cents"] for s in f["sites"])==150000
    assert sum(s["revenue_cents"] for s in f["sites"])==184000
    assert sum(s["result_cents"] for s in f["sites"])==34000
    assert 184000-(150000+8000)==26000
    assert (184000+12000)-(150000+8000+7600)==30400
    assert sum(f["material"]["issues"].values())==7
    assert 10-7==3 and 3+2==5
    assert sum(x["payment_recorded_cents"] for x in f["fuel_baseline"])==9000
    assert all(g["ist"] is None and g["status"]=="NOT_RUN" for g in c["numeric_oracles"])
    assert all(s["ist"] is None and s["status"]=="NOT_RUN" for s in c["steps"])

if __name__=="__main__":
    main()
