from __future__ import annotations
import hashlib
import json
import shutil
import subprocess
import zipfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
WORK=ROOT/"tmp/pdfs/josan-soll"
OUT=ROOT/"output/josan-banc-5-ma"
DOC=ROOT/"docs/AUTOPILOT/SIMULATION-5-MA-SOLL-2026-10-21"
canonical=ROOT/"docs/PROMPT-BUG-HUNTER-JOSAN-CLAUDE.txt"
baseline=WORK/"base-agent-before-soll.txt"
if not baseline.exists():
    shutil.copyfile(canonical,baseline)
contract=json.loads((OUT/"02-SOLL-144-ETAPES.json").read_text(encoding="utf-8"))
fixture=json.loads((OUT/"03-FIXTURE-5-MA.json").read_text(encoding="utf-8"))
base=baseline.read_text(encoding="utf-8-sig")
base=base.replace("2. DÉFINIR UN SOLL INDÉPENDANT","2. APPLIQUER LE SOLL FOURNI ET SES SOURCES")
base=base.replace("Construis le résultat attendu AVANT de mesurer le résultat du code. Pour chaque règle, identifie son document, sa clause, son périmètre, son unité et sa période.",
    "Le Soll de la simulation est déjà préparé dans le paquet obligatoire ci-dessous. Utilise ces attentes AVANT de mesurer le code. Résous seulement les paramètres de lancement et prérequis explicitement ouverts, puis gèle-les ; ne réécris pas les attentes d'après l'Ist. Les autres sources suivantes servent à vérifier les règles ou signaler une contradiction, jamais à effacer silencieusement une distinction rectifiée du PDF.")
