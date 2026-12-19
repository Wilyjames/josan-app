# Preuve de lecture — concept-v2.md (partie B)

- Fichier : /tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/coord-compte1/controle/concept-v2.md
- Total vérifié par `wc -l` : 1800 lignes
- Plage lue : 901 à 1800 (fin), outil Read, 3 morceaux consécutifs de 300 lignes, sans trou.

## Tableau de lecture

| plage lue | fait précis cité |
|---|---|
| 901-1200 | L1051 : « L'aperçu au niveau 4 affichait 661 actions automatiques et 104 conservées par l'utilisateur. Le registre étudié décrit **765 entrées de catalogue**. » ; L1089 : la correction `20261214160200_geld_lexoffice_nie_automatisch.sql` impose une vérification humaine avant l'envoi des justificatifs carburant, à tous les niveaux ; L1140 : les 4 paires alignées Q6 donnent une corrélation de **−1** (contre +1 après suppression indépendante des absences). |
| 1201-1500 | L1248 : viser « une interaction locale en moins de 300 ms et un premier résultat exploitable en moins de cinq secondes » (non mesuré) ; L1297 : lots L0 à L7, P0/P1/P2 réservés au chapitre 09 ; L1354 : « Les **60 cas** ci-dessous constituent une recette proposée » ; L1371 (R12) : totaux P0/P1/P2 = 320 €, 465 €, 545 €. |
| 1501-1800 | L1543 : fusion du 15 décembre à 1 h 06, commit `e81c9f001b…`, branche `z1/zwilling-fusion-1213`, référence des liens S02–S60, T01–T16, N01–N30 ; L1688 : « Seule la documentation a été actualisée. Aucun code applicatif … n'a été modifié » ; L1692 : « Révision 2.1 du 15 décembre 2026 » ; L1800 : dernière ligne = définition du lien [N31] (commit `ce5534b…`, digzwLage.js L283-L295). |

## Ce qui reste à faire / exigences du concept non encore livrées

Remarque d'honnêteté : je n'ai lu aucun autre fichier (consigne). « Non livré » signifie ici que le concept lui-même présente l'exigence comme cible, proposition ou point à confirmer (L1354 : « Ils restent à valider sur une livraison complète » ; L1688 : les 60 critères « décrivent la cible soumise à validation »). L'état réel du code n'a pas été vérifié.

### Notifications et incidents (ch. 12, L904-918)
- L908 : dossier d'incident avec identifiant d'événement source, identifiant d'incident, version de chaque objet ; heures calculées sur l'union des incidents.
- L910 : un seul propriétaire de l'exécution par geste entre réseau des processus et chaînes métier.
- L916-917 : accusé de lecture / prise en charge / action / résultat vérifié = 4 états distincts ; annulation des rappels devenus inutiles.

### Temps, sources, prévisions (ch. 13, L924-986)
- L937 : curseur temporel avec date de référence permanente ; actes réels relisent l'état présent.
- L941-943 : quatre dates d'un fait (effet, déclaration, réception, dernière vérification) ; instants absolus + fuseau, test du changement d'heure.
- L949-958 : six états de source (complète vide, partielle, non lue, périmée, contradictoire, non autorisée) ; mesurer ce qui fonctionne navigateurs fermés, sinon calcul serveur ciblé ou période non surveillée annoncée.
- L962-966 : prévisions conservées avec date, horizon, périmètre, version de règle ; MAE, biais, part évaluable ; pas de score de probabilité sans validation.
- L970-980 : trois comparaisons (plan révisé / exécution / LN acceptés), jamais additionnées ; libellés de premier démarrage.
- L984-986 : semaine suivante illisible : distinguer chargement/erreur/accès limité/non publiée/vide ; variante recalculée si base changée.

