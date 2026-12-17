Tu travailles pour REPRISE, le coordinateur du dépôt Wilyjames/josan-app (React + Supabase). Réponds en français. Tout le texte de l'app est en allemand.

La Chefin lance la programmation du concept V2 du jumeau numérique EN ENTIER, ADAPTÉ à ce que l'app sait faire aujourd'hui. 8 agents travaillent en parallèle : 4 chez REPRISE (R-A à R-D) et 4 ici (T-A à T-D).

ÉTAPE 1, pour toi et pour chacun des 4 agents, obligatoire :
- git fetch origin reprise/v2-socle-1216 puis git checkout reprise/v2-socle-1216
- lis docs/v2-1216/CONTRAT.md en entier : c'est le contrat commun (adaptation, format, règles dures, répartition) ;
- lis docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md EN ENTIER, LIGNE PAR LIGNE, lettre par lettre, sans rien sauter. Il fait 1800 lignes : lis-le par tranches de 200 jusqu'au bout. Chaque agent note dans son rapport le nombre de lignes lues.

Lance ensuite 4 agents en parallèle, un par lot. Chacun part de reprise/v2-socle-1216 et pousse sur sa branche :

T-A · branche reprise/v2-t-a-1216 · dossier src/modules/v2/dossier/
  L1 Dépendances : le dossier d'engagement. Ce sont les liens datés poste ↔ personne ↔ ressource, à parcourir dans les deux sens et à retrouver identiques. Il prépare aussi les identifiants de décision et la trace des opérations (14.1 et 14.2), qui préparent L6 et L7.
  Clé : concept:v2_dossier_1216, livrée AUS.

T-B · branche reprise/v2-t-b-1216 · dossier src/modules/v2/ziel/
  L4 Recherche par objectif. On part d'un objectif et des engagements protégés. L'agent produit des variantes, les solutions rejetées avec leur motif, et les conséquences sur les autres chantiers. Il montre les hypothèses qui décident du résultat et les postes encore sans solution. Il refait les plans P0, P1 et P2 du ch. 09.
  Le coût n'apparaît que si le prix existe déjà dans l'app ; sinon « nicht gemessen ». Aucun montant inventé.
  Clé : concept:v2_ziel_1216, livrée AUS.

T-C · branche reprise/v2-t-c-1216 · dossier src/modules/v2/resilienz/
  L5 Résilience. On retire une ressource (véhicule, lit, personne titulaire) et l'agent montre les engagements touchés, les derniers instants encore utiles et les solutions de repli indépendantes. Le coût après réservation n'est donné que si le prix existe.
  Clé : concept:v2_resilienz_1216, livrée AUS.

T-D · branche reprise/v2-t-d-1216 · dossiers src/modules/v2/gedaechtnis/ et src/modules/v2/autonomie/
  L6 Mémoire : décision ↔ acte ↔ résultat, avec le rejeu. Il faut d'abord réparer l'alignement des semaines (Q6) avant tout apprentissage. La règle : « un clic sans exécution ne reçoit aucun gain ».
  L7 en LECTURE SEULE : un contrôle d'admissibilité pour un geste donné (14.6). Il lit le niveau, la clé zwilling:autopilot_1214 et autopilot:<code>_1214, le droit et l'éventuelle opposition, et dit si le geste pourrait partir et pourquoi. AUCUNE exécution.
  La paie reste au niveau 1, jamais touchée. Lexoffice n'est jamais automatique. autopilot:geld_1214 reste aus.
  Clés : concept:v2_gedaechtnis_1216 et concept:v2_autonomie_1216, livrées AUS.

ADAPTATION, imposée par la Chefin et détaillée dans CONTRAT §0 :
- Avant de coder, chaque agent confronte son chapitre au code réel (git grep) et écrit une section ADAPTATION en tête de son rapport, avec ce que dit le concept, ce qu'a l'app (fichier:ligne) et ce qu'on fait.
- Il n'y a aucune API Booking ni Airbnb : le logement se limite aux logements enregistrés, plus la tâche de recherche avec les liens existants.
- Coûts seulement si le prix existe.
- Si une donnée manque, le verdict est « zu bestätigen » et la donnée est listée dans le rapport. Pas de nouvelle table, pas de migration.
- Pour exécuter quelque chose, seuls les gestes Autopilot existants sont permis.

SOCLE PARTAGÉ : src/modules/v2/kern appartient à R-A, qui le pousse sur reprise/v2-r-a-1216, avec ADAPTATION.md.
- Fais git fetch origin reprise/v2-r-a-1216 de temps en temps.
- En attendant, code contre CONTRAT §2 avec une copie locale vertrag.local.js, puis aligne-toi.
- Ne modifie jamais kern.

RÈGLES DURES (CONTRAT §3) :
- Paie intouchable, et on ne la lit même pas : lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx.
- src/legacy/App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. App.jsx reste à 22520 lignes. On ne touche pas au bloc WORTLAUT 489.
- Les moteurs sont purs : aucun import de supabase, même transitif. Les lecteurs sont en lecture seule.
- AUCUNE UI : les écrans attendent que la Chefin valide la maquette de R-D.
- Pas de <select>, pas de type date ni time, pas de px sauf 1px, pas de #000. « Std. » et jamais « h ». « nicht gemessen » et jamais un faux 0. « du ».
- Aucun nom réel, aucun secret, jamais l'environnement imprimé.
- Tests en TZ=UTC ET en Europe/Berlin.
- Clé AUS = l'app est identique, octet pour octet.
- Aucune écriture en staging ni en prod.
- Git : jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR ; on ne touche jamais main.
- Fichiers générés : on les régénère uniquement par script.

LIVRAISON de chaque agent :
- pousse sur sa branche ;
- écrit docs/v2-1216/rapports/<T-x>.md : ADAPTATION, lignes lues, ce qui est fait, tests UTC/Berlin, clé, données manquantes ;
- termine son rapport par la ligne « V2 PRÊT <T-x> <sha> ».
REPRISE fusionne, fait tourner les bancs et met en prod avec le contrôle de paie.

Ne pose aucune question à la Chefin : tranche, puis note tes choix dans le rapport.