block=r"""
MISSION PRÉCISE : EXÉCUTER LE SOLL DE LA SIMULATION FOURNI PAR WILFRID

La source principale de cette campagne est le PDF Simulation de l'entreprise dans JOSAN, édition du 19 octobre 2026. Le scénario comprend 144 étapes continues et 29 chapitres ; il décrit des actions à jouer, pas une réussite déjà prouvée. Les repères de code/build cités dans son annexe restent historiques.

PAQUET OBLIGATOIRE À CHARGER AVANT LES TESTS
- 00-SOURCE-SIMULATION.pdf : source humaine complète, 39 pages.
- 01-SOLL-JOSAN-5-MA-144-ETAPES.pdf : référentiel lisible, fiche par étape.
- 02-SOLL-144-ETAPES.json : contrat structuré, actions et distinctions source exactes, assertions et variantes.
- 03-FIXTURE-5-MA.json : cinq identités, dates, objets, paramètres, checkpoints et oracles de jeu.
- 05-IST-NON-EXECUTE.json : gabarit d'observation ; toutes les lignes sont NOT_RUN, Ist=null.
- 08-VERIFIER-RESULTATS.mjs : contrôle de complétude des observations et des preuves ; il n'exécute pas l'application.

Cherche ces fichiers dans les pièces jointes montées ou le dossier de campagne, par leur nom. Dans le dépôt local, les JSON sont aussi sous docs/AUTOPILOT/SIMULATION-5-MA-SOLL-2026-10-21/. S'ils ne sont pas disponibles, ne prétends pas suivre les 144 étapes : indique exactement le fichier manquant. Ne les télécharge pas depuis une URL inventée.

PÉRIMÈTRE FIXÉ
Exactement cinq fiches Mitarbeiter : M01 Alice Muster, M02 Benoit Muster, M03 Cem Muster, M04 Daria Muster et M05 Elena Beispiel. Les comptes des métiers bureau ne créent pas de salariés supplémentaires. Les trois Baustellen A/B/C restent le fil commun. A est nominal, B porte les imprévus à des dates séparées, C porte l'évolution de commande.

Le contrat prévoit 144 situations source, 436 instances d'étape, 80 cellules profil x salarié, 20 contrôles transversaux et 56 oracles chiffrés. Ces compteurs décrivent la préparation, jamais une réussite d'exécution. Recompte-les depuis le JSON chargé et note sa version/empreinte. Tous les domaines et les seize profils de la source doivent être suivis ; aucun numéro ne disparaît pour économiser le budget.

Les opérations communes se jouent une fois sur leur objet partagé et vérifient le périmètre des cinq personnes. Les opérations personnelles se déclinent sur M01..M05, avec les refus attendus lorsque la personne n'est pas éligible. Respecte required_assertion_ids et expected_actor_mode de chaque instance :
- S079 : M01/M03/M05 annoncent pour leur équipe comme Sakra ; M02/M04 sont des contre-épreuves de refus.
- S089 : M03 est responsable LN de B ; les autres MA ne deviennent pas responsables de B parce qu'ils sont Sakra ailleurs.
N'ajoute pas un rôle ou une affectation pour transformer une contre-épreuve en accès autorisé.

CALENDRIER ET PARAMÈTRES
T0 est le vrai jour Europe/Berlin pour Check-in et vue Sakra. La semaine FIN suit la formule de la fixture, les absences de B se jouent sur d'autres missions datées et les variantes sont séparées. Ne change pas l'horloge pour provoquer rappel, AU ou clôture. Une preuve moteur sur un temps injecté est ENGINE, jamais une preuve d'écran au jour réel. HIST-CLOSE est une branche sur une période déjà terminée, pas une clôture de FIN.

Les chiffres sont des choix synthétiques de banc ; le PDF ne fixe aucun montant. Gèle taux, codes, modèles, droits, documents et conventions de calcul avant exécution. La fixture permet une résolution des dates selon sa formule pour un nouveau lancement, versionnée et tracée ; cela n'autorise pas à changer les règles ou montants pour faire passer l'Ist.

REPÈRES CHIFFRÉS À NE PAS CONFONDRE
BASE : 48 h payées, brut total 980 EUR ; totaux individuels 176 / 152 / 244 / 144 / 264 EUR. Les 168 EUR de M03 et 184 EUR de M05 sont leurs missions seules : UP et Büro restent à ajouter pour leur mois. Coûts chantiers A=488, B=678, C=334 EUR ; Büro central=80 EUR ; recettes 1 840 EUR ; résultat de simulation entreprise=260 EUR.
Après extension C : recette +120 EUR, coût +76 EUR ; brut total 1 026 EUR, 50 h payées ; résultat entreprise=304 EUR dans le même périmètre. Il ne s'agit ni de paie nette fiscale ni d'un résultat légal certifié ; charges/taxes non modélisées restent explicitement hors périmètre.
Les variantes reçu30/27, avance40/retenue15, AZK, stock, taux daté, congés et annulations ne s'ajoutent pas au ledger BASE.

LIMITES MÉTIER IMPOSÉES PAR LA SOURCE
Demande de document = notification, pas demande structurée entièrement reliée. Dépôt Nachweis puis reprise dans le dossier typé = deux actes distincts, reprise manuelle. Bearbeitet Datencenter n'est pas geprüft du dossier. Formation n'est pas invitation acceptée ni certificat valide. Livraison PSA n'est pas remise nominative signée. Temps réalisé et décompte final demandent leurs saisies/validations humaines. Contrôle chantier prépare le support et son retour papier/scan. RE, facture rapprochée, export, signature de jeu et versement consigné ne prouvent pas une exécution externe. Le QM propose/contrôle ; il ne reçoit pas le pouvoir général d'un autre métier.

EXÉCUTION ET PREUVE
Travaille chapitre par chapitre ou par petit groupe dépendant : état avant, geste réel, assertion, relecture persistante, collègue suivant, refus/reprise applicables. Implémente les prises de mesure sur les vraies interfaces, moteur, repositories, stockage ou navigateur ; ne recopie jamais expected dans ist. Aucun mock retournant le Soll ne vaut test d'intégration.

Chaque sous-action du texte source action_exact et de distinction_exact doit avoir une preuve ou un statut manquant explicite. Les résumés d'assertion ne permettent pas de sauter les sous-branches. Les mesures numériques exigent personne/objet, champ, unité, période et checkpoint identiques. Une vue de forfaits différente ne reçoit pas arbitrairement le même total.

Copie le gabarit Ist vers IST-observations.json et garde l'original intact. Pour chaque PASS, renseigne le SHA applicatif, l'environnement, l'exécutant, le niveau de preuve et des fichiers réels sous evidence/. Les cas d'écran exigent BROWSER_LOCAL, BROWSER_STAGING ou HOSTED_INTEGRATION ; ENGINE/PGLITE/STATIC ne les ferment pas seuls.
Puis lance :
  node 08-VERIFIER-RESULTATS.mjs --observations IST-observations.json --report IST-verification.json
Un code 2 signale des observations incomplètes/non démontrées ; il ne prouve pas un bug de Josan. Le code 0 ne remplace ni la contre-vérification humaine/agent indépendante, ni le Gate Sweep, ni les contrôles de publication.

Si une condition manque, conserve BLOCKED_ENV, BLOCKED_CALENDAR ou SOLL_TO_DECIDE pour les lignes dépendantes et continue les cas indépendants. Le budget ne réduit pas le Soll ; son épuisement laisse une campagne partielle, reprise par IDs exacts.

La livraison comprend la matrice des 144 étapes, les instances des cinq MA, les 80 contrôles de profils, les valeurs Ist et écarts, les preuves rouge/vert des corrections, le Gate Sweep final, les coûts, les blocages et les versions réellement publiées. La suite de ce prompt fixe les règles d'exécution et de déploiement.
"""
marker="1. UTILISER LE BON CODE ET LE BON BUDGET"
prompt=base.replace(marker,block.strip()+"\n\n"+marker,1)
canonical.write_text(prompt,encoding="utf-8")
(OUT/"04-AGENT-BUG-HUNTER.txt").write_text(prompt,encoding="utf-8")
DOC.mkdir(parents=True,exist_ok=True)
shutil.copyfile(OUT/"04-AGENT-BUG-HUNTER.txt",DOC/"04-AGENT-BUG-HUNTER.txt")
shutil.copyfile(ROOT/"scripts/bench-soll/verify-observations.mjs",OUT/"08-VERIFIER-RESULTATS.mjs")