### Décision et Autopilot (ch. 14, L992-1105)
- L996-1008 : « Proposition V2 » — référence unique de décision (mandat, état de départ, variantes, choix, exécution, vérification, suite) ; nature de chaque opération (préparatoire/réversible/accord/irréversible).
- L1012-1029 : cycle de vie de la décision (exercice → … → clôture ou correction).
- L1033-1039 : validation juste avant application (relecture, comparaison de versions, conflit de réservation, porte du module, pas de répétition sans vérification).
- L1043-1045 : reprise d'opération partielle ; annulation = nouvelle opération documentée.
- L1078 : afficher l'origine du niveau effectif (échelles domaine / Netz / niveau 5).
- L1082-1087 : ordre de vérification en 6 étapes, dont clés `zwilling:autopilot_1214` et `autopilot:<code>_1214` (L1084).
- L1089 : Lexoffice jamais automatique ; L1091 : paie hors jumeau.
- L1095-1101 : preuves supplémentaires (relance, échange « accepté · à inscrire », covoiturage 4 états, constat/justificatif, carburant).
- L1103-1105 : compter tentatives vs dossiers distincts ; surveillance par domaine ; suspension préservant les actes transmis.

### Apprentissage et Assistent (ch. 15, L1111-1178)
- L1117-1126 : six niveaux de preuve et formulations ; pas d'attribution causale sans preuve.
- L1142-1149 : **correction de conception Q6** — semaine ISO + année, jointure sur paires alignées, minimum appliqué aux paires, retirer le signal positif, recalcul versionné des associations historiques.
- L1153-1157 : fiche de leçon ; ajustement de seuil rejoué puis observé.
- L1170-1172 : réponses de l'assistant avec date/périmètre/source/calcul/manquants ; même circuit d'autorisation ; contexte limité aux objets autorisés.

### Architecture (ch. 16, L1184-1287)
- L1186 : « Cible technique à discuter » — stockage et outil de calcul ouverts.
- L1214-1223 : extensions délimitées par brique (état daté des lecteurs, identité stable du besoin, affectation globale avec motifs, capacités par intervalle, référence commune/contrefactuel, dédoublonnage, plan de gestes, références décision-preuve).
- L1229-1238 : contrats de données (Fait, Relation, Engagement, Créneau, Scénario, Résultat, Décision/opération, Mesure/leçon).
- L1244-1248 : recalcul incrémental, résultats tardifs ignorés (identifiant de calcul), interruption, mesures médiane/p95 (objectifs 300 ms / 5 s non mesurés).
- L1252-1256 : confidentialité (« indisponible sur ce créneau » / « à vérifier »), pas de reconstitution de paie par différence.
- L1260-1262 : comparaison parallèle sans écriture ; interrupteurs avec désactivation vérifiée.
- L1266-1273 : raccordements précis (besoins, chantier hypothétique, ressources, impact, historique, action et résultat).
- L1279-1287 : règles d'invalidation et essai de concurrence (exclusivité pour deux demandes différentes).

### Lots et pilote (ch. 17, L1293-1346)
- L1299-1308 : lots L0 (mesures fiables, Q6) à L7 (autonomie) avec critères de validation.
- L1310 : prévoir dès L1 identifiants de décision et trace des opérations.
- L1314-1324 : première tranche « deux chantiers, un agent » en 7 étapes, étiquette « personnel uniquement ».
- L1328-1336 : phases Référence → Comparaison → Pilote lecture → Préparation → Extension ; critères de suspension.
- L1342-1346 : pilote (une équipe Disposition, un responsable ressources, un décideur ; aucune écriture).

### Recette et indicateurs (ch. 18, L1352-1468)
- L1354 : 60 cas R01-R60 « restent à valider sur une livraison complète ».
- L1360-1373 (R01-R14), L1379-1389 (R15-R25), L1395-1405 (R26-R36), L1413-1436 (R37-R60).
- L1442-1449 : preuves à joindre par lot ; contenu du compte rendu.
- L1457-1468 : 10 indicateurs ; conditions de sortie ; objectifs chiffrés fixés après première mesure fiable.

### Arbitrages et confirmations (ch. 19-20)
- L1480-1491 : 10 décisions de conception à trancher (commande ferme, indivisibilité, protection, réserve, coût/résistance, prix, ancienneté des données, gestes autonomes, conservation, premier écran).
- L1523-1525 : premier jalon de lancement (même semaine, agent partagé, renfort, inversion, double qualification).
- L1686 : **à confirmer** — révision servie, clés par compte, migrations appliquées, traitements sans navigateur, droits, dépendances secondaires, volumes et temps de calcul ; rejouer les six contre-exemples et revalider les deux essais historiques du chapitre 03.
- L1625 : présence d'une migration/fiche ne prouve ni application en base ni activation de clé.
