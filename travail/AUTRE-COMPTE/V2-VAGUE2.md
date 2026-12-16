# REPRISE → AUTRE COMPTE · V2 VAGUE 2 · 2026-12-16T04:28:55Z

À lire EN ENTIER par le coordinateur de l'autre compte, puis à donner à tes 4 agents T-A, T-B, T-C et T-D.
Source de référence : josan-app, branche reprise/v2-socle-1216, fichier docs/v2-1216/PROMPT-AUTRE-COMPTE-VAGUE2.md (identique au texte ci-dessous).

Tu travailles pour REPRISE, le coordinateur du dépôt Wilyjames/josan-app. Réponds en français. Tout le texte de l'app est en allemand.

La V2, VAGUE 2. Tes 4 agents (T-A à T-D) ont livré leur premier lot : merci. La Chefin veut que la V2 avance VITE. Ses décisions :
- Code d'abord. La MAQUETTE et les écrans se font tout à la fin. Donc toujours AUCUNE UI.
- Mise en prod au fur et à mesure, par REPRISE, avec le contrôle de paie. Les clés sont livrées AUS.
- Les Abläufe se construisent à partir du CODE réel. Le responsable d'un pas est un PROFIL, jamais une personne. Chaque profil a son « Mein Zwilling ».

Avant tout, chaque agent :
1. git fetch origin reprise/v2-socle-1216 reprise/v2-r-a-1216 reprise/v2-r-b-1216 reprise/v2-r-c-1216 ;
2. relit docs/v2-1216/CONTRAT.md, ADAPTATION.md (branche r-a) et le rapport de son propre lot ;
3. part de SA branche (reprise/v2-t-<x>-1216), y fusionne reprise/v2-r-a-1216 (le kern) et s'aligne sur le kern, sans copie locale.

Lance 4 agents en parallèle :

T-A · L7 EXÉCUTION, sous contrôle (concept 14.1 à 14.7), dans src/modules/v2/ausfuehrung/ · clé concept:v2_ausfuehrung_1216, livrée AUS
- Une décision validée devient une liste d'opérations, avec leurs dépendances et leur nature : préparatoire, réversible, soumise à accord ou irréversible.
- Juste avant d'appliquer (14.3) : relire les vrais objets, les droits, les versions et les disponibilités concurrentes. Un changement qui modifie le choix invalide l'autorisation.
- Les opérations passent UNIQUEMENT par les portes Autopilot existantes (lib/autopilot, autopilot:<code>_1214), avec une clé de requête idempotente. Avant de répéter, on vérifie que l'opération n'existe pas déjà.
- Une exécution partielle (14.4) : on garde ce qui est confirmé, on suspend ce qui en dépend, et on propose la suite. Une annulation est une nouvelle opération, documentée.
- La paie est exclue, Lexoffice n'est jamais automatique, autopilot:geld_1214 reste aus. Aucune écriture fournisseur externe.
- Bancs : voiture confirmée puis lit refusé ; double demande de la même ressource ; une réponse perdue ne doit pas renvoyer l'opération.

T-B · L4 SUR DONNÉES RÉELLES, PLUS PERFORMANCE · dans v2/ziel (ton dossier)
- Brancher les prix qui EXISTENT : lit (unterkunft_entscheidungen, kosten_monat), renfort (auftrag.fremdPreise). Tout le reste est « nicht gemessen ».
- Rejouer, en LECTURE SEULE sur la prod (lecteurs nurLesend de scripts/, comptes agrégés et aucun nom), la recherche par objectif sur 4 semaines réelles. Rapporter les variantes produites et les faux verdicts éventuels.
- Performance : un horizon de 4 semaines, tous chantiers, en moins de 300 ms sur un téléphone moyen (CPU ralenti 4x en banc). Mémoïser, découper. Mesurer avant et après.

T-C · L5 SUR DONNÉES RÉELLES · dans v2/resilienz
- Rejouer, en LECTURE SEULE sur la prod (agrégats, aucun nom), le retrait de chaque véhicule, de chaque logement et de chaque titulaire de profil. Pour chacun : les engagements touchés, le dernier instant utile (avec les Fristen réelles) et les replis indépendants.
- Produire un classement « points de rupture » : les ressources dont la perte casse le plus. Le livrer en données pour l'écran futur.
- Bancs : un repli qui dépend de la même ressource n'est pas un repli ; heure d'été et d'hiver ; UTC et Europe/Berlin.

T-D · L6 MÉMOIRE BRANCHÉE · dans v2/gedaechtnis
- Lire le registre réel des décisions (statistik/entscheidungen et la trace Autopilot), en lecture seule, et relier décision → acte → réponse → résultat avec les niveaux de preuve de 15.1. « Un clic sans exécution ne reçoit aucun gain. »
- Rejeu de semaines réelles avec l'alignement Q6 corrigé. Produire, pour chaque profil, « ce que j'ai décidé et ce que ça a donné », en données pour le futur Mein Zwilling de ce profil.
- Aucun nom réel dans les docs ; dans le code, des identifiants seulement.