instructions=r"""JOSAN - MODE D'EMPLOI DU BANC À CINQ SALARIÉS

CE QUI EST PRÊT
Un Soll détaillé des 144 situations du PDF, un jeu de cinq MA, les résultats
attendus et les contrôles de refus, un prompt d'agent adapté et un gabarit Ist.
La préparation n'a exécuté ni l'app, ni la campagne API Claude, ni un déploiement.
Les 300 EUR sont un plafond autorisé, pas un crédit ajouté au compte.

OÙ METTRE LE PROMPT
Dans les instructions principales / System prompt de ton agent Bug Hunter
dans Claude Managed Agents, ou dans le lanceur API/Agent SDK utilisé.
Copier le contenu COMPLET de 04-AGENT-BUG-HUNTER.txt.

FOURNIR AUSSI LES DONNÉES
Rendre accessibles à l'environnement de l'agent 00-SOURCE-SIMULATION.pdf,
02-SOLL-144-ETAPES.json et 03-FIXTURE-5-MA.json, puis le gabarit 05 et
le vérificateur 08. Le fichier 01 est le Soll lisible. Décompresser le ZIP
dans un dossier de campagne permet de garder les noms et références.
Le dépôt GitHub seul ne donne pas accès aux fichiers locaux non poussés.

ACCÈS DE L'AGENT
Dépôt : https://github.com/Wilyjames/josan-app.git
Outils : lecture/écriture, terminal Node/npm, navigateur pour les gestes
d'écran et agents indépendants pour les contre-vérifications.
Environnement local isolé ou staging réservé avec les comptes de jeu.
Accès Cloudflare séparé si le déploiement autonome doit aboutir.
Les clés et comptes restent dans le mécanisme de secrets de l'environnement,
jamais dans le prompt ou les preuves. Aucun envoi externe réel.

CRÉDITS ET PLAFOND
Utiliser un chemin éligible aux crédits Max : Claude Managed Agents,
Claude API ou Claude Agent SDK. Les sessions Claude Code ne sont pas couvertes
par ces crédits offerts. Vérifier le solde réellement disponible.
Fixer le plafond technique dans la devise de facturation et suivre l'équivalent
de 300 EUR ; aucune réserve fixe, achat ou recharge automatique autorisé.
Références officielles :
https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers
https://platform.claude.com/docs/en/managed-agents/onboarding

MESSAGE INITIAL À ENVOYER À L'AGENT
« Lance la simulation Josan du paquet joint. Applique le Soll des 144 étapes
avec M01..M05 et les trois chantiers A/B/C. Vérifie d'abord la bonne version
du dépôt, les paramètres, les accès et le plafond total de 300 EUR. Puis exécute
lot par lot, mesure l'Ist, contre-vérifie et corrige les bugs prouvés.
Respecte le Gate Sweep global à zéro rouge. Tu peux déployer sans nouvelle
confirmation uniquement quand toutes les conditions du prompt sont satisfaites.
Conserve tous les cas non exécutés ou bloqués explicitement et sauvegarde
ta prochaine action exacte. »

COMMENT REMPLIR L'IST
Copier 05-IST-NON-EXECUTE.json en IST-observations.json.
Conserver les IDs. Ne remplir aucune valeur à partir du seul Soll.
En tête : application_sha, environment et executed_by.
Pour un cas d'étape PASS :
  ist: {proof_level:"BROWSER_STAGING",actor_mode:"ALLOW",
        assertions:[{id:"S002.P01",actual:true}, ...]}
Les required_assertion_ids de l'instance donnent la liste exacte à observer.
S079/S089 incluent des modes DENY pour les MA non habilités.
Ajouter evidence:["evidence/S002-M01/avant.png","evidence/S002-M01/apres.json"].
Les preuves sont des fichiers non vides, sous evidence/ à côté des observations.
Ne pas présenter un screenshot fabriqué ou un fichier de données attendu
comme observation réelle de l'app.

Pour un contrôle de profil PASS :
  ist: {proof_level:"BROWSER_STAGING",employee:"M01",role:"lohn",
        identity_correct:true,permission_checked:true}
Pour un transversal PASS :
  ist: {proof_level:"ENGINE",actual:true,scope:"portes et cas réellement testés"}
Pour un oracle numérique PASS :
  ist: {proof_level:"ENGINE",value:24400,unit:"centimes EUR",
        checkpoint:"BASE",field:"brut total mensuel",subject:"M03"}
Toujours ajouter la preuve et le bon contexte applicatif.

VÉRIFIER
Dans le dossier du paquet, avec Node disponible :
node 08-VERIFIER-RESULTATS.mjs --observations IST-observations.json --report IST-verification.json
Code 0 : observations du contrat complètes et preuves référencées valides
au sens du format. Ce n'est pas une certification indépendante du déclarant.
Code 2 : non exécuté, partiel, échoué ou preuve manquante/invalide.
Le gabarit initial donne volontairement NOT_EXECUTED et code 2.

Les étapes de navigateur ne sont pas closes par un simple test moteur.
Une confirmation statique de bug reste séparée d'un bug démontré.
Préserver le code SHA, la période, le rôle et la version du Soll.
"""
(OUT/"07-MODE-EMPLOI.txt").write_text(instructions,encoding="utf-8")
run=subprocess.run(["node",str(OUT/"08-VERIFIER-RESULTATS.mjs")],capture_output=True,text=True,encoding="utf-8")
if run.returncode not in (0,2): raise RuntimeError(run.stderr or run.stdout)
report=json.loads((OUT/"09-VERIFICATION-IST.json").read_text(encoding="utf-8"))
assert report["verdict"]=="NOT_EXECUTED" and report["counts"].get("PASS_WITH_EVIDENCE",0)==0
assert report["required_observations"]==contract["counts"]["step_execution_instances"]+80+20+len(contract["numeric_oracles"])
control=json.loads((OUT/"06-CONTROLE-REFERENTIEL.json").read_text(encoding="utf-8"))
qa_file=WORK/"layout-qa.json"
if qa_file.exists():
    qa=json.loads(qa_file.read_text(encoding="utf-8"))
    control["pdf_pages"]=qa["pdf_pages"]
    control["pdf_case_titles_present"]=qa["case_titles_present"]
    control["pdf_layout_issues"]=qa["issues"]
    assert not qa["issues"] and qa["case_titles_present"]==144
    control["pdf_visual_review"]={"all_pages_reviewed":True,"orphan_pages_corrected":True,
        "scope":"mise en page du référentiel uniquement ; aucune preuve applicative"}
validator_selfcheck=WORK/"verifier-selfcheck/SUMMARY.json"
if validator_selfcheck.exists():
    checks=json.loads(validator_selfcheck.read_text(encoding="utf-8"))
    assert len(checks["cases"])==8 and all(x["result"]=="REJECTED_AS_EXPECTED" for x in checks["cases"])
    control["observation_validator_self_checks"]=checks
control["initial_observation_verifier"]={"verdict":report["verdict"],"exit_code":run.returncode,"required":report["required_observations"],"passed":0}
control["independent_review"]=["source inventory and144exact source bindings checked independently","financial arithmetic recalculated independently","actor eligibility S079/S089 and incident objects corrected after independent review"]
(OUT/"06-CONTROLE-REFERENTIEL.json").write_text(json.dumps(control,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
shutil.copyfile(OUT/"06-CONTROLE-REFERENTIEL.json",DOC/"06-CONTROLE-REFERENTIEL.json")
files=[
    OUT/name for name in ["00-SOURCE-SIMULATION.pdf","01-SOLL-JOSAN-5-MA-144-ETAPES.pdf","02-SOLL-144-ETAPES.json","03-FIXTURE-5-MA.json",
        "04-AGENT-BUG-HUNTER.txt","05-IST-NON-EXECUTE.json","06-CONTROLE-REFERENTIEL.json","07-MODE-EMPLOI.txt","08-VERIFIER-RESULTATS.mjs","09-VERIFICATION-IST.json"]]
manifest={"schema":"josan-bench-package-v1","source":"PDF fourni par Wilfrid","prepared_on":"2026-10-21","files":[{"name":p.name,"bytes":p.stat().st_size,"sha256":hashlib.sha256(p.read_bytes()).hexdigest()} for p in files],
    "application_execution_performed":False,"ist_initial_verdict":"NOT_EXECUTED"}
(OUT/"MANIFEST.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
zip_path=ROOT/"output/JOSAN_BANC_5_MA_SOLL_ET_AGENT.zip"
with zipfile.ZipFile(zip_path,"w",zipfile.ZIP_DEFLATED) as z:
    for file in files+[OUT/"MANIFEST.json"]: z.write(file,file.name)
with zipfile.ZipFile(zip_path) as z:
    assert z.testzip() is None and len(z.namelist())==len(files)+1
    for entry in manifest["files"]:
        payload=z.read(entry["name"])
        assert len(payload)==entry["bytes"] and hashlib.sha256(payload).hexdigest()==entry["sha256"]
    assert hashlib.sha256(z.read("00-SOURCE-SIMULATION.pdf")).hexdigest()==contract["source_sha256"]
observations=json.loads((OUT/"05-IST-NON-EXECUTE.json").read_text(encoding="utf-8"))
for key in ("step_instances","department_checks","crosscuts","numeric_oracles"):
    assert all(row["status"]=="NOT_RUN" and row["ist"] is None and not row["evidence"] for row in observations[key])
print(json.dumps({"zip":str(zip_path),"files":len(files)+1,"observations":report["required_observations"],"verdict":report["verdict"],"verification_exit":run.returncode},ensure_ascii=False))