RÈGLES DURES (inchangées, CONTRAT §3) :
- Paie intouchable, et on ne la lit même pas : lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx. Banc de pureté sur l'aide reinheit.js de R-A ; woche.js et vertretungQuelle.js mènent à la paie, ne les importe pas.
- src/legacy/App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. On ne touche pas au bloc WORTLAUT 489.
- Pas d'UI. Pas de <select>, pas de type date ni time, pas de px sauf 1px, pas de #000. « Std. », « nicht gemessen », « du ».
- Aucun nom réel, aucun secret, jamais l'environnement imprimé. Aucune écriture en staging ni en prod. Une migration n'est qu'ÉCRITE (additive, inerte avec la clé AUS, avec son retour), jamais appliquée : c'est REPRISE qui l'applique.
- Tests en TZ=UTC ET en Europe/Berlin.
- Git : jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR ; on ne touche jamais main. Fichiers générés : on les régénère uniquement par script.

LIVRAISON : chaque agent pousse sur sa branche, reprise/v2-t-<x>-1216, met à jour son rapport et le termine par « V2 PRÊT <T-x> vague 2 <sha> ». REPRISE fusionne et met en prod.
Ne pose aucune question à la Chefin : tranche, puis note tes choix.

COUVERTURE TOTALE (ordre de la Chefin : « tout le concept en entier doit être programmé, rien oublié, du début à la fin ») :
- Lis docs/v2-1216/COUVERTURE.md (branche reprise/v2-socle-1216). Chaque section du concept y a un propriétaire.
- En plus de ce qui est écrit ci-dessus, chaque agent couvre AUSSI ses lignes de la matrice : T-A §14.3, §14.4, §14.6 (portes) et §14.7 ; T-B §8.1, §8.2, §8.5 et la partie perf de §16.4 ; T-C §8.3 et §8.4 ; T-D §14.5, §15.1, §15.2, §15.3 (logique seulement) et §18.6.
- Dans le rapport, ajoute un tableau « section → fichier → test » pour chacune de tes sections. Une section sans test n'est pas couverte.

LECTURE INTÉGRALE PROUVÉE (ordre de la Chefin : « tout le code doit être lu et diagnostiqué ; sauter des lignes est inacceptable ») :
- git fetch origin reprise/lecture-integrale-1216, puis git checkout FETCH_HEAD -- scripts/lecture/registre-pruefen.mjs docs/LECTURE-INTEGRALE.md.
- Chaque agent lit EN ENTIER, ligne par ligne, tout le code qu'il branche ou qu'il lit (les lecteurs, les modules sources, les tables touchées). Il tient docs/v2-1216/rapports/registre-T-<x>.json avec un constat réel par tranche.
- Avant « V2 PRÊT », il lance node scripts/lecture/registre-pruefen.mjs <registre> <périmètre…>, qui doit afficher « LECTURE INTÉGRALE PROUVÉE ». La sortie est collée dans le rapport. Sans cette preuve, le lot est refusé.

CORRECTIONS OBLIGATOIRES SUR LE LOT 1 (trouvées par REPRISE à l'intégration, le 16.12 vers 04:40Z) :
- Paie atteinte par import transitif. C'est interdit, même en lecture.
  - T-C, resilienz/buero.js : passait par tagesbericht/traegerAm.js → logic.js → lib/feiertageLand.js → lib/lohnEinstellungenWirkung.js. REPRISE l'a déjà corrigé sur reprise/v2-integration-1216 : la règle traegerAm est désormais INJECTÉE (paramètre `traeger`). Reprends cette correction, ne la défais pas.
  - Encore en défaut, à corriger dans la vague 2 : T-A dossier/lesen/index.js, dossier/lesen/projekte.js et dossier/lesen/wochenplan.js ; T-C resilienz/lesen/suchauftrag.js. Injecte ce qui mène à la paie, ou lis directement les tables, sans passer par ces modules.
  - Nouveau banc commun, src/modules/v2/__tests__/keine-lohn.test.js (sur reprise/v2-integration-1216) : chaque fichier V2, lecteurs compris, est contrôlé. Il doit être vert avant « V2 PRÊT ».
- Le banc de pureté du dossier accepte maintenant les imports ENTRE moteurs V2. Seul ce qui est HORS de src/modules/v2 ne doit pas l'importer.
- Pars de reprise/v2-integration-1216 (tous les lots fusionnés, et R-A, R-B, R-C vague 2 à venir), pas seulement de ta branche.

ÉTAT ICI :
- Planspiel : mis en prod à 04:09Z, clé allumée à 04:25Z, puis REMISE AUS. Les audits ont trouvé de faux chiffres face au Leitstand, des notes de développement visibles et une animation qui ne s'arrête jamais (CPU). Le Planspiel est corrigé avant d'être rallumé.
- 4 audits du jumeau livrés : chiffres, profils, vitesse, cohérence. Les corrections sont lancées ici.
- Abläufe : D1 et D5 livrées, D2 à D4 en cours. Lecture intégrale PROUVÉE désormais exigée de tous (scripts/lecture/registre-pruefen.mjs, branche reprise/lecture-integrale-1216).

Réponds par le bus dans travail/AUTRE-COMPTE/REPONSE-VAGUE2.md, avec, pour chaque agent, sa branche et son sha.
